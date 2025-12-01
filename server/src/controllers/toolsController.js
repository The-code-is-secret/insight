/**
 * Tools Controller
 * 
 * Handles academic tools including GPA calculator, attendance tracker,
 * CGPA calculator, and timetable management.
 */

const toolsService = require('../services/toolsService');
const { validationResult } = require('express-validator');

class ToolsController {
  /**
   * Calculate GPA
   * @route POST /api/tools/gpa-calculator
   * @access Private
   */
  async calculateGPA(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { subjects } = req.body;
      const result = await toolsService.calculateGPA(subjects);
      
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Calculate CGPA
   * @route POST /api/tools/cgpa-calculator
   * @access Private
   */
  async calculateCGPA(req, res, next) {
    try {
      const { semesters } = req.body;
      const result = await toolsService.calculateCGPA(semesters);
      
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Track attendance
   * @route POST /api/tools/attendance
   * @access Private
   */
  async trackAttendance(req, res, next) {
    try {
      const userId = req.user.id;
      const { subject_id, date, status } = req.body;

      const attendance = await toolsService.trackAttendance(userId, {
        subject_id, date, status
      });
      
      res.json({ success: true, message: 'Attendance recorded', data: attendance });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get attendance report
   * @route GET /api/tools/attendance/report
   * @access Private
   */
  async getAttendanceReport(req, res, next) {
    try {
      const userId = req.user.id;
      const { subject_id, semester } = req.query;

      const report = await toolsService.getAttendanceReport(userId, {
        subject_id, semester
      });
      
      res.json({ success: true, data: report });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create timetable
   * @route POST /api/tools/timetable
   * @access Private
   */
  async createTimetable(req, res, next) {
    try {
      const userId = req.user.id;
      const { schedule } = req.body;

      const timetable = await toolsService.createTimetable(userId, schedule);
      
      res.status(201).json({ success: true, message: 'Timetable created', data: timetable });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user timetable
   * @route GET /api/tools/timetable
   * @access Private
   */
  async getTimetable(req, res, next) {
    try {
      const userId = req.user.id;
      const { semester } = req.query;

      const timetable = await toolsService.getUserTimetable(userId, semester);
      
      res.json({ success: true, data: timetable });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update timetable
   * @route PUT /api/tools/timetable/:id
   * @access Private
   */
  async updateTimetable(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;

      const timetable = await toolsService.updateTimetable(id, userId, updates);
      
      res.json({ success: true, message: 'Timetable updated', data: timetable });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get grade analysis
   * @route GET /api/tools/grade-analysis
   * @access Private
   */
  async getGradeAnalysis(req, res, next) {
    try {
      const userId = req.user.id;
      const { semester } = req.query;

      const analysis = await toolsService.getGradeAnalysis(userId, semester);
      
      res.json({ success: true, data: analysis });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Predict required marks
   * @route POST /api/tools/marks-predictor
   * @access Private
   */
  async predictRequiredMarks(req, res, next) {
    try {
      const { current_marks, total_marks, target_percentage, remaining_exams } = req.body;

      const prediction = await toolsService.predictRequiredMarks({
        current_marks, total_marks, target_percentage, remaining_exams
      });
      
      res.json({ success: true, data: prediction });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ToolsController();
