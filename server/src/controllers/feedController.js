/**
 * Feed Controller
 * 
 * Handles social feed operations including posts, comments, and likes.
 */

const feedService = require('../services/feedService');
const { validationResult } = require('express-validator');

class FeedController {
  /**
   * Create post
   * @route POST /api/feed/posts
   * @access Private
   */
  async createPost(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const userId = req.user.id;
      const postData = req.body;
      const files = req.files;

      const post = await feedService.createPost(userId, postData, files);

      res.status(201).json({
        success: true,
        message: 'Post created successfully',
        data: post
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get feed
   * @route GET /api/feed
   * @access Public
   */
  async getFeed(req, res, next) {
    try {
      const userId = req.user?.id;
      const { type = 'all', page = 1, limit = 20 } = req.query;

      const feed = await feedService.getFeed({
        userId, type, page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: feed });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get post by ID
   * @route GET /api/feed/posts/:id
   * @access Public
   */
  async getPostById(req, res, next) {
    try {
      const { id } = req.params;
      const post = await feedService.getPostById(id);
      res.json({ success: true, data: post });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update post
   * @route PUT /api/feed/posts/:id
   * @access Private (Owner only)
   */
  async updatePost(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;

      const post = await feedService.updatePost(id, userId, updates);
      res.json({ success: true, message: 'Post updated successfully', data: post });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete post
   * @route DELETE /api/feed/posts/:id
   * @access Private (Owner or Admin)
   */
  async deletePost(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await feedService.deletePost(id, userId, userRole);
      res.json({ success: true, message: 'Post deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Like/unlike post
   * @route POST /api/feed/posts/:id/like
   * @access Private
   */
  async toggleLike(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const result = await feedService.toggleLike(id, userId);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Vote on poll
   * @route POST /api/feed/posts/:id/vote
   * @access Private
   */
  async voteOnPoll(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { option_index } = req.body;

      const result = await feedService.voteOnPoll(id, userId, option_index);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Add comment
   * @route POST /api/feed/posts/:id/comments
   * @access Private
   */
  async addComment(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { content, parent_comment_id } = req.body;

      const comment = await feedService.addComment(id, userId, content, parent_comment_id);
      res.status(201).json({ success: true, data: comment });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get comments
   * @route GET /api/feed/posts/:id/comments
   * @access Public
   */
  async getComments(req, res, next) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 50 } = req.query;

      const comments = await feedService.getComments(id, {
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: comments });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete comment
   * @route DELETE /api/feed/comments/:id
   * @access Private (Owner or Admin)
   */
  async deleteComment(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await feedService.deleteComment(id, userId, userRole);
      res.json({ success: true, message: 'Comment deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Report post
   * @route POST /api/feed/posts/:id/report
   * @access Private
   */
  async reportPost(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { reason, description } = req.body;

      await feedService.reportPost(id, userId, { reason, description });
      res.json({ success: true, message: 'Post reported successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new FeedController();
