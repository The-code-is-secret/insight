/**
 * Utilities Service
 * 
 * Business logic for utilities (Events, Lost & Found, Opportunities)
 */

const { Event, LostFound, Opportunity, User } = require('../models/postgres');
const storageService = require('./storageService');
const notificationService = require('./notificationService');
const { AppError } = require('../utils/errorUtils');
const logger = require('../config/logger');
const { Op } = require('sequelize');

class UtilitiesService {
  /**
   * EVENTS
   */

  /**
   * Create an event
   */
  async createEvent(userId, eventData, image) {
    try {
      // Upload image if provided
      let imageUrl = null;
      if (image) {
        imageUrl = await storageService.uploadFile(image, 'events');
      }

      const event = await Event.create({
        ...eventData,
        image_url: imageUrl,
        organizer_id: userId
      });

      await event.reload({
        include: [
          { model: User, as: 'creator', attributes: ['id', 'full_name'] }
        ]
      });

      logger.info(`Event created by user ${userId}`);

      return event;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error creating event:', error);
      throw new AppError('Failed to create event', 500);
    }
  }

  /**
   * Get events with filters
   */
  async getEvents(filters = {}) {
    try {
      const {
        category,
        search,
        upcoming = true,
        page = 1,
        limit = 20
      } = filters;

      const where = {};

      if (category) where.category = category;
      if (upcoming) {
        where.event_date = { [Op.gte]: new Date() };
      }
      if (search) {
        where[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
          { location: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const offset = (page - 1) * limit;
      const { count, rows } = await Event.findAndCountAll({
        where,
        limit,
        offset,
        order: [['event_date', 'ASC']],
        include: [
          { model: User, as: 'creator', attributes: ['id', 'full_name'] }
        ]
      });

      return {
        events: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting events:', error);
      throw new AppError('Failed to fetch events', 500);
    }
  }

  /**
   * Get event by ID
   */
  async getEventById(eventId) {
    try {
      const event = await Event.findByPk(eventId, {
        include: [
          { model: User, as: 'creator', attributes: ['id', 'full_name', 'email'] }
        ]
      });

      if (!event) {
        throw new AppError('Event not found', 404);
      }

      return event;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error getting event:', error);
      throw new AppError('Failed to fetch event', 500);
    }
  }

  /**
   * Update event
   */
  async updateEvent(eventId, userId, updateData, newImage) {
    try {
      const event = await Event.findByPk(eventId);

      if (!event) {
        throw new AppError('Event not found', 404);
      }

      if (event.organizer_id !== userId) {
        throw new AppError('You can only update your own events', 403);
      }

      // Upload new image if provided
      if (newImage) {
        if (event.image_url) {
          await storageService.deleteFile(event.image_url);
        }
        updateData.image_url = await storageService.uploadFile(newImage, 'events');
      }

      await event.update(updateData);

      await event.reload({
        include: [
          { model: User, as: 'creator', attributes: ['id', 'full_name'] }
        ]
      });

      logger.info(`Event ${eventId} updated by user ${userId}`);

      return event;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error updating event:', error);
      throw new AppError('Failed to update event', 500);
    }
  }

  /**
   * Delete event
   */
  async deleteEvent(eventId, userId) {
    try {
      const event = await Event.findByPk(eventId);

      if (!event) {
        throw new AppError('Event not found', 404);
      }

      if (event.organizer_id !== userId) {
        throw new AppError('You can only delete your own events', 403);
      }

      if (event.image_url) {
        await storageService.deleteFile(event.image_url);
      }

      await event.destroy();

      logger.info(`Event ${eventId} deleted by user ${userId}`);

      return { message: 'Event deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error deleting event:', error);
      throw new AppError('Failed to delete event', 500);
    }
  }

  /**
   * LOST & FOUND
   */

  /**
   * Create lost/found item
   */
  async createLostFoundItem(userId, itemData, images) {
    try {
      // Upload images
      const imageUrls = [];
      if (images && images.length > 0) {
        for (const image of images) {
          const url = await storageService.uploadFile(image, 'lostfound');
          imageUrls.push(url);
        }
      }

      const item = await LostFound.create({
        ...itemData,
        images: imageUrls,
        reporter_id: userId,
        status: 'active'
      });

      await item.reload({
        include: [
          { model: User, as: 'poster', attributes: ['id', 'full_name'] }
        ]
      });

      logger.info(`Lost/Found item created by user ${userId}`);

      return item;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error creating lost/found item:', error);
      throw new AppError('Failed to create lost/found item', 500);
    }
  }

  /**
   * Get lost/found items
   */
  async getLostFoundItems(filters = {}) {
    try {
      const {
        type, // 'lost' or 'found'
        category,
        search,
        status = 'active',
        page = 1,
        limit = 20
      } = filters;

      const where = { status };

      if (type) where.type = type;
      if (category) where.category = category;
      if (search) {
        where[Op.or] = [
          { item_name: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
          { location: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const offset = (page - 1) * limit;
      const { count, rows } = await LostFound.findAndCountAll({
        where,
        limit,
        offset,
        order: [['created_at', 'DESC']],
        include: [
          { model: User, as: 'poster', attributes: ['id', 'full_name'] }
        ]
      });

      return {
        items: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting lost/found items:', error);
      throw new AppError('Failed to fetch lost/found items', 500);
    }
  }

  /**
   * Get lost/found item by ID
   */
  async getLostFoundItemById(itemId) {
    try {
      const item = await LostFound.findByPk(itemId, {
        include: [
          { model: User, as: 'poster', attributes: ['id', 'full_name', 'email'] }
        ]
      });

      if (!item) {
        throw new AppError('Item not found', 404);
      }

      return item;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error getting lost/found item:', error);
      throw new AppError('Failed to fetch item', 500);
    }
  }

  /**
   * Mark item as resolved
   */
  async markItemResolved(itemId, userId) {
    try {
      const item = await LostFound.findByPk(itemId);

      if (!item) {
        throw new AppError('Item not found', 404);
      }

      if (item.reporter_id !== userId) {
        throw new AppError('You can only update your own items', 403);
      }

      await item.update({ status: 'resolved' });

      logger.info(`Lost/Found item ${itemId} marked as resolved by user ${userId}`);

      return { message: 'Item marked as resolved' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error marking item as resolved:', error);
      throw new AppError('Failed to update item', 500);
    }
  }

  /**
   * Delete lost/found item
   */
  async deleteLostFoundItem(itemId, userId) {
    try {
      const item = await LostFound.findByPk(itemId);

      if (!item) {
        throw new AppError('Item not found', 404);
      }

      if (item.reporter_id !== userId) {
        throw new AppError('You can only delete your own items', 403);
      }

      // Delete images
      if (item.images && item.images.length > 0) {
        for (const imageUrl of item.images) {
          await storageService.deleteFile(imageUrl);
        }
      }

      await item.destroy();

      logger.info(`Lost/Found item ${itemId} deleted by user ${userId}`);

      return { message: 'Item deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error deleting lost/found item:', error);
      throw new AppError('Failed to delete item', 500);
    }
  }

  /**
   * OPPORTUNITIES
   */

  /**
   * Create opportunity
   */
  async createOpportunity(userId, opportunityData) {
    try {
      const opportunity = await Opportunity.create({
        ...opportunityData,
        posted_by: userId,
        status: 'active'
      });

      await opportunity.reload({
        include: [
          { model: User, as: 'poster', attributes: ['id', 'full_name'] }
        ]
      });

      logger.info(`Opportunity created by user ${userId}`);

      return opportunity;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error creating opportunity:', error);
      throw new AppError('Failed to create opportunity', 500);
    }
  }

  /**
   * Get opportunities
   */
  async getOpportunities(filters = {}) {
    try {
      const {
        type, // 'internship', 'job', 'scholarship', 'competition'
        category,
        search,
        status = 'active',
        page = 1,
        limit = 20
      } = filters;

      const where = { status };

      if (type) where.type = type;
      if (category) where.category = category;
      if (search) {
        where[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
          { company: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const offset = (page - 1) * limit;
      const { count, rows } = await Opportunity.findAndCountAll({
        where,
        limit,
        offset,
        order: [['created_at', 'DESC']],
        include: [
          { model: User, as: 'poster', attributes: ['id', 'full_name'] }
        ]
      });

      return {
        opportunities: rows,
        pagination: {
          total: count,
          page,
          pages: Math.ceil(count / limit),
          limit
        }
      };
    } catch (error) {
      logger.error('Error getting opportunities:', error);
      throw new AppError('Failed to fetch opportunities', 500);
    }
  }

  /**
   * Get opportunity by ID
   */
  async getOpportunityById(opportunityId) {
    try {
      const opportunity = await Opportunity.findByPk(opportunityId, {
        include: [
          { model: User, as: 'poster', attributes: ['id', 'full_name', 'email'] }
        ]
      });

      if (!opportunity) {
        throw new AppError('Opportunity not found', 404);
      }

      // Increment view count
      await opportunity.increment('views');

      return opportunity;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error getting opportunity:', error);
      throw new AppError('Failed to fetch opportunity', 500);
    }
  }

  /**
   * Update opportunity
   */
  async updateOpportunity(opportunityId, userId, updateData) {
    try {
      const opportunity = await Opportunity.findByPk(opportunityId);

      if (!opportunity) {
        throw new AppError('Opportunity not found', 404);
      }

      if (opportunity.posted_by !== userId) {
        throw new AppError('You can only update your own opportunities', 403);
      }

      await opportunity.update(updateData);

      await opportunity.reload({
        include: [
          { model: User, as: 'poster', attributes: ['id', 'full_name'] }
        ]
      });

      logger.info(`Opportunity ${opportunityId} updated by user ${userId}`);

      return opportunity;
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error updating opportunity:', error);
      throw new AppError('Failed to update opportunity', 500);
    }
  }

  /**
   * Delete opportunity
   */
  async deleteOpportunity(opportunityId, userId) {
    try {
      const opportunity = await Opportunity.findByPk(opportunityId);

      if (!opportunity) {
        throw new AppError('Opportunity not found', 404);
      }

      if (opportunity.posted_by !== userId) {
        throw new AppError('You can only delete your own opportunities', 403);
      }

      await opportunity.destroy();

      logger.info(`Opportunity ${opportunityId} deleted by user ${userId}`);

      return { message: 'Opportunity deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error deleting opportunity:', error);
      throw new AppError('Failed to delete opportunity', 500);
    }
  }

  /**
   * Mark opportunity as expired
   */
  async markOpportunityExpired(opportunityId, userId) {
    try {
      const opportunity = await Opportunity.findByPk(opportunityId);

      if (!opportunity) {
        throw new AppError('Opportunity not found', 404);
      }

      if (opportunity.posted_by !== userId) {
        throw new AppError('You can only update your own opportunities', 403);
      }

      await opportunity.update({ status: 'expired' });

      logger.info(`Opportunity ${opportunityId} marked as expired by user ${userId}`);

      return { message: 'Opportunity marked as expired' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error marking opportunity as expired:', error);
      throw new AppError('Failed to update opportunity', 500);
    }
  }
}

module.exports = new UtilitiesService();
