/**
 * Search Controller
 * 
 * Handles unified search across all resources.
 */

const searchService = require('../services/searchService');

class SearchController {
  /**
   * Global search
   * @route GET /api/search
   * @access Public
   */
  async globalSearch(req, res, next) {
    try {
      const { q, type, filters, page = 1, limit = 20 } = req.query;

      if (!q || q.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Search query must be at least 2 characters'
        });
      }

      const results = await searchService.globalSearch({
        query: q,
        type,
        filters: filters ? JSON.parse(filters) : {},
        page: parseInt(page),
        limit: parseInt(limit)
      });

      res.json({ success: true, data: results });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Search notes
   * @route GET /api/search/notes
   * @access Public
   */
  async searchNotes(req, res, next) {
    try {
      const { q, subject, branch, semester, type, page = 1, limit = 20 } = req.query;

      const results = await searchService.searchNotes({
        query: q, subject, branch, semester, type,
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: results });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Search PYQs
   * @route GET /api/search/pyqs
   * @access Public
   */
  async searchPyqs(req, res, next) {
    try {
      const { q, subject, year, exam_type, page = 1, limit = 20 } = req.query;

      const results = await searchService.searchPyqs({
        query: q, subject, year, exam_type,
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: results });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Search professors
   * @route GET /api/search/professors
   * @access Public
   */
  async searchProfessors(req, res, next) {
    try {
      const { q, branch, min_rating, page = 1, limit = 20 } = req.query;

      const results = await searchService.searchProfessors({
        query: q, branch, min_rating,
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: results });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Search courses
   * @route GET /api/search/courses
   * @access Public
   */
  async searchCourses(req, res, next) {
    try {
      const { q, branch, semester, page = 1, limit = 20 } = req.query;

      const results = await searchService.searchCourses({
        query: q, branch, semester,
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: results });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Search blogs
   * @route GET /api/search/blogs
   * @access Public
   */
  async searchBlogs(req, res, next) {
    try {
      const { q, category, tag, page = 1, limit = 20 } = req.query;

      const results = await searchService.searchBlogs({
        query: q, category, tag,
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: results });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get search suggestions
   * @route GET /api/search/suggestions
   * @access Public
   */
  async getSearchSuggestions(req, res, next) {
    try {
      const { q, type } = req.query;

      if (!q || q.trim().length < 2) {
        return res.json({ success: true, data: [] });
      }

      const suggestions = await searchService.getSearchSuggestions(q, type);

      res.json({ success: true, data: suggestions });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get trending searches
   * @route GET /api/search/trending
   * @access Public
   */
  async getTrendingSearches(req, res, next) {
    try {
      const { limit = 10 } = req.query;

      const trending = await searchService.getTrendingSearches(parseInt(limit));

      res.json({ success: true, data: trending });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get popular tags
   * @route GET /api/search/tags/popular
   * @access Public
   */
  async getPopularTags(req, res, next) {
    try {
      const { type, limit = 20 } = req.query;

      const tags = await searchService.getPopularTags(type, parseInt(limit));

      res.json({ success: true, data: tags });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new SearchController();
