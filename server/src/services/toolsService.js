/**
 * Tools Service
 * 
 * Business logic for utility tools (CGPA calculator, attendance tracker, timetable)
 */

const { AppError } = require('../utils/errorUtils');
const logger = require('../config/logger');

class ToolsService {
  /**
   * Calculate CGPA
   */
  async calculateCGPA(grades) {
    try {
      if (!grades || !Array.isArray(grades) || grades.length === 0) {
        throw new AppError('Grades array is required', 400);
      }

      const gradePoints = {
        'A+': 10, 'A': 9, 'B+': 8, 'B': 7,
        'C+': 6, 'C': 5, 'D': 4, 'F': 0
      };

      let totalCredits = 0;
      let totalPoints = 0;

      for (const course of grades) {
        const { grade, credits } = course;
        
        if (!grade || credits === undefined) {
          throw new AppError('Each course must have grade and credits', 400);
        }

        if (!(grade in gradePoints)) {
          throw new AppError(`Invalid grade: ${grade}`, 400);
        }

        const points = gradePoints[grade];
        totalCredits += credits;
        totalPoints += points * credits;
      }

      if (totalCredits === 0) {
        throw new AppError('Total credits cannot be zero', 400);
      }

      const cgpa = (totalPoints / totalCredits).toFixed(2);
      const percentage = ((cgpa / 10) * 100).toFixed(2);

      return {
        cgpa: parseFloat(cgpa),
        percentage: parseFloat(percentage),
        totalCredits,
        breakdown: grades.map(course => ({
          ...course,
          gradePoints: gradePoints[course.grade],
          earnedPoints: gradePoints[course.grade] * course.credits
        }))
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error calculating CGPA:', error);
      throw new AppError('Failed to calculate CGPA', 500);
    }
  }

  /**
   * Calculate semester GPA
   */
  async calculateSGPA(courses) {
    try {
      return await this.calculateCGPA(courses);
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error calculating SGPA:', error);
      throw new AppError('Failed to calculate SGPA', 500);
    }
  }

  /**
   * Track attendance
   */
  async trackAttendance(attendanceData) {
    try {
      const { subjects } = attendanceData;

      if (!subjects || !Array.isArray(subjects)) {
        throw new AppError('Subjects array is required', 400);
      }

      const results = subjects.map(subject => {
        const { name, totalClasses, attendedClasses, requiredPercentage = 75 } = subject;

        if (totalClasses === undefined || attendedClasses === undefined) {
          throw new AppError('Each subject must have totalClasses and attendedClasses', 400);
        }

        const currentPercentage = totalClasses > 0 
          ? (attendedClasses / totalClasses * 100).toFixed(2)
          : 0;

        // Calculate classes needed for required percentage
        const classesNeeded = Math.ceil(
          (requiredPercentage * totalClasses - 100 * attendedClasses) / (100 - requiredPercentage)
        );

        // Calculate classes that can be missed
        const canMiss = Math.floor(
          (100 * attendedClasses - requiredPercentage * totalClasses) / requiredPercentage
        );

        return {
          name,
          totalClasses,
          attendedClasses,
          currentPercentage: parseFloat(currentPercentage),
          requiredPercentage,
          status: currentPercentage >= requiredPercentage ? 'safe' : 'warning',
          classesNeeded: classesNeeded > 0 ? classesNeeded : 0,
          canMiss: canMiss > 0 ? canMiss : 0
        };
      });

      const overallAttendance = subjects.reduce((acc, subject) => {
        acc.totalClasses += subject.totalClasses;
        acc.attendedClasses += subject.attendedClasses;
        return acc;
      }, { totalClasses: 0, attendedClasses: 0 });

      const overallPercentage = overallAttendance.totalClasses > 0
        ? (overallAttendance.attendedClasses / overallAttendance.totalClasses * 100).toFixed(2)
        : 0;

      return {
        subjects: results,
        overall: {
          ...overallAttendance,
          percentage: parseFloat(overallPercentage)
        }
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error tracking attendance:', error);
      throw new AppError('Failed to track attendance', 500);
    }
  }

  /**
   * Generate timetable
   */
  async generateTimetable(timetableData) {
    try {
      const { schedule } = timetableData;

      if (!schedule || !Array.isArray(schedule)) {
        throw new AppError('Schedule array is required', 400);
      }

      // Validate and format schedule
      const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      const formattedSchedule = {};

      for (const entry of schedule) {
        const { day, subject, time, room, instructor } = entry;

        if (!day || !validDays.includes(day)) {
          throw new AppError(`Invalid day: ${day}`, 400);
        }

        if (!subject || !time) {
          throw new AppError('Each entry must have subject and time', 400);
        }

        if (!formattedSchedule[day]) {
          formattedSchedule[day] = [];
        }

        formattedSchedule[day].push({
          subject,
          time,
          room: room || 'TBA',
          instructor: instructor || 'TBA'
        });
      }

      // Sort entries by time for each day
      Object.keys(formattedSchedule).forEach(day => {
        formattedSchedule[day].sort((a, b) => {
          const timeA = a.time.split('-')[0];
          const timeB = b.time.split('-')[0];
          return timeA.localeCompare(timeB);
        });
      });

      return {
        timetable: formattedSchedule,
        summary: {
          totalDays: Object.keys(formattedSchedule).length,
          totalClasses: schedule.length,
          subjects: [...new Set(schedule.map(s => s.subject))]
        }
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error generating timetable:', error);
      throw new AppError('Failed to generate timetable', 500);
    }
  }

  /**
   * Get upcoming classes based on timetable
   */
  async getUpcomingClasses(timetable) {
    try {
      const now = new Date();
      const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' });
      const currentTime = now.toTimeString().slice(0, 5); // HH:MM

      const todaySchedule = timetable[currentDay] || [];
      const upcomingToday = todaySchedule.filter(entry => {
        const startTime = entry.time.split('-')[0];
        return startTime > currentTime;
      });

      return {
        day: currentDay,
        upcomingClasses: upcomingToday
      };
    } catch (error) {
      logger.error('Error getting upcoming classes:', error);
      throw new AppError('Failed to get upcoming classes', 500);
    }
  }

  /**
   * Calculate percentage required in remaining exams to achieve target
   */
  async calculateRequiredMarks(currentData) {
    try {
      const { currentMarks, totalMarks, targetPercentage, remainingMarks } = currentData;

      if (currentMarks === undefined || totalMarks === undefined || 
          targetPercentage === undefined || remainingMarks === undefined) {
        throw new AppError('All parameters are required', 400);
      }

      const marksNeeded = (targetPercentage / 100) * totalMarks - currentMarks;
      const percentageNeeded = remainingMarks > 0 
        ? (marksNeeded / remainingMarks * 100).toFixed(2)
        : 0;

      return {
        currentMarks,
        totalMarks,
        remainingMarks,
        targetPercentage,
        marksNeeded: Math.ceil(marksNeeded),
        percentageNeeded: parseFloat(percentageNeeded),
        achievable: percentageNeeded <= 100 && percentageNeeded >= 0,
        currentPercentage: ((currentMarks / totalMarks) * 100).toFixed(2)
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error calculating required marks:', error);
      throw new AppError('Failed to calculate required marks', 500);
    }
  }

  /**
   * Calculate date sheet analysis
   */
  async analyzeDateSheet(exams) {
    try {
      if (!exams || !Array.isArray(exams)) {
        throw new AppError('Exams array is required', 400);
      }

      const sortedExams = exams
        .map(exam => ({
          ...exam,
          date: new Date(exam.date)
        }))
        .sort((a, b) => a.date - b.date);

      const gaps = [];
      for (let i = 0; i < sortedExams.length - 1; i++) {
        const current = sortedExams[i];
        const next = sortedExams[i + 1];
        const daysDiff = Math.ceil((next.date - current.date) / (1000 * 60 * 60 * 24));
        
        gaps.push({
          from: current.subject,
          to: next.subject,
          days: daysDiff
        });
      }

      const today = new Date();
      const daysToFirst = sortedExams.length > 0 
        ? Math.ceil((sortedExams[0].date - today) / (1000 * 60 * 60 * 24))
        : 0;

      return {
        exams: sortedExams.map(exam => ({
          subject: exam.subject,
          date: exam.date.toISOString().split('T')[0],
          time: exam.time || 'TBA'
        })),
        totalExams: sortedExams.length,
        daysToFirstExam: daysToFirst > 0 ? daysToFirst : 0,
        gaps,
        averageGap: gaps.length > 0 
          ? (gaps.reduce((sum, gap) => sum + gap.days, 0) / gaps.length).toFixed(1)
          : 0
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Error analyzing date sheet:', error);
      throw new AppError('Failed to analyze date sheet', 500);
    }
  }
}

module.exports = new ToolsService();
