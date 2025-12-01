/**
 * Feed Routes
 * 
 * API endpoints for social feed.
 */

const express = require('express');
const router = express.Router();
const feedController = require('../controllers/feedController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.get('/', feedController.getFeed);
router.get('/posts/:id', feedController.getPostById);
router.get('/posts/:id/comments', feedController.getComments);

// Protected routes
router.use(authenticate);

router.post('/posts', upload.array('images', 4), feedController.createPost);
router.put('/posts/:id', feedController.updatePost);
router.delete('/posts/:id', feedController.deletePost);
router.post('/posts/:id/like', feedController.toggleLike);
router.post('/posts/:id/vote', feedController.voteOnPoll);
router.post('/posts/:id/comments', feedController.addComment);
router.delete('/comments/:id', feedController.deleteComment);
router.post('/posts/:id/report', feedController.reportPost);

module.exports = router;
