/**
 * User Controller
 * 
 * Handles user-related operations including profile management,
 * authentication, and user preferences.
 */

const userService = require('../services/userService');
const { validationResult } = require('express-validator');

class UserController {
  /**
   * Get current user profile
   * @route GET /api/users/me
   * @access Private
   */
  async getCurrentUser(req, res, next) {
    try {
      const userId = req.user.id;
      const user = await userService.getUserById(userId);
      
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user by ID
   * @route GET /api/users/:id
   * @access Public
   */
  async getUserById(req, res, next) {
    try {
      const { id } = req.params;
      const user = await userService.getUserById(id);
      
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user profile
   * @route PUT /api/users/me
   * @access Private
   */
  async updateProfile(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const updates = req.body;
      
      const updatedUser = await userService.updateUser(userId, updates);
      
      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: updatedUser
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update profile picture
   * @route POST /api/users/me/profile-picture
   * @access Private
   */
  async updateProfilePicture(req, res, next) {
    try {
      const userId = req.user.id;
      const file = req.file;

      if (!file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }

      const updatedUser = await userService.updateProfilePicture(userId, file);
      
      res.json({
        success: true,
        message: 'Profile picture updated successfully',
        data: updatedUser
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user preferences
   * @route PUT /api/users/me/preferences
   * @access Private
   */
  async updatePreferences(req, res, next) {
    try {
      const userId = req.user.id;
      const preferences = req.body;
      
      const updatedUser = await userService.updatePreferences(userId, preferences);
      
      res.json({
        success: true,
        message: 'Preferences updated successfully',
        data: updatedUser
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Change password
   * @route PUT /api/users/me/password
   * @access Private
   */
  async changePassword(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const { current_password, new_password } = req.body;
      
      await userService.changePassword(userId, current_password, new_password);
      
      res.json({
        success: true,
        message: 'Password changed successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user activity feed
   * @route GET /api/users/:id/activity
   * @access Public
   */
  async getUserActivity(req, res, next) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20, type } = req.query;
      
      const activity = await userService.getUserActivity(id, {
        page: parseInt(page),
        limit: parseInt(limit),
        type
      });
      
      res.json({
        success: true,
        data: activity
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user statistics
   * @route GET /api/users/:id/stats
   * @access Public
   */
  async getUserStats(req, res, next) {
    try {
      const { id } = req.params;
      const stats = await userService.getUserStats(id);
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Search users
   * @route GET /api/users/search
   * @access Public
   */
  async searchUsers(req, res, next) {
    try {
      const { q, branch, semester, page = 1, limit = 20 } = req.query;
      
      if (!q || q.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Search query must be at least 2 characters'
        });
      }
      
      const results = await userService.searchUsers({
        query: q,
        branch,
        semester,
        page: parseInt(page),
        limit: parseInt(limit)
      });
      
      res.json({
        success: true,
        data: results
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get leaderboard
   * @route GET /api/users/leaderboard
   * @access Public
   */
  async getLeaderboard(req, res, next) {
    try {
      const { type = 'points', branch, limit = 50 } = req.query;
      
      const leaderboard = await userService.getLeaderboard({
        type,
        branch,
        limit: parseInt(limit)
      });
      
      res.json({
        success: true,
        data: leaderboard
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Follow/unfollow user
   * @route POST /api/users/:id/follow
   * @access Private
   */
  async toggleFollow(req, res, next) {
    try {
      const userId = req.user.id;
      const targetUserId = req.params.id;
      
      if (userId === targetUserId) {
        return res.status(400).json({
          success: false,
          message: 'You cannot follow yourself'
        });
      }
      
      const result = await userService.toggleFollow(userId, targetUserId);
      
      res.json({
        success: true,
        message: result.action === 'follow' ? 'User followed successfully' : 'User unfollowed successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user followers
   * @route GET /api/users/:id/followers
   * @access Public
   */
  async getFollowers(req, res, next) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20 } = req.query;
      
      const followers = await userService.getFollowers(id, {
        page: parseInt(page),
        limit: parseInt(limit)
      });
      
      res.json({
        success: true,
        data: followers
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user following
   * @route GET /api/users/:id/following
   * @access Public
   */
  async getFollowing(req, res, next) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20 } = req.query;
      
      const following = await userService.getFollowing(id, {
        page: parseInt(page),
        limit: parseInt(limit)
      });
      
      res.json({
        success: true,
        data: following
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Deactivate account
   * @route POST /api/users/me/deactivate
   * @access Private
   */
  async deactivateAccount(req, res, next) {
    try {
      const userId = req.user.id;
      const { password } = req.body;
      
      await userService.deactivateAccount(userId, password);
      
      res.json({
        success: true,
        message: 'Account deactivated successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete account
   * @route DELETE /api/users/me
   * @access Private
   */
  async deleteAccount(req, res, next) {
    try {
      const userId = req.user.id;
      const { password } = req.body;
      
      await userService.deleteAccount(userId, password);
      
      res.json({
        success: true,
        message: 'Account deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserController();
