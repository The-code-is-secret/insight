/**
 * Utilities Controller
 * 
 * Handles utility features including events, lost & found, and opportunities.
 */

const utilitiesService = require('../services/utilitiesService');
const { validationResult } = require('express-validator');

class UtilitiesController {
  // ============ EVENTS ============
  /**
   * Create event
   * @route POST /api/utilities/events
   * @access Private
   */
  async createEvent(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const userId = req.user.id;
      const eventData = req.body;

      const event = await utilitiesService.createEvent(userId, eventData);
      res.status(201).json({ success: true, message: 'Event created successfully', data: event });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all events
   * @route GET /api/utilities/events
   * @access Public
   */
  async getEvents(req, res, next) {
    try {
      const { event_type, upcoming_only, featured_only, search, page = 1, limit = 20 } = req.query;

      const events = await utilitiesService.getEvents({
        event_type, 
        upcoming_only: upcoming_only === 'true',
        featured_only: featured_only === 'true',
        search, page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: events });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get event by ID
   * @route GET /api/utilities/events/:id
   * @access Public
   */
  async getEventById(req, res, next) {
    try {
      const { id } = req.params;
      const event = await utilitiesService.getEventById(id);
      res.json({ success: true, data: event });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update event
   * @route PUT /api/utilities/events/:id
   * @access Private (Organizer only)
   */
  async updateEvent(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;

      const event = await utilitiesService.updateEvent(id, userId, updates);
      res.json({ success: true, message: 'Event updated successfully', data: event });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete event
   * @route DELETE /api/utilities/events/:id
   * @access Private (Organizer or Admin)
   */
  async deleteEvent(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await utilitiesService.deleteEvent(id, userId, userRole);
      res.json({ success: true, message: 'Event deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * RSVP to event
   * @route POST /api/utilities/events/:id/rsvp
   * @access Private
   */
  async rsvpEvent(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { status } = req.body; // 'interested' or 'going'

      const result = await utilitiesService.rsvpEvent(id, userId, status);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // ============ LOST & FOUND ============
  /**
   * Report lost/found item
   * @route POST /api/utilities/lost-found
   * @access Private
   */
  async reportItem(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const userId = req.user.id;
      const itemData = req.body;
      const images = req.files;

      const item = await utilitiesService.reportItem(userId, itemData, images);
      res.status(201).json({ success: true, message: 'Item reported successfully', data: item });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get lost/found items
   * @route GET /api/utilities/lost-found
   * @access Public
   */
  async getLostFoundItems(req, res, next) {
    try {
      const { item_type, category, status, search, page = 1, limit = 20 } = req.query;

      const items = await utilitiesService.getLostFoundItems({
        item_type, category, status, search,
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: items });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get item by ID
   * @route GET /api/utilities/lost-found/:id
   * @access Public
   */
  async getLostFoundItemById(req, res, next) {
    try {
      const { id } = req.params;
      const item = await utilitiesService.getLostFoundItemById(id);
      res.json({ success: true, data: item });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Mark as claimed
   * @route POST /api/utilities/lost-found/:id/claim
   * @access Private
   */
  async claimItem(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const item = await utilitiesService.claimItem(id, userId);
      res.json({ success: true, message: 'Item claimed successfully', data: item });
    } catch (error) {
      next(error);
    }
  }

  // ============ OPPORTUNITIES ============
  /**
   * Post opportunity
   * @route POST /api/utilities/opportunities
   * @access Private
   */
  async postOpportunity(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const userId = req.user.id;
      const opportunityData = req.body;

      const opportunity = await utilitiesService.postOpportunity(userId, opportunityData);
      res.status(201).json({ success: true, message: 'Opportunity posted successfully', data: opportunity });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get opportunities
   * @route GET /api/utilities/opportunities
   * @access Public
   */
  async getOpportunities(req, res, next) {
    try {
      const { opportunity_type, work_mode, location, skills, verified_only, page = 1, limit = 20 } = req.query;

      const opportunities = await utilitiesService.getOpportunities({
        opportunity_type, work_mode, location, skills,
        verified_only: verified_only === 'true',
        page: parseInt(page), limit: parseInt(limit)
      });

      res.json({ success: true, data: opportunities });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get opportunity by ID
   * @route GET /api/utilities/opportunities/:id
   * @access Public
   */
  async getOpportunityById(req, res, next) {
    try {
      const { id } = req.params;
      const opportunity = await utilitiesService.getOpportunityById(id);
      res.json({ success: true, data: opportunity });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update opportunity
   * @route PUT /api/utilities/opportunities/:id
   * @access Private (Poster only)
   */
  async updateOpportunity(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;

      const opportunity = await utilitiesService.updateOpportunity(id, userId, updates);
      res.json({ success: true, message: 'Opportunity updated successfully', data: opportunity });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete opportunity
   * @route DELETE /api/utilities/opportunities/:id
   * @access Private (Poster or Admin)
   */
  async deleteOpportunity(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      await utilitiesService.deleteOpportunity(id, userId, userRole);
      res.json({ success: true, message: 'Opportunity deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Save opportunity
   * @route POST /api/utilities/opportunities/:id/save
   * @access Private
   */
  async saveOpportunity(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      await utilitiesService.saveOpportunity(id, userId);
      res.json({ success: true, message: 'Opportunity saved successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UtilitiesController();
