/**
 * Blog Controller
 * 
 * Handles blog operations including creating, publishing,
 * commenting, and managing blog posts.
 */

const blogService = require('../services/blogService');
const { validationResult } = require('express-validator');

class BlogController {
  /**
   * Create blog post
   * @route POST /api/blogs
   * @access Private
   */
  async createBlog(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const userId = req.user.id;
      const blogData = req.body;

      const blog = await blogService.createBlog(userId, blogData);
      res.status(201).json({ success: true, message: 'Blog created successfully', data: blog });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all blogs
   * @route GET /api/blogs
   * @access Public
   */
  async getBlogs(req, res, next) {
    try {
      const { category, tag, status = 'published', search, featured_only, sort = 'recent', page = 1, limit = 20 } = req.query;

      const blogs = await blogService.getBlogs({
        category, tag, status, search,
        featured_only: featured_only === 'true',
        sort, page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: blogs });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get blog by slug
   * @route GET /api/blogs/:slug
   * @access Public
   */
  async getBlogBySlug(req, res, next) {
    try {
      const { slug } = req.params;
      const blog = await blogService.getBlogBySlug(slug);
      res.json({ success: true, data: blog });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update blog
   * @route PUT /api/blogs/:id
   * @access Private (Owner only)
   */
  async updateBlog(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;

      const blog = await blogService.updateBlog(id, userId, updates);
      res.json({ success: true, message: 'Blog updated successfully', data: blog });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete blog
   * @route DELETE /api/blogs/:id
   * @access Private (Owner or Admin)
   */
  async deleteBlog(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await blogService.deleteBlog(id, userId, userRole);
      res.json({ success: true, message: 'Blog deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Publish/unpublish blog
   * @route POST /api/blogs/:id/publish
   * @access Private (Owner only)
   */
  async togglePublish(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const blog = await blogService.togglePublish(id, userId);
      res.json({ success: true, data: blog });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Like blog
   * @route POST /api/blogs/:id/like
   * @access Private
   */
  async likeBlog(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const result = await blogService.likeBlog(id, userId);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Add comment
   * @route POST /api/blogs/:id/comments
   * @access Private
   */
  async addComment(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { content, parent_comment_id } = req.body;

      const comment = await blogService.addComment(id, userId, content, parent_comment_id);
      res.status(201).json({ success: true, data: comment });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get comments
   * @route GET /api/blogs/:id/comments
   * @access Public
   */
  async getComments(req, res, next) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 50 } = req.query;

      const comments = await blogService.getComments(id, {
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: comments });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user blogs
   * @route GET /api/blogs/author/:userId
   * @access Public
   */
  async getUserBlogs(req, res, next) {
    try {
      const { userId } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const blogs = await blogService.getUserBlogs(userId, {
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: blogs });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get trending blogs
   * @route GET /api/blogs/trending
   * @access Public
   */
  async getTrendingBlogs(req, res, next) {
    try {
      const { period = 'week', limit = 10 } = req.query;

      const blogs = await blogService.getTrendingBlogs({
        period, limit: parseInt(limit)
      });

      res.json({ success: true, data: blogs });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new BlogController();
