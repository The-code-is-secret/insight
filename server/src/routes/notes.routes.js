/**
 * Notes Routes
 * 
 * API endpoints for academic notes.
 */

const express = require('express');
const router = express.Router();
const notesController = require('../controllers/notesController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { validateNoteUpload } = require('../validators/notesValidator');

// Public routes
router.get('/', notesController.getNotes);
router.get('/popular', notesController.getPopularNotes);
router.get('/stats', notesController.getNoteStats);
router.get('/:id', notesController.getNoteById);
router.get('/:id/download', notesController.downloadNote);

// Protected routes
router.use(authenticate);

router.post('/', upload.single('file'), validateNoteUpload, notesController.uploadNote);
router.get('/my-uploads', notesController.getMyUploads);
router.put('/:id', notesController.updateNote);
router.delete('/:id', notesController.deleteNote);
router.post('/:id/vote', notesController.voteNote);
router.post('/:id/report', notesController.reportNote);

// Admin/Moderator routes
router.get('/pending', authorize(['admin', 'moderator']), notesController.getPendingNotes);
router.post('/:id/approve', authorize(['admin', 'moderator']), notesController.approveNote);
router.post('/:id/reject', authorize(['admin', 'moderator']), notesController.rejectNote);

module.exports = router;
