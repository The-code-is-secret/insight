/**
 * Marketplace Service
 * 
 * Business logic for campus marketplace operations
 */

const { MarketplaceListing } = require('../models/postgres');
const { sequelize } = require('../config/database');
const storageService = require('./storageService');
const notificationService = require('./notificationService');
const { AppError } = require('../utils/errorUtils');
const logger = require('../config/logger');
const { Op } = require('sequelize');

class MarketplaceService {
  /**
   * Create a new marketplace listing
   */
  async createListing(userId, listingData, images) {
    try {
      const { title, description, price, category, condition, location, contact_method } = listingData;

      // Upload images if provided
      let imageUrls = [];
      if (images && images.length > 0) {
        imageUrls = await Promise.all(
          images.map(img => storageService.uploadFile(img, 'marketplace'))
        );
      }

      // Create listing
      const listing = await MarketplaceListing.create({
        seller_id: userId,
        title,
        description,
        price: parseFloat(price),
        category,
        condition,
        location,
        contact_method,
        images: imageUrls,
        status: 'active'
      });

      logger.info(`Marketplace listing created: ${listing.id} by user ${userId}`);

      return listing;
    } catch (error) {
      logger.error('Error creating marketplace listing:', error);
      throw new AppError('Failed to create listing', 500);
    }
  }

  /**
   * Get listings with filters and pagination
   */
  async getListings(filters) {
    try {
      const { category, condition, min_price, max_price, search, sort, page, limit } = filters;
      
      const where = { status: 'active' };

      // Apply filters
      if (category) where.category = category;
      if (condition) where.condition = condition;
      if (min_price || max_price) {
        where.price = {};
        if (min_price) where.price[Op.gte] = parseFloat(min_price);
        if (max_price) where.price[Op.lte] = parseFloat(max_price);
      }
      if (search) {
        where[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } }
        ];
      }

      // Determine sort order
      let order = [['created_at', 'DESC']];
      if (sort === 'price_low') order = [['price', 'ASC']];
      if (sort === 'price_high') order = [['price', 'DESC']];
      if (sort === 'popular') order = [['view_count', 'DESC']];

      // Execute query with pagination
      const offset = (page - 1) * limit;
      const { count, rows } = await MarketplaceListing.findAndCountAll({
        where,
        order,
        limit,
        offset,
        include: [
          {
            model: require('../models/postgres').User,
            as: 'seller',
            attributes: ['id', 'full_name', 'profile_picture_url', 'reputation_score']
          }
        ]
      });

