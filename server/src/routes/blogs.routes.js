/**
 * Blog Routes
 * 
 * API endpoints for blogs.
 */

const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const { authenticate } = require('../middleware/auth');
const { validateBlog } = require('../validators/blogValidator');

// Public routes
router.get('/', blogController.getBlogs);
router.get('/trending', blogController.getTrendingBlogs);
router.get('/:slug', blogController.getBlogBySlug);
router.get('/:id/comments', blogController.getComments);
router.get('/author/:userId', blogController.getUserBlogs);

// Protected routes
router.use(authenticate);

router.post('/', validateBlog, blogController.createBlog);
router.put('/:id', blogController.updateBlog);
router.delete('/:id', blogController.deleteBlog);
router.post('/:id/publish', blogController.togglePublish);
router.post('/:id/like', blogController.likeBlog);
router.post('/:id/comments', blogController.addComment);

module.exports = router;
