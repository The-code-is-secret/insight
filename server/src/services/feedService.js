/**
 * Feed Service
 * 
 * Business logic for social feed operations
 */

const { FeedPost, FeedComment, User } = require('../models/postgres');
const { sequelize } = require('../config/database');
const storageService = require('./storageService');
const notificationService = require('./notificationService');
const { AppError } = require('../utils/errorUtils');
const logger = require('../config/logger');
const { Op } = require('sequelize');

class FeedService {
  /**
   * Create a new post
   */
  async createPost(userId, postData, files = []) {
    try {
      const { content, type, visibility, tags } = postData;

      // Upload media files if provided
      let mediaUrls = [];
      if (files && files.length > 0) {
        mediaUrls = await Promise.all(
          files.map(file => storageService.uploadFile(file, 'feed'))
        );
      }

      // Create post
      const post = await FeedPost.create({
        user_id: userId,
        content,
        type: type || 'text',
        visibility: visibility || 'public',
        media_urls: mediaUrls,
        tags: tags || []
      });

      // Load user details
      const postWithUser = await FeedPost.findByPk(post.id, {
        include: [
          {
            model: User,
            as: 'author',
            attributes: ['id', 'full_name', 'profile_picture_url', 'roll_number']
          }
        ]
      });

      logger.info(`Feed post created: ${post.id} by user ${userId}`);

      return postWithUser;
    } catch (error) {
      logger.error('Error creating post:', error);
      throw new AppError('Failed to create post', 500);
    }
  }

