/**
 * Books Controller
 * 
 * Handles textbooks and reference materials operations including
 * adding books, ratings, and recommendations.
 */

const booksService = require('../services/booksService');
const { validationResult } = require('express-validator');

class BooksController {
  /**
   * Add a new book
   * @route POST /api/books
   * @access Private
   */
  async addBook(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const userId = req.user.id;
      const bookData = req.body;

      const book = await booksService.createBook(userId, bookData);

      res.status(201).json({
        success: true,
        message: 'Book added successfully',
        data: book
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all books with filters
   * @route GET /api/books
   * @access Public
   */
  async getBooks(req, res, next) {
    try {
      const {
        subject,
        branch,
        search,
        recommended_only,
        verified_only,
        sort = 'rating',
        page = 1,
        limit = 20
      } = req.query;

      const books = await booksService.getBooks({
        subject,
        branch,
        search,
        recommended_only: recommended_only === 'true',
        verified_only: verified_only === 'true',
        sort,
        page: parseInt(page),
        limit: parseInt(limit)
      });

      res.json({
        success: true,
        data: books
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get book by ID
   * @route GET /api/books/:id
   * @access Public
   */
  async getBookById(req, res, next) {
    try {
      const { id } = req.params;
      const book = await booksService.getBookById(id);

      res.json({
        success: true,
        data: book
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update book
   * @route PUT /api/books/:id
   * @access Private (Owner or Admin)
   */
  async updateBook(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;
      const updates = req.body;

      const book = await booksService.updateBook(id, userId, userRole, updates);

      res.json({
        success: true,
        message: 'Book updated successfully',
        data: book
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete book
   * @route DELETE /api/books/:id
   * @access Private (Owner or Admin)
   */
  async deleteBook(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await booksService.deleteBook(id, userId, userRole);

      res.json({
        success: true,
        message: 'Book deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Rate book
   * @route POST /api/books/:id/rate
   * @access Private
   */
  async rateBook(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { rating, review } = req.body;

      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({
          success: false,
          message: 'Rating must be between 1 and 5'
        });
      }

      const result = await booksService.rateBook(id, userId, rating, review);

      res.json({
        success: true,
        message: 'Book rated successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get book ratings
   * @route GET /api/books/:id/ratings
   * @access Public
   */
  async getBookRatings(req, res, next) {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const ratings = await booksService.getBookRatings(id, {
        page: parseInt(page),
        limit: parseInt(limit)
      });

      res.json({
        success: true,
        data: ratings
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get recommended books for a subject
   * @route GET /api/books/recommended/:subjectId
   * @access Public
   */
  async getRecommendedBooks(req, res, next) {
    try {
      const { subjectId } = req.params;
      
      const books = await booksService.getRecommendedBooks(subjectId);

      res.json({
        success: true,
        data: books
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Search books by ISBN
   * @route GET /api/books/isbn/:isbn
   * @access Public
   */
  async searchByIsbn(req, res, next) {
    try {
      const { isbn } = req.params;
      
      const book = await booksService.searchByIsbn(isbn);

      res.json({
        success: true,
        data: book
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new BooksController();
