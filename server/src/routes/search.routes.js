/**
 * Search Routes
 * 
 * API endpoints for unified search.
 */

const express = require('express');
const router = express.Router();
const searchController = require('../controllers/searchController');

// All search routes are public
router.get('/', searchController.globalSearch);
router.get('/notes', searchController.searchNotes);
router.get('/pyqs', searchController.searchPyqs);
router.get('/professors', searchController.searchProfessors);
router.get('/courses', searchController.searchCourses);
router.get('/blogs', searchController.searchBlogs);
router.get('/suggestions', searchController.getSearchSuggestions);
router.get('/trending', searchController.getTrendingSearches);
router.get('/tags/popular', searchController.getPopularTags);

module.exports = router;
