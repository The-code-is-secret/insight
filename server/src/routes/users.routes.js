/**
 * User Routes
 * 
 * API endpoints for user management.
 */

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.get('/search', userController.searchUsers);
router.get('/leaderboard', userController.getLeaderboard);
router.get('/:id', userController.getUserById);
router.get('/:id/activity', userController.getUserActivity);
router.get('/:id/stats', userController.getUserStats);
router.get('/:id/followers', userController.getFollowers);
router.get('/:id/following', userController.getFollowing);

// Protected routes
router.use(authenticate);

router.get('/me', userController.getCurrentUser);
router.put('/me', userController.updateProfile);
router.post('/me/profile-picture', upload.single('image'), userController.updateProfilePicture);
router.put('/me/preferences', userController.updatePreferences);
router.put('/me/password', userController.changePassword);
router.post('/:id/follow', userController.toggleFollow);
router.post('/me/deactivate', userController.deactivateAccount);
router.delete('/me', userController.deleteAccount);

module.exports = router;
