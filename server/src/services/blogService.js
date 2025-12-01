/**
 * Blog Service
 * 
 * Business logic for blog operations
 */

const { Blog, BlogComment, BlogVote, User } = require('../models/postgres');
const { sequelize } = require('../config/database');
const storageService = require('./storageService');
const notificationService = require('./notificationService');
const { AppError } = require('../utils/errorUtils');
const logger = require('../config/logger');
const { Op } = require('sequelize');

class BlogService {
  /**
   * Create a new blog post
   */
  async createBlog(userId, blogData, coverImage = null) {
    try {
      const { title, content, excerpt, tags, category, status } = blogData;

      // Upload cover image if provided
      let coverImageUrl = null;
      if (coverImage) {
        coverImageUrl = await storageService.uploadFile(coverImage, 'blogs');
      }

      // Create blog
      const blog = await Blog.create({
        author_id: userId,
        title,
        content,
        excerpt,
        cover_image_url: coverImageUrl,
        tags: tags || [],
        category,
        status: status || 'draft',
        published_at: status === 'published' ? new Date() : null
      });

      logger.info(`Blog created: ${blog.id} by user ${userId}`);

      return blog;
    } catch (error) {
      logger.error('Error creating blog:', error);
      throw new AppError('Failed to create blog', 500);
    }
  }

