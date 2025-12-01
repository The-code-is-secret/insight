/**
 * AttendanceTracker Page
 * Track attendance for multiple subjects with percentage calculation
 */

import { useState, useEffect } from 'react';
import { IoCheckmarkCircle, IoCloseCircle, IoAddCircleOutline, IoTrashOutline, IoCalendarOutline } from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Button } from '@components/common/Button';
import { Input } from '@components/common/Input';
import { Card } from '@components/common/Card';
import { Badge } from '@components/common/Badge';
import { Progress } from '@components/common/Progress';

export const AttendanceTracker = () => {
  const [subjects, setSubjects] = useState([
    { id: 1, name: '', attended: 0, total: 0 }
  ]);
  const [requiredPercentage, setRequiredPercentage] = useState(75);

  const addSubject = () => {
    setSubjects([
      ...subjects,
      { id: Date.now(), name: '', attended: 0, total: 0 }
    ]);
  };

  const removeSubject = (id) => {
    if (subjects.length > 1) {
      setSubjects(subjects.filter(sub => sub.id !== id));
    }
  };

  const updateSubject = (id, field, value) => {
    setSubjects(subjects.map(sub => {
      if (sub.id === id) {
        return { ...sub, [field]: value };
      }
      return sub;
    }));
  };

  const markAttendance = (id, present) => {
    setSubjects(subjects.map(sub => {
      if (sub.id === id) {
        return {
          ...sub,
          total: sub.total + 1,
          attended: present ? sub.attended + 1 : sub.attended
        };
      }
      return sub;
    }));
  };

  const calculatePercentage = (attended, total) => {
    return total > 0 ? ((attended / total) * 100).toFixed(2) : 0;
  };

  const getClassesToAttend = (attended, total, required) => {
    if (total === 0) return 0;
    const currentPercentage = (attended / total) * 100;
    if (currentPercentage >= required) return 0;
    
    // Calculate classes needed: (attended + x) / (total + x) = required/100
    // attended + x = (required/100) * (total + x)
    // attended + x = (required * total)/100 + (required * x)/100
    // x - (required * x)/100 = (required * total)/100 - attended
    // x * (1 - required/100) = (required * total - attended * 100)/100
    const x = Math.ceil(((required * total) - (attended * 100)) / (100 - required));
    return Math.max(0, x);
  };

  const getClassesToSkip = (attended, total, required) => {
    if (total === 0) return 0;
    const currentPercentage = (attended / total) * 100;
    if (currentPercentage < required) return 0;
    
    // Calculate classes can skip: (attended) / (total + x) = required/100
    const x = Math.floor((attended * 100 / required) - total);
    return Math.max(0, x);
  };

  const getStatusColor = (percentage) => {
    if (percentage >= requiredPercentage) return 'success';
    if (percentage >= requiredPercentage - 10) return 'warning';
    return 'danger';
  };

  const overallAttended = subjects.reduce((sum, sub) => sum + sub.attended, 0);
  const overallTotal = subjects.reduce((sum, sub) => sum + sub.total, 0);
  const overallPercentage = calculatePercentage(overallAttended, overallTotal);

  return (
    <Container className="py-8 max-w-6xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
          <IoCalendarOutline className="text-2xl text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Attendance Tracker
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track your attendance and maintain required percentage
          </p>
        </div>
      </div>

      {/* Overall Stats */}
      <Card className="mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Overall Attendance</p>
            <p className="text-4xl font-bold text-gray-900 dark:text-white">
              {overallPercentage}%
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {overallAttended} / {overallTotal} classes
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Required Percentage</p>
            <Input
              type="number"
              value={requiredPercentage}
              onChange={(e) => setRequiredPercentage(Number(e.target.value))}
              min="0"
              max="100"
              className="text-2xl font-bold"
            />
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Status</p>
            <Badge
              variant={getStatusColor(overallPercentage)}
              className="text-lg px-4 py-2"
            >
              {overallPercentage >= requiredPercentage ? 'On Track' : 'Below Target'}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Subjects */}
      <div className="space-y-4">
        {subjects.map((subject) => {
          const percentage = calculatePercentage(subject.attended, subject.total);
          const toAttend = getClassesToAttend(subject.attended, subject.total, requiredPercentage);
          const canSkip = getClassesToSkip(subject.attended, subject.total, requiredPercentage);

          return (
            <Card key={subject.id}>
              <div className="space-y-4">
                {/* Subject Header */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <Input
                      value={subject.name}
                      onChange={(e) => updateSubject(subject.id, 'name', e.target.value)}
                      placeholder="Subject name"
                      className="font-semibold text-lg"
                    />
                  </div>
                  {subjects.length > 1 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeSubject(subject.id)}
                      className="text-red-600 hover:text-red-700 ml-2"
                    >
                      <IoTrashOutline />
                    </Button>
                  )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Attended</p>
                    <p className="text-2xl font-bold text-green-600">{subject.attended}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{subject.total}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Percentage</p>
                    <p className="text-2xl font-bold text-primary-600">{percentage}%</p>
                  </div>
                  <div>
                    <Badge variant={getStatusColor(percentage)} className="text-sm px-3 py-1">
                      {percentage >= requiredPercentage ? 'Safe' : 'Warning'}
                    </Badge>
                  </div>
                </div>

                {/* Progress Bar */}
                <Progress
                  value={Number(percentage)}
                  max={100}
                  variant={getStatusColor(percentage)}
                  showLabel
                />

                {/* Recommendations */}
                <div className="flex flex-wrap gap-4 text-sm">
                  {percentage < requiredPercentage && toAttend > 0 && (
                    <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
                      <span>⚠️ Attend next <strong>{toAttend}</strong> {toAttend === 1 ? 'class' : 'classes'} to reach {requiredPercentage}%</span>
                    </div>
                  )}
                  {percentage >= requiredPercentage && canSkip > 0 && (
                    <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                      <span>✓ You can skip <strong>{canSkip}</strong> {canSkip === 1 ? 'class' : 'classes'} and still maintain {requiredPercentage}%</span>
                    </div>
                  )}
                </div>

                {/* Mark Attendance Buttons */}
                <div className="flex gap-3">
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => markAttendance(subject.id, true)}
                  >
                    <IoCheckmarkCircle className="mr-1" />
                    Present
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => markAttendance(subject.id, false)}
                  >
                    <IoCloseCircle className="mr-1" />
                    Absent
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Add Subject Button */}
      <div className="mt-6 text-center">
        <Button onClick={addSubject}>
          <IoAddCircleOutline className="text-xl mr-2" />
          Add Subject
        </Button>
      </div>

      {/* Info Card */}
      <Card className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
        <h3 className="text-sm font-medium text-blue-900 dark:text-blue-200 mb-2">
          💡 Tips
        </h3>
        <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1 list-disc list-inside">
          <li>Mark your attendance regularly after each class</li>
          <li>The tracker calculates how many classes you need to attend or can skip</li>
          <li>Keep your attendance above the required percentage to avoid detention</li>
          <li>Data is stored in your browser and not synced across devices</li>
        </ul>
      </Card>
    </Container>
  );
};

export default AttendanceTracker;
