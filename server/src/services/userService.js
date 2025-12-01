/**
 * User Service
 * 
 * Business logic for user management operations.
 */

const { User, Branch } = require('../models/postgres');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const ActivityFeed = require('../models/mongodb/ActivityFeed');
const storageService = require('./storageService');
const cacheService = require('./cacheService');

class UserService {
  /**
   * Get user by ID
   */
  async getUserById(userId) {
    const cacheKey = `user:${userId}`;
    
    // Try cache first
    let user = await cacheService.get(cacheKey);
    
    if (!user) {
      user = await User.findByPk(userId, {
        include: [{ model: Branch, as: 'branch' }],
        attributes: { exclude: ['password'] }
      });
      
      if (!user) {
        throw new Error('User not found');
      }
      
      // Cache for 5 minutes
      await cacheService.set(cacheKey, user, 300);
    }
    
    return user;
  }

  /**
   * Update user profile
   */
  async updateUser(userId, updates) {
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    // Prevent updating sensitive fields
    delete updates.password;
    delete updates.email;
    delete updates.role;
    delete updates.points;

    await user.update(updates);
    
    // Invalidate cache
    await cacheService.del(`user:${userId}`);
    
    return await this.getUserById(userId);
  }

  /**
   * Update profile picture
   */
  async updateProfilePicture(userId, file) {
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    // Upload to storage
    const imageUrl = await storageService.uploadImage(file, 'profiles');

    // Delete old profile picture if exists
    if (user.profile_picture) {
      await storageService.deleteFile(user.profile_picture);
    }

    await user.update({ profile_picture: imageUrl });
    
    // Invalidate cache
    await cacheService.del(`user:${userId}`);
    
    return await this.getUserById(userId);
  }

  /**
   * Update user preferences
   */
  async updatePreferences(userId, preferences) {
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    await user.update({ 
      preferences: { ...user.preferences, ...preferences }
    });
    
    await cacheService.del(`user:${userId}`);
    
    return await this.getUserById(userId);
  }

  /**
   * Change password
   */
  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    
    if (!isValidPassword) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    await user.update({ password: hashedPassword });
    
    return true;
  }

  /**
   * Get user activity
   */
  async getUserActivity(userId, options = {}) {
    const { page = 1, limit = 20, type } = options;
    
    const query = { user_id: userId };
    
    if (type) {
      query.activity_type = type;
    }

    const activities = await ActivityFeed.find(query)
      .sort({ created_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const total = await ActivityFeed.countDocuments(query);

    return {
      activities,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get user statistics
   */
  async getUserStats(userId) {
    const user = await User.findByPk(userId, {
      include: [
        { association: 'uploaded_notes', attributes: ['id'] },
        { association: 'uploaded_pyqs', attributes: ['id'] },
        { association: 'posts', attributes: ['id'] },
        { association: 'blogs', attributes: ['id'] },
        { association: 'listings', attributes: ['id'] }
      ]
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      points: user.points,
      reputation: user.reputation,
      notes_uploaded: user.uploaded_notes?.length || 0,
      pyqs_uploaded: user.uploaded_pyqs?.length || 0,
      posts_created: user.posts?.length || 0,
      blogs_written: user.blogs?.length || 0,
      items_listed: user.listings?.length || 0,
      member_since: user.createdAt
    };
  }

  /**
   * Search users
   */
  async searchUsers(options = {}) {
    const { query, branch, semester, page = 1, limit = 20 } = options;

    const where = {
      is_active: true,
      [Op.or]: [
        { name: { [Op.iLike]: `%${query}%` } },
        { username: { [Op.iLike]: `%${query}%` } },
        { email: { [Op.iLike]: `%${query}%` } }
      ]
    };

    if (branch) where.branch_id = branch;
    if (semester) where.current_semester = semester;

    const { rows: users, count: total } = await User.findAndCountAll({
      where,
      include: [{ model: Branch, as: 'branch' }],
      attributes: { exclude: ['password', 'email'] },
      limit,
      offset: (page - 1) * limit,
      order: [['reputation', 'DESC']]
    });

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get leaderboard
   */
  async getLeaderboard(options = {}) {
    const { type = 'points', branch, limit = 50 } = options;

    const where = { is_active: true };
    if (branch) where.branch_id = branch;

    const orderField = type === 'reputation' ? 'reputation' : 'points';

    const users = await User.findAll({
      where,
      include: [{ model: Branch, as: 'branch' }],
      attributes: { exclude: ['password', 'email'] },
      order: [[orderField, 'DESC']],
      limit
    });

    return users;
  }

  /**
   * Toggle follow/unfollow
   */
  async toggleFollow(userId, targetUserId) {
    const user = await User.findByPk(userId);
    const targetUser = await User.findByPk(targetUserId);

    if (!user || !targetUser) {
      throw new Error('User not found');
    }

    const following = user.following_ids || [];
    const followers = targetUser.follower_ids || [];

    const isFollowing = following.includes(targetUserId);

    if (isFollowing) {
      // Unfollow
      user.following_ids = following.filter(id => id !== targetUserId);
      targetUser.follower_ids = followers.filter(id => id !== userId);
      
      await user.save();
      await targetUser.save();

      return { action: 'unfollow', following: false };
    } else {
      // Follow
      user.following_ids = [...following, targetUserId];
      targetUser.follower_ids = [...followers, userId];
      
      await user.save();
      await targetUser.save();

      // Create activity
      await ActivityFeed.create({
        user_id: userId,
        activity_type: 'FOLLOW',
        resource_type: 'USER',
        resource_id: targetUserId,
        metadata: {
          target_username: targetUser.username
        }
      });

      return { action: 'follow', following: true };
    }
  }

  /**
   * Get followers
   */
  async getFollowers(userId, options = {}) {
    const { page = 1, limit = 20 } = options;

    const user = await User.findByPk(userId);
    if (!user) throw new Error('User not found');

    const followerIds = user.follower_ids || [];

    const { rows: followers, count: total } = await User.findAndCountAll({
      where: { id: { [Op.in]: followerIds } },
      attributes: { exclude: ['password', 'email'] },
      limit,
      offset: (page - 1) * limit
    });

    return {
      followers,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    };
  }

  /**
   * Get following
   */
  async getFollowing(userId, options = {}) {
    const { page = 1, limit = 20 } = options;

    const user = await User.findByPk(userId);
    if (!user) throw new Error('User not found');

    const followingIds = user.following_ids || [];

    const { rows: following, count: total } = await User.findAndCountAll({
      where: { id: { [Op.in]: followingIds } },
      attributes: { exclude: ['password', 'email'] },
      limit,
      offset: (page - 1) * limit
    });

    return {
      following,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    };
  }

  /**
   * Deactivate account
   */
  async deactivateAccount(userId, password) {
    const user = await User.findByPk(userId);
    if (!user) throw new Error('User not found');

    // Verify password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) throw new Error('Invalid password');

    await user.update({ is_active: false });
    await cacheService.del(`user:${userId}`);

    return true;
  }

  /**
   * Delete account
   */
  async deleteAccount(userId, password) {
    const user = await User.findByPk(userId);
    if (!user) throw new Error('User not found');

    // Verify password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) throw new Error('Invalid password');

    // Soft delete - anonymize user data
    await user.update({
      email: `deleted_${userId}@deleted.com`,
      username: `deleted_${userId}`,
      name: 'Deleted User',
      is_active: false,
      profile_picture: null,
      bio: null
    });

    await cacheService.del(`user:${userId}`);

    return true;
  }
}

module.exports = new UserService();