  /**
   * Get blogs with filters
   */
  async getBlogs(filters) {
    try {
      const { category, tag, author_id, search, sort, page, limit } = filters;
      
      const where = { status: 'published' };

      // Apply filters
      if (category) where.category = category;
      if (author_id) where.author_id = author_id;
      if (tag) where.tags = { [Op.contains]: [tag] };
      if (search) {
        where[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { excerpt: { [Op.iLike]: `%${search}%` } }
        ];
      }

      // Determine sort order
      let order = [['published_at', 'DESC']];
      if (sort === 'popular') order = [['view_count', 'DESC']];
      if (sort === 'trending') order = [[sequelize.literal('(upvote_count - downvote_count)'), 'DESC']];

      // Execute query with pagination
      const offset = (page - 1) * limit;
      const { count, rows } = await Blog.findAndCountAll({
        where,
        order,
        limit,
        offset,
        include: [
          {
            model: User,
            as: 'author',
            attributes: ['id', 'full_name', 'profile_picture_url', 'roll_number']
          }
        ]
      });

      return {
        blogs: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting blogs:', error);
      throw new AppError('Failed to fetch blogs', 500);
    }
  }

  /**
   * Get blog by ID
   */
  async getBlogById(blogId, userId = null) {
    try {
      const blog = await Blog.findByPk(blogId, {
        include: [
          {
            model: User,
            as: 'author',
            attributes: ['id', 'full_name', 'profile_picture_url', 'roll_number', 'bio']
          }
        ]
      });

      if (!blog) {
        throw new AppError('Blog not found', 404);
      }

      // Increment view count
      if (userId && userId !== blog.author_id) {
        await blog.increment('view_count');
      }

      const blogData = blog.toJSON();

      // Get user's vote if logged in
      if (userId) {
        const vote = await BlogVote.findOne({
          where: { blog_id: blogId, user_id: userId }
        });
        blogData.user_vote = vote ? vote.vote_type : null;
      }

      return blogData;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error getting blog:', error);
      throw new AppError('Failed to fetch blog', 500);
    }
  }

  /**
   * Update blog
   */
  async updateBlog(blogId, userId, updateData, newCoverImage = null) {
    try {
      const blog = await Blog.findByPk(blogId);

      if (!blog) {
        throw new AppError('Blog not found', 404);
      }

      if (blog.author_id !== userId) {
        throw new AppError('You can only update your own blogs', 403);
      }

      // Upload new cover image if provided
      if (newCoverImage) {
        const coverImageUrl = await storageService.uploadFile(newCoverImage, 'blogs');
        updateData.cover_image_url = coverImageUrl;
      }

      // Update published_at if publishing
      if (updateData.status === 'published' && blog.status === 'draft') {
        updateData.published_at = new Date();
      }

      await blog.update(updateData);

      logger.info(`Blog updated: ${blogId} by user ${userId}`);

      return blog;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error updating blog:', error);
      throw new AppError('Failed to update blog', 500);
    }
  }

  /**
   * Delete blog
   */
  async deleteBlog(blogId, userId) {
    try {
      const blog = await Blog.findByPk(blogId);

      if (!blog) {
        throw new AppError('Blog not found', 404);
      }

      if (blog.author_id !== userId) {
        throw new AppError('You can only delete your own blogs', 403);
      }

      await blog.destroy();

      logger.info(`Blog deleted: ${blogId} by user ${userId}`);

      return { message: 'Blog deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error deleting blog:', error);
      throw new AppError('Failed to delete blog', 500);
    }
  }

  /**
   * Vote on a blog (upvote/downvote)
   */
  async voteBlog(blogId, userId, voteType) {
    const transaction = await sequelize.transaction();
    
    try {
      const blog = await Blog.findByPk(blogId);

      if (!blog) {
        throw new AppError('Blog not found', 404);
      }

      if (blog.author_id === userId) {
        throw new AppError('You cannot vote on your own blog', 400);
      }

      // Check existing vote
      const existingVote = await BlogVote.findOne({
        where: { blog_id: blogId, user_id: userId },
        transaction
      });

      if (existingVote) {
        if (existingVote.vote_type === voteType) {
          // Remove vote
          await existingVote.destroy({ transaction });
          const field = voteType === 'upvote' ? 'upvote_count' : 'downvote_count';
          await blog.decrement(field, { transaction });
          await transaction.commit();
          return { voted: false, voteType: null };
        } else {
          // Change vote
          const oldField = existingVote.vote_type === 'upvote' ? 'upvote_count' : 'downvote_count';
          const newField = voteType === 'upvote' ? 'upvote_count' : 'downvote_count';
          await blog.decrement(oldField, { transaction });
          await blog.increment(newField, { transaction });
          await existingVote.update({ vote_type: voteType }, { transaction });
          await transaction.commit();
          return { voted: true, voteType };
        }
      } else {
        // New vote
        await BlogVote.create({
          blog_id: blogId,
          user_id: userId,
          vote_type: voteType
        }, { transaction });
        const field = voteType === 'upvote' ? 'upvote_count' : 'downvote_count';
        await blog.increment(field, { transaction });
        await transaction.commit();

        // Notify author
        await notificationService.createNotification({
          userId: blog.author_id,
          type: 'blog_voted',
          title: 'New Vote on Your Blog',
          message: `Someone ${voteType}d your blog`,
          data: { blogId, votedBy: userId }
        });

        return { voted: true, voteType };
      }
    } catch (error) {
      await transaction.rollback();
      if (error instanceof AppError) throw error;
      logger.error('Error voting on blog:', error);
      throw new AppError('Failed to vote on blog', 500);
    }
  }

  /**
   * Add comment to blog
   */
  async addComment(blogId, userId, content) {
    try {
      const blog = await Blog.findByPk(blogId);

      if (!blog) {
        throw new AppError('Blog not found', 404);
      }

      const comment = await BlogComment.create({
        blog_id: blogId,
        user_id: userId,
        content
      });

      // Increment comment count
      await blog.increment('comment_count');

      // Load comment with user
      const commentWithUser = await BlogComment.findByPk(comment.id, {
        include: [
          {
            model: User,
            as: 'author',
            attributes: ['id', 'full_name', 'profile_picture_url']
          }
        ]
      });

      // Notify blog author
      if (blog.author_id !== userId) {
        await notificationService.createNotification({
          userId: blog.author_id,
          type: 'blog_commented',
          title: 'New Comment on Your Blog',
          message: 'Someone commented on your blog',
          data: { blogId, commentId: comment.id }
        });
      }

      logger.info(`Comment added to blog ${blogId} by user ${userId}`);

      return commentWithUser;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error adding comment:', error);
      throw new AppError('Failed to add comment', 500);
    }
  }

  /**
   * Get comments for blog
   */
  async getComments(blogId, page = 1, limit = 20) {
    try {
      const offset = (page - 1) * limit;
      const { count, rows } = await BlogComment.findAndCountAll({
        where: { blog_id: blogId },
        order: [['created_at', 'DESC']],
        limit,
        offset,
        include: [
          {
            model: User,
            as: 'author',
            attributes: ['id', 'full_name', 'profile_picture_url']
          }
        ]
      });

      return {
        comments: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting comments:', error);
      throw new AppError('Failed to fetch comments', 500);
    }
  }

  /**
   * Delete comment
   */
  async deleteComment(commentId, userId) {
    try {
      const comment = await BlogComment.findByPk(commentId);

      if (!comment) {
        throw new AppError('Comment not found', 404);
      }

      if (comment.user_id !== userId) {
        throw new AppError('You can only delete your own comments', 403);
      }

      await Blog.decrement('comment_count', { where: { id: comment.blog_id } });
      await comment.destroy();

      logger.info(`Comment deleted: ${commentId} by user ${userId}`);

      return { message: 'Comment deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error deleting comment:', error);
      throw new AppError('Failed to delete comment', 500);
    }
  }

  /**
   * Get user's blogs
   */
  async getUserBlogs(targetUserId, currentUserId, page = 1, limit = 20) {
    try {
      const where = { author_id: targetUserId };
      
      // Show drafts only to the author
      if (targetUserId !== currentUserId) {
        where.status = 'published';
      }

      const offset = (page - 1) * limit;
      const { count, rows } = await Blog.findAndCountAll({
        where,
        order: [['created_at', 'DESC']],
        limit,
        offset
      });

      return {
        blogs: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting user blogs:', error);
      throw new AppError('Failed to fetch user blogs', 500);
    }
  }

  /**
   * Get trending blogs
   */
  async getTrendingBlogs(limit = 10, days = 7) {
    try {
      const blogs = await Blog.findAll({
        where: {
          status: 'published',
          published_at: {
            [Op.gte]: new Date(Date.now() - days * 24 * 60 * 60 * 1000)
          }
        },
        order: [
          [sequelize.literal('(upvote_count - downvote_count + comment_count * 2 + view_count / 10)'), 'DESC']
        ],
        limit,
        include: [
          {
            model: User,
            as: 'author',
            attributes: ['id', 'full_name', 'profile_picture_url']
          }
        ]
      });

      return blogs;
    } catch (error) {
      logger.error('Error getting trending blogs:', error);
      throw new AppError('Failed to fetch trending blogs', 500);
    }
  }
}

module.exports = new BlogService();
