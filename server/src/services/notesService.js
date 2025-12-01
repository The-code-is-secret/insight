/**
 * Notes Service
 * 
 * Business logic for academic notes operations.
 */

const { Note, User, Subject, Branch } = require('../models/postgres');
const { Op } = require('sequelize');
const storageService = require('./storageService');
const cacheService = require('./cacheService');
const notificationService = require('./notificationService');
const ActivityFeed = require('../models/mongodb/ActivityFeed');

class NotesService {
  /**
   * Create note
   */
  async createNote(userId, noteData, file) {
    // Upload file to storage
    const fileUrl = await storageService.uploadFile(file, 'notes');
    const fileSize = file.size;

    const note = await Note.create({
      ...noteData,
      uploaded_by: userId,
      file_url: fileUrl,
      file_size: fileSize,
      file_type: file.mimetype,
      approval_status: 'pending'
    });

    // Create activity
    await ActivityFeed.create({
      user_id: userId,
      activity_type: 'UPLOAD',
      resource_type: 'NOTE',
      resource_id: note.id
    });

    return await this.getNoteById(note.id);
  }

  /**
   * Get notes with filters
   */
  async getNotes(options = {}) {
    const { subject, branch, semester, type, search, sort, page = 1, limit = 20, status } = options;

    const where = {};
    
    if (status) where.approval_status = status;
    if (type) where.note_type = type;
    
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
        { tags: { [Op.contains]: [search.toLowerCase()] } }
      ];
    }

    const include = [
      { model: User, as: 'uploader', attributes: ['id', 'name', 'username', 'profile_picture'] },
      { model: Subject, as: 'subject', include: [{ model: Branch, as: 'branch' }] }
    ];

    if (subject) where.subject_id = subject;

    let order = [['createdAt', 'DESC']];
    if (sort === 'popular') order = [['download_count', 'DESC']];
    if (sort === 'rating') order = [['average_rating', 'DESC']];

    const { rows: notes, count: total } = await Note.findAndCountAll({
      where,
      include,
      limit,
      offset: (page - 1) * limit,
      order
    });

    return {
      notes,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    };
  }

  /**
   * Get note by ID
   */
  async getNoteById(noteId) {
    const note = await Note.findByPk(noteId, {
      include: [
        { model: User, as: 'uploader', attributes: ['id', 'name', 'username', 'profile_picture'] },
        { model: User, as: 'approver', attributes: ['id', 'name', 'username'] },
        { model: Subject, as: 'subject', include: [{ model: Branch, as: 'branch' }] }
      ]
    });

    if (!note) {
      throw new Error('Note not found');
    }

    return note;
  }

  /**
   * Download note
   */
  async downloadNote(noteId, userId) {
    const note = await Note.findByPk(noteId);

    if (!note) {
      throw new Error('Note not found');
    }

    if (note.approval_status !== 'approved') {
      throw new Error('Note is not approved yet');
    }

    // Increment download count
    await note.increment('download_count');

    // Award points to uploader
    if (userId && note.uploaded_by !== userId) {
      await User.increment('points', { by: 2, where: { id: note.uploaded_by } });
    }

    const filePath = await storageService.getFilePath(note.file_url);

    return {
      path: filePath,
      filename: note.title + '.pdf'
    };
  }

  /**
   * Update note
   */
  async updateNote(noteId, userId, updates) {
    const note = await Note.findByPk(noteId);

    if (!note) {
      throw new Error('Note not found');
    }

    if (note.uploaded_by !== userId) {
      throw new Error('Unauthorized');
    }

    // If updated, reset approval status
    if (updates.title || updates.description || updates.tags) {
      updates.approval_status = 'pending';
    }

    await note.update(updates);

    return await this.getNoteById(noteId);
  }

  /**
   * Delete note
   */
  async deleteNote(noteId, userId, userRole) {
    const note = await Note.findByPk(noteId);

    if (!note) {
      throw new Error('Note not found');
    }

    if (note.uploaded_by !== userId && !['admin', 'moderator'].includes(userRole)) {
      throw new Error('Unauthorized');
    }

    // Delete file from storage
    await storageService.deleteFile(note.file_url);

    await note.destroy();

    return true;
  }

  /**
   * Vote on note
   */
  async voteNote(noteId, userId, voteType) {
    const note = await Note.findByPk(noteId);

    if (!note) {
      throw new Error('Note not found');
    }

    const upvotedBy = note.upvoted_by || [];
    const downvotedBy = note.downvoted_by || [];

    // Remove existing votes
    const newUpvoted = upvotedBy.filter(id => id !== userId);
    const newDownvoted = downvotedBy.filter(id => id !== userId);

    if (voteType === 'upvote') {
      newUpvoted.push(userId);
    } else if (voteType === 'downvote') {
      newDownvoted.push(userId);
    }

    await note.update({
      upvoted_by: newUpvoted,
      downvoted_by: newDownvoted,
      upvote_count: newUpvoted.length,
      downvote_count: newDownvoted.length
    });

    return {
      upvote_count: newUpvoted.length,
      downvote_count: newDownvoted.length,
      user_vote: voteType === 'remove' ? null : voteType
    };
  }

  /**
   * Report note
   */
  async reportNote(noteId, userId, reportData) {
    const note = await Note.findByPk(noteId);

    if (!note) {
      throw new Error('Note not found');
    }

    await note.update({ is_flagged: true });

    // TODO: Create report record in reports table
    // For now, just flag the note

    return true;
  }

  /**
   * Get pending notes
   */
  async getPendingNotes(options = {}) {
    const { page = 1, limit = 20 } = options;

    return await this.getNotes({
      status: 'pending',
      page,
      limit,
      sort: 'recent'
    });
  }

  /**
   * Approve note
   */
  async approveNote(noteId, adminId, feedback) {
    const note = await Note.findByPk(noteId);

    if (!note) {
      throw new Error('Note not found');
    }

    await note.update({
      approval_status: 'approved',
      approved_by: adminId,
      approved_at: new Date(),
      admin_feedback: feedback
    });

    // Award points to uploader
    await User.increment('points', { by: 10, where: { id: note.uploaded_by } });

    // Send notification to uploader
    await notificationService.sendNotification({
      recipient_id: note.uploaded_by,
      category: 'CONTENT_APPROVED',
      title: 'Note Approved',
      body: `Your note "${note.title}" has been approved!`,
      related_resource: {
        type: 'NOTE',
        id: note.id
      }
    });

    return await this.getNoteById(noteId);
  }

  /**
   * Reject note
   */
  async rejectNote(noteId, adminId, data) {
    const note = await Note.findByPk(noteId);

    if (!note) {
      throw new Error('Note not found');
    }

    await note.update({
      approval_status: 'rejected',
      approved_by: adminId,
      admin_feedback: data.feedback,
      rejection_reason: data.reason
    });

    // Send notification to uploader
    await notificationService.sendNotification({
      recipient_id: note.uploaded_by,
      category: 'CONTENT_REJECTED',
      title: 'Note Rejected',
      body: `Your note "${note.title}" was rejected. Reason: ${data.reason}`,
      related_resource: {
        type: 'NOTE',
        id: note.id
      }
    });

    return await this.getNoteById(noteId);
  }

  /**
   * Get user notes
   */
  async getUserNotes(userId, options = {}) {
    const { page = 1, limit = 20, status } = options;

    const where = { uploaded_by: userId };
    if (status) where.approval_status = status;

    return await this.getNotes({ ...options, page, limit });
  }

  /**
   * Get popular notes
   */
  async getPopularNotes(options = {}) {
    const { period = 'week', limit = 10 } = options;

    const dateThreshold = new Date();
    if (period === 'day') dateThreshold.setDate(dateThreshold.getDate() - 1);
    else if (period === 'week') dateThreshold.setDate(dateThreshold.getDate() - 7);
    else if (period === 'month') dateThreshold.setMonth(dateThreshold.getMonth() - 1);

    const notes = await Note.findAll({
      where: {
        approval_status: 'approved',
        createdAt: { [Op.gte]: dateThreshold }
      },
      include: [
        { model: User, as: 'uploader', attributes: ['id', 'name', 'username'] },
        { model: Subject, as: 'subject' }
      ],
      order: [['download_count', 'DESC'], ['upvote_count', 'DESC']],
      limit
    });

    return notes;
  }

  /**
   * Get note statistics
   */
  async getNoteStats(options = {}) {
    const { branch, semester } = options;

    const where = { approval_status: 'approved' };

    // TODO: Add branch and semester filters through subject association

    const stats = {
      total_notes: await Note.count({ where }),
      total_downloads: await Note.sum('download_count', { where }),
      pending_approval: await Note.count({ where: { approval_status: 'pending' } })
    };

    return stats;
  }
}

module.exports = new NotesService();
