/**
 * Collaboration Service
 * 
 * Business logic for study groups, projects, and skill exchanges
 */

const { StudyGroup, User, Subject } = require('../models/postgres');
const { sequelize } = require('../config/database');
const notificationService = require('./notificationService');
const { AppError } = require('../utils/errorUtils');
const logger = require('../config/logger');
const { Op } = require('sequelize');

class CollaborationService {
  /**
   * Create a study group
   */
  async createStudyGroup(userId, groupData) {
    try {
      const { name, description, subject_id, max_members, is_private } = groupData;

      // Generate join code for private groups
      const join_code = is_private ? this.generateJoinCode() : null;

      const group = await StudyGroup.create({
        name,
        description,
        subject_id,
        created_by: userId,
        max_members: max_members || 10,
        current_members: 1,
        is_private: is_private || false,
        join_code,
        status: 'active'
      });

      // Add creator as first member
      await sequelize.query(
        'INSERT INTO study_group_members (group_id, user_id, role) VALUES (?, ?, ?)',
        { replacements: [group.id, userId, 'admin'] }
      );

      logger.info(`Study group created: ${group.id} by user ${userId}`);

      return group;
    } catch (error) {
      logger.error('Error creating study group:', error);
      throw new AppError('Failed to create study group', 500);
    }
  }

  /**
   * Get all study groups
   */
  async getStudyGroups(filters = {}) {
    try {
      const { subject_id, search, page = 1, limit = 20 } = filters;
      
      const where = { status: 'active', is_private: false };
      if (subject_id) where.subject_id = subject_id;
      if (search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const offset = (page - 1) * limit;
      const { count, rows } = await StudyGroup.findAndCountAll({
        where,
        limit,
        offset,
        order: [['created_at', 'DESC']],
        include: [
          {
            model: Subject,
            as: 'subject',
            attributes: ['id', 'name', 'code']
          },
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'full_name', 'profile_picture_url']
          }
        ]
      });

      return {
        groups: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting study groups:', error);
      throw new AppError('Failed to fetch study groups', 500);
    }
  }

  /**
   * Get study group by ID
   */
  async getStudyGroupById(groupId, userId = null) {
    try {
      const group = await StudyGroup.findByPk(groupId, {
        include: [
          {
            model: Subject,
            as: 'subject',
            attributes: ['id', 'name', 'code', 'semester']
          },
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'full_name', 'profile_picture_url']
          }
        ]
      });

      if (!group) {
        throw new AppError('Study group not found', 404);
      }

      // Get members
      const members = await sequelize.query(
        `SELECT u.id, u.full_name, u.profile_picture_url, sgm.role, sgm.joined_at
         FROM study_group_members sgm
         JOIN users u ON u.id = sgm.user_id
         WHERE sgm.group_id = ?
         ORDER BY sgm.joined_at ASC`,
        { replacements: [groupId], type: sequelize.QueryTypes.SELECT }
      );

      const groupData = group.toJSON();
      groupData.members = members;

      // Check if user is member
      if (userId) {
        groupData.is_member = members.some(m => m.id === userId);
      }

