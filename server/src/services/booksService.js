/**
 * Books Service
 * 
 * Business logic for managing books catalog
 */

const { Book, Subject, User } = require('../models/postgres');
const storageService = require('./storageService');
const { AppError } = require('../utils/errorUtils');
const logger = require('../config/logger');
const { Op } = require('sequelize');

class BooksService {
  /**
   * Add a new book
   */
  async addBook(userId, bookData, coverImage) {
    try {
      // Upload cover image if provided
      let coverImageUrl = null;
      if (coverImage) {
        coverImageUrl = await storageService.uploadFile(coverImage, 'books/covers');
      }

      // Create book record
      const book = await Book.create({
        ...bookData,
        cover_image_url: coverImageUrl,
        uploader_id: userId,
        rating: 0,
        rating_count: 0
      });

      // Load relations
      await book.reload({
        include: [
          { model: Subject, as: 'subject' },
          { model: User, as: 'uploader', attributes: ['id', 'full_name'] }
        ]
      });

      logger.info(`Book added by user ${userId}`);

      return book;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error adding book:', error);
      throw new AppError('Failed to add book', 500);
    }
  }

  /**
   * Get books with filters
   */
  async getBooks(filters = {}) {
    try {
      const {
        subject_id,
        category,
        search,
        sort = 'newest',
        page = 1,
        limit = 20
      } = filters;

      const where = {};

      if (subject_id) where.subject_id = subject_id;
      if (category) where.category = category;
      if (search) {
        where[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { author: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } }
        ];
      }

      // Determine sort order
      let order;
      switch (sort) {
        case 'rating':
          order = [['rating', 'DESC']];
          break;
        case 'title':
          order = [['title', 'ASC']];
          break;
        case 'oldest':
          order = [['created_at', 'ASC']];
          break;
        case 'newest':
        default:
          order = [['created_at', 'DESC']];
      }

      const offset = (page - 1) * limit;
      const { count, rows } = await Book.findAndCountAll({
        where,
        limit,
        offset,
        order,
        include: [
          { model: Subject, as: 'subject' },
          { model: User, as: 'uploader', attributes: ['id', 'full_name'] }
        ]
      });

      return {
        books: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting books:', error);
      throw new AppError('Failed to fetch books', 500);
    }
  }

  /**
   * Get book by ID
   */
  async getBookById(bookId) {
    try {
      const book = await Book.findByPk(bookId, {
        include: [
          { model: Subject, as: 'subject' },
          { model: User, as: 'uploader', attributes: ['id', 'full_name'] }
        ]
      });

      if (!book) {
        throw new AppError('Book not found', 404);
      }

      return book;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error getting book:', error);
      throw new AppError('Failed to fetch book', 500);
    }
  }

  /**
   * Update book
   */
  async updateBook(bookId, userId, updateData, newCoverImage) {
    try {
      const book = await Book.findByPk(bookId);

      if (!book) {
        throw new AppError('Book not found', 404);
      }

      // Only uploader or admin can update
      if (book.uploader_id !== userId) {
        throw new AppError('You can only update your own books', 403);
      }

      // Upload new cover image if provided
      if (newCoverImage) {
        // Delete old image if exists
        if (book.cover_image_url) {
          await storageService.deleteFile(book.cover_image_url);
        }
        
        // Upload new image
        updateData.cover_image_url = await storageService.uploadFile(newCoverImage, 'books/covers');
      }

      await book.update(updateData);

      await book.reload({
        include: [
          { model: Subject, as: 'subject' },
          { model: User, as: 'uploader', attributes: ['id', 'full_name'] }
        ]
      });

      logger.info(`Book ${bookId} updated by user ${userId}`);

      return book;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error updating book:', error);
      throw new AppError('Failed to update book', 500);
    }
  }

