/**
 * Main Routes Index
 * 
 * Aggregates all API routes.
 */

const express = require('express');
const authRoutes = require('./auth.routes');
const usersRoutes = require('./users.routes');
const notesRoutes = require('./notes.routes');
const marketplaceRoutes = require('./marketplace.routes');
const feedRoutes = require('./feed.routes');
const blogsRoutes = require('./blogs.routes');
const reviewsRoutes = require('./reviews.routes');
const searchRoutes = require('./search.routes');
const notificationsRoutes = require('./notifications.routes');
const adminRoutes = require('./admin.routes');

const router = express.Router();

/**
 * API Routes
 */
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/notes', notesRoutes);
router.use('/marketplace', marketplaceRoutes);
router.use('/feed', feedRoutes);
router.use('/blogs', blogsRoutes);
router.use('/reviews', reviewsRoutes);
router.use('/search', searchRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/admin', adminRoutes);

/**
 * API Root Endpoint
 */
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'IIITM Insight API v1',
    endpoints: {
      auth: '/api/v1/auth',
      users: '/api/v1/users',
      notes: '/api/v1/notes',
      marketplace: '/api/v1/marketplace',
      feed: '/api/v1/feed',
      blogs: '/api/v1/blogs',
      reviews: '/api/v1/reviews',
      collaboration: '/api/v1/collaboration',
      tools: '/api/v1/tools',
      utilities: '/api/v1/utilities',
      search: '/api/v1/search',
      notifications: '/api/v1/notifications',
      admin: '/api/v1/admin'
    },
    documentation: 'https://docs.iiitm-insight.com'
  });
});

module.exports = router;