      return groupData;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error getting study group:', error);
      throw new AppError('Failed to fetch study group', 500);
    }
  }

  /**
   * Join study group
   */
  async joinStudyGroup(groupId, userId, joinCode = null) {
    try {
      const group = await StudyGroup.findByPk(groupId);

      if (!group) {
        throw new AppError('Study group not found', 404);
      }

      if (group.status !== 'active') {
        throw new AppError('This study group is no longer active', 400);
      }

      if (group.current_members >= group.max_members) {
        throw new AppError('Study group is full', 400);
      }

      // Check if private and join code matches
      if (group.is_private && group.join_code !== joinCode) {
        throw new AppError('Invalid join code', 403);
      }

      // Check if already a member
      const existingMember = await sequelize.query(
        'SELECT 1 FROM study_group_members WHERE group_id = ? AND user_id = ?',
        { replacements: [groupId, userId], type: sequelize.QueryTypes.SELECT }
      );

      if (existingMember.length > 0) {
        throw new AppError('You are already a member of this group', 400);
      }

      // Add member
      await sequelize.query(
        'INSERT INTO study_group_members (group_id, user_id, role) VALUES (?, ?, ?)',
        { replacements: [groupId, userId, 'member'] }
      );

      // Increment member count
      await group.increment('current_members');

      // Notify group creator
      await notificationService.createNotification({
        userId: group.created_by,
        type: 'group_join',
        title: 'New Member Joined',
        message: `Someone joined your study group "${group.name}"`,
        data: { groupId, joinedUserId: userId }
      });

      logger.info(`User ${userId} joined study group ${groupId}`);

      return { message: 'Successfully joined study group' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error joining study group:', error);
      throw new AppError('Failed to join study group', 500);
    }
  }

  /**
   * Leave study group
   */
  async leaveStudyGroup(groupId, userId) {
    try {
      const group = await StudyGroup.findByPk(groupId);

      if (!group) {
        throw new AppError('Study group not found', 404);
      }

      if (group.created_by === userId) {
        throw new AppError('Group creator cannot leave. Delete the group instead.', 400);
      }

      // Check if member
      const isMember = await sequelize.query(
        'SELECT 1 FROM study_group_members WHERE group_id = ? AND user_id = ?',
        { replacements: [groupId, userId], type: sequelize.QueryTypes.SELECT }
      );

      if (isMember.length === 0) {
        throw new AppError('You are not a member of this group', 400);
      }

      // Remove member
      await sequelize.query(
        'DELETE FROM study_group_members WHERE group_id = ? AND user_id = ?',
        { replacements: [groupId, userId] }
      );

      // Decrement member count
      await group.decrement('current_members');

      logger.info(`User ${userId} left study group ${groupId}`);

      return { message: 'Successfully left study group' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error leaving study group:', error);
      throw new AppError('Failed to leave study group', 500);
    }
  }

  /**
   * Delete study group
   */
  async deleteStudyGroup(groupId, userId) {
    try {
      const group = await StudyGroup.findByPk(groupId);

      if (!group) {
        throw new AppError('Study group not found', 404);
      }

      if (group.created_by !== userId) {
        throw new AppError('Only the group creator can delete the group', 403);
      }

      await group.update({ status: 'archived' });

      logger.info(`Study group ${groupId} deleted by user ${userId}`);

      return { message: 'Study group deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error deleting study group:', error);
      throw new AppError('Failed to delete study group', 500);
    }
  }

  /**
   * Update study group
   */
  async updateStudyGroup(groupId, userId, updateData) {
    try {
      const group = await StudyGroup.findByPk(groupId);

      if (!group) {
        throw new AppError('Study group not found', 404);
      }

      if (group.created_by !== userId) {
        throw new AppError('Only the group creator can update the group', 403);
      }

      await group.update(updateData);

      logger.info(`Study group ${groupId} updated by user ${userId}`);

      return group;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error updating study group:', error);
      throw new AppError('Failed to update study group', 500);
    }
  }

  /**
   * Get user's study groups
   */
  async getUserStudyGroups(userId) {
    try {
      const groups = await sequelize.query(
        `SELECT sg.*, s.name as subject_name, s.code as subject_code, sgm.role
         FROM study_groups sg
         JOIN study_group_members sgm ON sg.id = sgm.group_id
         LEFT JOIN subjects s ON sg.subject_id = s.id
         WHERE sgm.user_id = ? AND sg.status = 'active'
         ORDER BY sgm.joined_at DESC`,
        { replacements: [userId], type: sequelize.QueryTypes.SELECT }
      );

      return groups;
    } catch (error) {
      logger.error('Error getting user study groups:', error);
      throw new AppError('Failed to fetch user study groups', 500);
    }
  }

  /**
   * Generate join code
   */
  generateJoinCode() {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  }

  /**
   * Get study group messages (chat)
   */
  async getGroupMessages(groupId, userId, page = 1, limit = 50) {
    try {
      // Verify user is member
      const isMember = await sequelize.query(
        'SELECT 1 FROM study_group_members WHERE group_id = ? AND user_id = ?',
        { replacements: [groupId, userId], type: sequelize.QueryTypes.SELECT }
      );

      if (isMember.length === 0) {
        throw new AppError('You must be a member to view messages', 403);
      }

      // Get messages from MongoDB
      const { ChatMessage } = require('../models/mongodb');
      
      const skip = (page - 1) * limit;
      const messages = await ChatMessage.find({ room_id: `study_group_${groupId}` })
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit)
        .populate('user_id', 'full_name profile_picture_url')
        .lean();

      const total = await ChatMessage.countDocuments({ room_id: `study_group_${groupId}` });

      return {
        messages: messages.reverse(),
        pagination: {
          page,
          limit,
          pages: Math.ceil(total / limit),
          total
        }
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error getting group messages:', error);
      throw new AppError('Failed to fetch messages', 500);
    }
  }
}

module.exports = new CollaborationService();
