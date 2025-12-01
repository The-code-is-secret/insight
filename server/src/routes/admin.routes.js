/**
 * Admin Routes
 * 
 * API endpoints for administrative operations.
 */

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

// All admin routes require authentication and admin/moderator role
router.use(authenticate);
router.use(authorize(['admin', 'moderator']));

// Dashboard
router.get('/dashboard', adminController.getDashboardStats);
router.get('/analytics', adminController.getAnalytics);
router.get('/system-health', adminController.getSystemHealth);

// User management
router.get('/users', adminController.getAllUsers);
router.put('/users/:id/role', authorize(['admin']), adminController.updateUserRole);
router.post('/users/:id/ban', adminController.toggleUserBan);

// Content moderation
router.get('/pending-approvals', adminController.getPendingApprovals);
router.post('/bulk-approve', adminController.bulkApprove);
router.get('/reports', adminController.getReportedContent);
router.post('/reports/:id/action', adminController.handleReport);

// System management
router.get('/activity-logs', authorize(['admin']), adminController.getActivityLogs);
router.post('/announcements', adminController.createAnnouncement);
router.put('/settings', authorize(['admin']), adminController.updateSettings);
router.get('/export', authorize(['admin']), adminController.exportData);
router.post('/clear-cache', authorize(['admin']), adminController.clearCache);

module.exports = router;
