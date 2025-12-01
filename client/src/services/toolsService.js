/**
 * Tools Service
 */

import api from './api';

const toolsService = {
  // GPA Calculator
  calculateGPA: async (grades) => {
    const response = await api.post('/api/tools/gpa/calculate', { grades });
    return response.data;
  },

  calculateCGPA: async (semesters) => {
    const response = await api.post('/api/tools/gpa/cgpa', { semesters });
    return response.data;
  },

  // Attendance Tracker
  trackAttendance: async (data) => {
    const response = await api.post('/api/tools/attendance/track', data);
    return response.data;
  },

  getAttendanceReport: async (subjectId) => {
    const response = await api.get(`/api/tools/attendance/report/${subjectId}`);
    return response.data;
  },

  // Timetable
  createTimetable: async (data) => {
    const response = await api.post('/api/tools/timetable', data);
    return response.data;
  },

  getTimetable: async () => {
    const response = await api.get('/api/tools/timetable');
    return response.data;
  },

  updateTimetable: async (id, data) => {
    const response = await api.put(`/api/tools/timetable/${id}`, data);
    return response.data;
  },

  // Grade Analysis
  getGradeAnalysis: async (semester) => {
    const response = await api.get('/api/tools/grades/analysis', {
      params: { semester }
    });
    return response.data;
  },

  predictRequiredMarks: async (data) => {
    const response = await api.post('/api/tools/grades/predict', data);
    return response.data;
  }
};

export default toolsService;