  /**
   * Delete book
   */
  async deleteBook(bookId, userId) {
    try {
      const book = await Book.findByPk(bookId);

      if (!book) {
        throw new AppError('Book not found', 404);
      }

      // Only uploader can delete
      if (book.uploader_id !== userId) {
        throw new AppError('You can only delete your own books', 403);
      }

      // Delete cover image if exists
      if (book.cover_image_url) {
        await storageService.deleteFile(book.cover_image_url);
      }

      // Delete record
      await book.destroy();

      logger.info(`Book ${bookId} deleted by user ${userId}`);

      return { message: 'Book deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error deleting book:', error);
      throw new AppError('Failed to delete book', 500);
    }
  }

  /**
   * Rate a book
   */
  async rateBook(bookId, userId, rating) {
    try {
      if (rating < 1 || rating > 5) {
        throw new AppError('Rating must be between 1 and 5', 400);
      }

      const book = await Book.findByPk(bookId);

      if (!book) {
        throw new AppError('Book not found', 404);
      }

      // Calculate new rating
      // This is simplified - in production, you'd store individual ratings in a separate table
      const currentTotal = book.rating * book.rating_count;
      const newRatingCount = book.rating_count + 1;
      const newRating = (currentTotal + rating) / newRatingCount;

      await book.update({
        rating: parseFloat(newRating.toFixed(2)),
        rating_count: newRatingCount
      });

      logger.info(`Book ${bookId} rated ${rating} by user ${userId}`);

      return {
        message: 'Book rated successfully',
        rating: book.rating,
        rating_count: book.rating_count
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error rating book:', error);
      throw new AppError('Failed to rate book', 500);
    }
  }

  /**
   * Get user's added books
   */
  async getUserBooks(userId, page = 1, limit = 20) {
    try {
      const offset = (page - 1) * limit;
      const { count, rows } = await Book.findAndCountAll({
        where: { uploader_id: userId },
        limit,
        offset,
        order: [['created_at', 'DESC']],
        include: [
          { model: Subject, as: 'subject' }
        ]
      });

      return {
        books: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting user books:', error);
      throw new AppError('Failed to fetch user books', 500);
    }
  }

  /**
   * Get top rated books
   */
  async getTopRatedBooks(limit = 10) {
    try {
      const books = await Book.findAll({
        where: {
          rating_count: { [Op.gte]: 5 } // At least 5 ratings
        },
        order: [['rating', 'DESC']],
        limit,
        include: [
          { model: Subject, as: 'subject' }
        ]
      });

      return books;
    } catch (error) {
      logger.error('Error getting top rated books:', error);
      throw new AppError('Failed to fetch top rated books', 500);
    }
  }

  /**
   * Get book categories
   */
  async getCategories() {
    try {
      const categories = await Book.findAll({
        attributes: [
          'category',
          [Book.sequelize.fn('COUNT', Book.sequelize.col('id')), 'count']
        ],
        group: ['category'],
        order: [[Book.sequelize.fn('COUNT', Book.sequelize.col('id')), 'DESC']]
      });

      return categories;
    } catch (error) {
      logger.error('Error getting book categories:', error);
      throw new AppError('Failed to fetch book categories', 500);
    }
  }

  /**
   * Get book statistics
   */
  async getBookStats() {
    try {
      const [totalBooks, totalRatings, avgRating] = await Promise.all([
        Book.count(),
        Book.sum('rating_count') || 0,
        Book.findAll({
          attributes: [
            [Book.sequelize.fn('AVG', Book.sequelize.col('rating')), 'avg_rating']
          ],
          where: {
            rating_count: { [Op.gt]: 0 }
          }
        })
      ]);

      return {
        total: totalBooks,
        totalRatings,
        avgRating: avgRating[0]?.dataValues?.avg_rating || 0
      };
    } catch (error) {
      logger.error('Error getting book stats:', error);
      throw new AppError('Failed to fetch book statistics', 500);
    }
  }
}

module.exports = new BooksService();
