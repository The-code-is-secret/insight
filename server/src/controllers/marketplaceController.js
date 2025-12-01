/**
 * Marketplace Controller
 * 
 * Handles campus marketplace operations for buying/selling items.
 */

const marketplaceService = require('../services/marketplaceService');
const { validationResult } = require('express-validator');

class MarketplaceController {
  /**
   * Create listing
   * @route POST /api/marketplace
   * @access Private
   */
  async createListing(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const userId = req.user.id;
      const listingData = req.body;
      const images = req.files;

      const listing = await marketplaceService.createListing(userId, listingData, images);

      res.status(201).json({
        success: true,
        message: 'Listing created successfully',
        data: listing
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all listings
   * @route GET /api/marketplace
   * @access Public
   */
  async getListings(req, res, next) {
    try {
      const { category, condition, min_price, max_price, search, sort = 'recent', page = 1, limit = 20 } = req.query;

      const listings = await marketplaceService.getListings({
        category, condition, min_price, max_price, search, sort,
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: listings });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get listing by ID
   * @route GET /api/marketplace/:id
   * @access Public
   */
  async getListingById(req, res, next) {
    try {
      const { id } = req.params;
      const listing = await marketplaceService.getListingById(id);
      res.json({ success: true, data: listing });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update listing
   * @route PUT /api/marketplace/:id
   * @access Private (Owner only)
   */
  async updateListing(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;

      const listing = await marketplaceService.updateListing(id, userId, updates);
      res.json({ success: true, message: 'Listing updated successfully', data: listing });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete listing
   * @route DELETE /api/marketplace/:id
   * @access Private (Owner or Admin)
   */
  async deleteListing(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await marketplaceService.deleteListing(id, userId, userRole);
      res.json({ success: true, message: 'Listing deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Mark as sold
   * @route POST /api/marketplace/:id/sold
   * @access Private (Owner only)
   */
  async markAsSold(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { buyer_id } = req.body;

      const listing = await marketplaceService.markAsSold(id, userId, buyer_id);
      res.json({ success: true, message: 'Listing marked as sold', data: listing });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Express interest
   * @route POST /api/marketplace/:id/interest
   * @access Private
   */
  async expressInterest(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      await marketplaceService.expressInterest(id, userId);
      res.json({ success: true, message: 'Interest recorded successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user listings
   * @route GET /api/marketplace/my-listings
   * @access Private
   */
  async getMyListings(req, res, next) {
    try {
      const userId = req.user.id;
      const { status, page = 1, limit = 20 } = req.query;

      const listings = await marketplaceService.getUserListings(userId, {
        status, page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: listings });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new MarketplaceController();