  /**
   * Get feed with filters
   */
  async getFeed(options) {
    try {
      const { userId, type, page, limit } = options;
      
      const where = { visibility: 'public' };
      if (type && type !== 'all') where.type = type;

      const offset = (page - 1) * limit;
      const { count, rows } = await FeedPost.findAndCountAll({
        where,
        order: [['created_at', 'DESC']],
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

      // Add like status for current user
      const postsWithLikeStatus = await Promise.all(rows.map(async (post) => {
        const postData = post.toJSON();
        if (userId) {
          // Check if user liked this post
          const liked = await sequelize.query(
            'SELECT 1 FROM post_likes WHERE post_id = ? AND user_id = ? LIMIT 1',
            { replacements: [post.id, userId], type: sequelize.QueryTypes.SELECT }
          );
          postData.is_liked = liked.length > 0;
        }
        return postData;
      }));

      return {
        posts: postsWithLikeStatus,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting feed:', error);
      throw new AppError('Failed to fetch feed', 500);
    }
  }

  /**
   * Get post by ID
   */
  async getPostById(postId, userId = null) {
    try {
      const post = await FeedPost.findByPk(postId, {
        include: [
          {
            model: User,
            as: 'author',
            attributes: ['id', 'full_name', 'profile_picture_url', 'roll_number', 'branch_id']
          }
        ]
      });

      if (!post) {
        throw new AppError('Post not found', 404);
      }

      const postData = post.toJSON();

      // Check if user liked this post
      if (userId) {
        const liked = await sequelize.query(
          'SELECT 1 FROM post_likes WHERE post_id = ? AND user_id = ? LIMIT 1',
          { replacements: [postId, userId], type: sequelize.QueryTypes.SELECT }
        );
        postData.is_liked = liked.length > 0;
      }

      return postData;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error getting post:', error);
      throw new AppError('Failed to fetch post', 500);
    }
  }

  /**
   * Update post
   */
  async updatePost(postId, userId, updateData) {
    try {
      const post = await FeedPost.findByPk(postId);

      if (!post) {
        throw new AppError('Post not found', 404);
      }

      if (post.user_id !== userId) {
        throw new AppError('You can only update your own posts', 403);
      }

      const { content, tags } = updateData;
      await post.update({ content, tags });

      logger.info(`Post updated: ${postId} by user ${userId}`);

      return post;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error updating post:', error);
      throw new AppError('Failed to update post', 500);
    }
  }

  /**
   * Delete post
   */
  async deletePost(postId, userId) {
    try {
      const post = await FeedPost.findByPk(postId);

      if (!post) {
        throw new AppError('Post not found', 404);
      }

      if (post.user_id !== userId) {
        throw new AppError('You can only delete your own posts', 403);
      }

      await post.destroy();

      logger.info(`Post deleted: ${postId} by user ${userId}`);

      return { message: 'Post deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error deleting post:', error);
      throw new AppError('Failed to delete post', 500);
    }
  }

  /**
   * Like/Unlike a post
   */
  async toggleLike(postId, userId) {
    const transaction = await sequelize.transaction();
    
    try {
      const post = await FeedPost.findByPk(postId);

      if (!post) {
        throw new AppError('Post not found', 404);
      }

      // Check if already liked
      const existingLike = await sequelize.query(
        'SELECT id FROM post_likes WHERE post_id = ? AND user_id = ?',
        { replacements: [postId, userId], type: sequelize.QueryTypes.SELECT, transaction }
      );

      if (existingLike.length > 0) {
        // Unlike
        await sequelize.query(
          'DELETE FROM post_likes WHERE post_id = ? AND user_id = ?',
          { replacements: [postId, userId], transaction }
        );
        await post.decrement('like_count', { transaction });
        await transaction.commit();

        logger.info(`Post unliked: ${postId} by user ${userId}`);
        return { liked: false, likeCount: post.like_count - 1 };
      } else {
        // Like
        await sequelize.query(
          'INSERT INTO post_likes (post_id, user_id, created_at) VALUES (?, ?, NOW())',
          { replacements: [postId, userId], transaction }
        );
        await post.increment('like_count', { transaction });
        await transaction.commit();

        // Notify post author
        if (post.user_id !== userId) {
          await notificationService.createNotification({
            userId: post.user_id,
            type: 'post_liked',
            title: 'New Like',
            message: 'Someone liked your post',
            data: { postId, likedBy: userId }
          });
        }

        logger.info(`Post liked: ${postId} by user ${userId}`);
        return { liked: true, likeCount: post.like_count + 1 };
      }
    } catch (error) {
      await transaction.rollback();
      if (error instanceof AppError) throw error;
      logger.error('Error toggling like:', error);
      throw new AppError('Failed to like/unlike post', 500);
    }
  }

  /**
   * Add comment to post
   */
  async addComment(postId, userId, content, parentCommentId = null) {
    try {
      const post = await FeedPost.findByPk(postId);

      if (!post) {
        throw new AppError('Post not found', 404);
      }

      // Create comment
      const comment = await FeedComment.create({
        post_id: postId,
        user_id: userId,
        content,
        parent_comment_id: parentCommentId
      });

      // Increment comment count on post
      await post.increment('comment_count');

      // Load comment with user details
      const commentWithUser = await FeedComment.findByPk(comment.id, {
        include: [
          {
            model: User,
            as: 'author',
            attributes: ['id', 'full_name', 'profile_picture_url']
          }
        ]
      });

      // Notify post author
      if (post.user_id !== userId) {
        await notificationService.createNotification({
          userId: post.user_id,
          type: 'post_commented',
          title: 'New Comment',
          message: 'Someone commented on your post',
          data: { postId, commentId: comment.id, commentedBy: userId }
        });
      }

      logger.info(`Comment added to post ${postId} by user ${userId}`);

      return commentWithUser;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error adding comment:', error);
      throw new AppError('Failed to add comment', 500);
    }
  }

  /**
   * Get comments for a post
   */
  async getComments(postId, page = 1, limit = 20) {
    try {
      const offset = (page - 1) * limit;
      const { count, rows } = await FeedComment.findAndCountAll({
        where: { post_id: postId, parent_comment_id: null },
        order: [['created_at', 'DESC']],
        limit,
        offset,
        include: [
          {
            model: User,
            as: 'author',
            attributes: ['id', 'full_name', 'profile_picture_url']
          },
          {
            model: FeedComment,
            as: 'replies',
            include: [
              {
                model: User,
                as: 'author',
                attributes: ['id', 'full_name', 'profile_picture_url']
              }
            ]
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
      const comment = await FeedComment.findByPk(commentId);

      if (!comment) {
        throw new AppError('Comment not found', 404);
      }

      if (comment.user_id !== userId) {
        throw new AppError('You can only delete your own comments', 403);
      }

      // Decrement comment count on post
      await FeedPost.decrement('comment_count', { where: { id: comment.post_id } });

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
   * Get user's posts
   */
  async getUserPosts(targetUserId, currentUserId, page = 1, limit = 20) {
    try {
      const where = { user_id: targetUserId };
      
      // Show private posts only if viewing own profile
      if (targetUserId !== currentUserId) {
        where.visibility = 'public';
      }

      const offset = (page - 1) * limit;
      const { count, rows } = await FeedPost.findAndCountAll({
        where,
        order: [['created_at', 'DESC']],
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
        posts: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting user posts:', error);
      throw new AppError('Failed to fetch user posts', 500);
    }
  }

  /**
   * Get trending posts
   */
  async getTrendingPosts(limit = 10) {
    try {
      // Posts with most engagement in last 7 days
      const posts = await FeedPost.findAll({
        where: {
          created_at: {
            [Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          },
          visibility: 'public'
        },
        order: [
          [sequelize.literal('(like_count + comment_count * 2)'), 'DESC']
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

      return posts;
    } catch (error) {
      logger.error('Error getting trending posts:', error);
      throw new AppError('Failed to fetch trending posts', 500);
    }
  }
}

module.exports = new FeedService();
