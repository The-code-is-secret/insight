/**
 * Date Helper Utilities
 */

import { format, formatDistanceToNow, parseISO, isValid, differenceInDays, differenceInHours, addDays, startOfDay, endOfDay, isToday, isYesterday, isFuture, isPast } from 'date-fns';

// Format date to specified format
export const formatDate = (date, formatStr = 'dd/MM/yyyy') => {
  if (!date) return '';
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(parsedDate)) return '';
  return format(parsedDate, formatStr);
};

// Format date time
export const formatDateTime = (date) => {
  return formatDate(date, 'dd/MM/yyyy h:mm a');
};

// Format time only
export const formatTime = (date) => {
  return formatDate(date, 'h:mm a');
};

// Relative time (e.g., "2 hours ago")
export const formatRelativeTime = (date) => {
  if (!date) return '';
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(parsedDate)) return '';
  return formatDistanceToNow(parsedDate, { addSuffix: true });
};

// Smart date format (relative for recent, absolute for older)
export const formatSmartDate = (date) => {
  if (!date) return '';
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(parsedDate)) return '';
  
  const daysDiff = differenceInDays(new Date(), parsedDate);
  
  if (daysDiff === 0) {
    return formatRelativeTime(parsedDate);
  } else if (daysDiff < 7) {
    return formatRelativeTime(parsedDate);
  } else {
    return formatDate(parsedDate);
  }
};

// Get day label (Today, Yesterday, or date)
export const getDayLabel = (date) => {
  if (!date) return '';
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(parsedDate)) return '';
  
  if (isToday(parsedDate)) return 'Today';
  if (isYesterday(parsedDate)) return 'Yesterday';
  return formatDate(parsedDate, 'dd MMM yyyy');
};

// Check if date is in past
export const isDatePast = (date) => {
  if (!date) return false;
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return isPast(parsedDate);
};

// Check if date is in future
export const isDateFuture = (date) => {
  if (!date) return false;
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return isFuture(parsedDate);
};

// Get days until date
export const getDaysUntil = (date) => {
  if (!date) return 0;
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return differenceInDays(parsedDate, new Date());
};

// Get hours until date
export const getHoursUntil = (date) => {
  if (!date) return 0;
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return differenceInHours(parsedDate, new Date());
};

// Add days to date
export const addDaysToDate = (date, days) => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return addDays(parsedDate, days);
};

// Get start of day
export const getStartOfDay = (date = new Date()) => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return startOfDay(parsedDate);
};

// Get end of day
export const getEndOfDay = (date = new Date()) => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  return endOfDay(parsedDate);
};

// Parse date string
export const parseDateString = (dateString) => {
  if (!dateString) return null;
  const parsed = parseISO(dateString);
  return isValid(parsed) ? parsed : null;
};

// Get academic year
export const getAcademicYear = (date = new Date()) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  
  // Academic year starts in July (month 6)
  if (month >= 6) {
    return `${year}-${year + 1}`;
  } else {
    return `${year - 1}-${year}`;
  }
};

// Get current semester (assuming Jul-Dec is odd, Jan-Jun is even)
export const getCurrentSemester = (date = new Date()) => {
  const month = date.getMonth();
  return month >= 6 ? 'odd' : 'even';
};

// Format date range
export const formatDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return '';
  
  const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
  const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
  
  if (!isValid(start) || !isValid(end)) return '';
  
  const isSameDay = format(start, 'yyyy-MM-dd') === format(end, 'yyyy-MM-dd');
  
  if (isSameDay) {
    return `${formatDate(start)} ${formatTime(start)} - ${formatTime(end)}`;
  } else {
    return `${formatDate(start)} - ${formatDate(end)}`;
  }
};

// Get month name
export const getMonthName = (monthNumber) => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[monthNumber] || '';
};

// Get day name
export const getDayName = (date) => {
  if (!date) return '';
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  if (!isValid(parsedDate)) return '';
  return format(parsedDate, 'EEEE');
};

// Is weekend
export const isWeekend = (date = new Date()) => {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;
  const day = parsedDate.getDay();
  return day === 0 || day === 6; // Sunday or Saturday
};

export default {
  formatDate,
  formatDateTime,
  formatTime,
  formatRelativeTime,
  formatSmartDate,
  getDayLabel,
  isDatePast,
  isDateFuture,
  getDaysUntil,
  getHoursUntil,
  addDaysToDate,
  getStartOfDay,
  getEndOfDay,
  parseDateString,
  getAcademicYear,
  getCurrentSemester,
  formatDateRange,
  getMonthName,
  getDayName,
  isWeekend
};
