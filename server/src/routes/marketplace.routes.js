/**
 * Marketplace Routes
 * 
 * API endpoints for campus marketplace.
 */

const express = require('express');
const router = express.Router();
const marketplaceController = require('../controllers/marketplaceController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { validateListing } = require('../validators/marketplaceValidator');

// Public routes
router.get('/', marketplaceController.getListings);
router.get('/:id', marketplaceController.getListingById);

// Protected routes
router.use(authenticate);

router.post('/', upload.array('images', 5), validateListing, marketplaceController.createListing);
router.get('/my-listings', marketplaceController.getMyListings);
router.put('/:id', marketplaceController.updateListing);
router.delete('/:id', marketplaceController.deleteListing);
router.post('/:id/sold', marketplaceController.markAsSold);
router.post('/:id/interest', marketplaceController.expressInterest);

module.exports = router;