      return {
        listings: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting marketplace listings:', error);
      throw new AppError('Failed to fetch listings', 500);
    }
  }

  /**
   * Get single listing by ID
   */
  async getListingById(listingId, userId = null) {
    try {
      const listing = await MarketplaceListing.findByPk(listingId, {
        include: [
          {
            model: require('../models/postgres').User,
            as: 'seller',
            attributes: ['id', 'full_name', 'profile_picture_url', 'reputation_score', 'email', 'phone']
          }
        ]
      });

      if (!listing) {
        throw new AppError('Listing not found', 404);
      }

      // Increment view count (but not for seller)
      if (userId && userId !== listing.seller_id) {
        await listing.increment('view_count');
      }

      return listing;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error getting listing:', error);
      throw new AppError('Failed to fetch listing', 500);
    }
  }

  /**
   * Update listing
   */
  async updateListing(listingId, userId, updateData, newImages = []) {
    try {
      const listing = await MarketplaceListing.findByPk(listingId);

      if (!listing) {
        throw new AppError('Listing not found', 404);
      }

      if (listing.seller_id !== userId) {
        throw new AppError('You can only update your own listings', 403);
      }

      // Upload new images if provided
      if (newImages && newImages.length > 0) {
        const newImageUrls = await Promise.all(
          newImages.map(img => storageService.uploadFile(img, 'marketplace'))
        );
        updateData.images = [...(listing.images || []), ...newImageUrls];
      }

      await listing.update(updateData);

      logger.info(`Marketplace listing updated: ${listingId} by user ${userId}`);

      return listing;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error updating listing:', error);
      throw new AppError('Failed to update listing', 500);
    }
  }

  /**
   * Delete listing (mark as sold/deleted)
   */
  async deleteListing(listingId, userId) {
    try {
      const listing = await MarketplaceListing.findByPk(listingId);

      if (!listing) {
        throw new AppError('Listing not found', 404);
      }

      if (listing.seller_id !== userId) {
        throw new AppError('You can only delete your own listings', 403);
      }

      await listing.update({ status: 'deleted' });

      logger.info(`Marketplace listing deleted: ${listingId} by user ${userId}`);

      return { message: 'Listing deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error deleting listing:', error);
      throw new AppError('Failed to delete listing', 500);
    }
  }

  /**
   * Mark listing as sold
   */
  async markAsSold(listingId, userId, buyerId) {
    try {
      const listing = await MarketplaceListing.findByPk(listingId);

      if (!listing) {
        throw new AppError('Listing not found', 404);
      }

      if (listing.seller_id !== userId) {
        throw new AppError('You can only mark your own listings as sold', 403);
      }

      await listing.update({ 
        status: 'sold',
        sold_to: buyerId,
        sold_at: new Date()
      });

      // Notify buyer
      if (buyerId) {
        await notificationService.createNotification({
          userId: buyerId,
          type: 'marketplace_sold',
          title: 'Item Purchased',
          message: `Your purchase of "${listing.title}" has been confirmed.`,
          data: { listingId }
        });
      }

      logger.info(`Marketplace listing marked as sold: ${listingId}`);

      return listing;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error marking listing as sold:', error);
      throw new AppError('Failed to mark listing as sold', 500);
    }
  }

  /**
   * Get user's listings
   */
  async getUserListings(userId, status = null, page = 1, limit = 20) {
    try {
      const where = { seller_id: userId };
      if (status) where.status = status;

      const offset = (page - 1) * limit;
      const { count, rows } = await MarketplaceListing.findAndCountAll({
        where,
        order: [['created_at', 'DESC']],
        limit,
        offset
      });

      return {
        listings: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting user listings:', error);
      throw new AppError('Failed to fetch user listings', 500);
    }
  }

  /**
   * Express interest in a listing
   */
  async expressInterest(listingId, userId, message) {
    try {
      const listing = await MarketplaceListing.findByPk(listingId);

      if (!listing) {
        throw new AppError('Listing not found', 404);
      }

      if (listing.seller_id === userId) {
        throw new AppError('You cannot express interest in your own listing', 400);
      }

      if (listing.status !== 'active') {
        throw new AppError('This listing is no longer available', 400);
      }

      // Create notification for seller
      await notificationService.createNotification({
        userId: listing.seller_id,
        type: 'marketplace_interest',
        title: 'New Interest in Your Listing',
        message: `Someone is interested in "${listing.title}"`,
        data: { listingId, interestedUserId: userId, message }
      });

      // Increment interested count
      await listing.increment('interested_count');

      logger.info(`Interest expressed in listing ${listingId} by user ${userId}`);

      return { message: 'Interest registered successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error expressing interest:', error);
      throw new AppError('Failed to express interest', 500);
    }
  }

  /**
   * Get marketplace statistics
   */
  async getMarketplaceStats() {
    try {
      const [totalListings, activeListings, soldListings, categories] = await Promise.all([
        MarketplaceListing.count(),
        MarketplaceListing.count({ where: { status: 'active' } }),
        MarketplaceListing.count({ where: { status: 'sold' } }),
        sequelize.query(
          'SELECT category, COUNT(*) as count FROM marketplace_listings WHERE status = ? GROUP BY category ORDER BY count DESC',
          { replacements: ['active'], type: sequelize.QueryTypes.SELECT }
        )
      ]);

      return {
        totalListings,
        activeListings,
        soldListings,
        topCategories: categories
      };
    } catch (error) {
      logger.error('Error getting marketplace stats:', error);
      throw new AppError('Failed to fetch marketplace statistics', 500);
    }
  }
}

module.exports = new MarketplaceService();
