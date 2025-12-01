/**
 * CGPACalculator Page
 * Calculate CGPA and SGPA with semester-wise tracking
 */

import { useState } from 'react';
import { IoCalculatorOutline, IoAddCircleOutline, IoTrashOutline } from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Button } from '@components/common/Button';
import { Input } from '@components/common/Input';
import { Select } from '@components/common/Select';
import { Card } from '@components/common/Card';

const GRADE_POINTS = {
  'O': 10,
  'A+': 9,
  'A': 8,
  'B+': 7,
  'B': 6,
  'C': 5,
  'P': 4,
  'F': 0
};

const GRADES = Object.keys(GRADE_POINTS);

export const CGPACalculator = () => {
  const [semesters, setSemesters] = useState([
    {
      id: 1,
      name: 'Semester 1',
      subjects: [
        { id: 1, name: '', credits: '', grade: '' }
      ]
    }
  ]);

  const addSemester = () => {
    setSemesters([
      ...semesters,
      {
        id: Date.now(),
        name: `Semester ${semesters.length + 1}`,
        subjects: [{ id: Date.now(), name: '', credits: '', grade: '' }]
      }
    ]);
  };

  const removeSemester = (semesterId) => {
    setSemesters(semesters.filter(sem => sem.id !== semesterId));
  };

  const addSubject = (semesterId) => {
    setSemesters(semesters.map(sem => {
      if (sem.id === semesterId) {
        return {
          ...sem,
          subjects: [...sem.subjects, { id: Date.now(), name: '', credits: '', grade: '' }]
        };
      }
      return sem;
    }));
  };

  const removeSubject = (semesterId, subjectId) => {
    setSemesters(semesters.map(sem => {
      if (sem.id === semesterId) {
        return {
          ...sem,
          subjects: sem.subjects.filter(sub => sub.id !== subjectId)
        };
      }
      return sem;
    }));
  };

  const updateSubject = (semesterId, subjectId, field, value) => {
    setSemesters(semesters.map(sem => {
      if (sem.id === semesterId) {
        return {
          ...sem,
          subjects: sem.subjects.map(sub => {
            if (sub.id === subjectId) {
              return { ...sub, [field]: value };
            }
            return sub;
          })
        };
      }
      return sem;
    }));
  };

  const calculateSGPA = (semester) => {
    let totalCredits = 0;
    let totalPoints = 0;

    semester.subjects.forEach(subject => {
      const credits = parseFloat(subject.credits) || 0;
      const gradePoint = GRADE_POINTS[subject.grade] || 0;
      totalCredits += credits;
      totalPoints += credits * gradePoint;
    });

    return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
  };

  const calculateCGPA = () => {
    let totalCredits = 0;
    let totalPoints = 0;

    semesters.forEach(semester => {
      semester.subjects.forEach(subject => {
        const credits = parseFloat(subject.credits) || 0;
        const gradePoint = GRADE_POINTS[subject.grade] || 0;
        totalCredits += credits;
        totalPoints += credits * gradePoint;
      });
    });

    return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
  };

  const cgpa = calculateCGPA();

  return (
    <Container className="py-8 max-w-6xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
          <IoCalculatorOutline className="text-2xl text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            CGPA Calculator
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Calculate your semester-wise SGPA and overall CGPA
          </p>
        </div>
      </div>

      {/* CGPA Display */}
      <Card className="mb-8 bg-gradient-to-br from-primary-500 to-primary-600 text-white">
        <div className="text-center">
          <p className="text-lg mb-2">Overall CGPA</p>
          <p className="text-6xl font-bold">{cgpa}</p>
          <p className="text-sm mt-2 opacity-90">Out of 10.00</p>
        </div>
      </Card>

      {/* Semesters */}
      <div className="space-y-6">
        {semesters.map((semester, semIndex) => {
          const sgpa = calculateSGPA(semester);
          
          return (
            <Card key={semester.id}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {semester.name}
                </h2>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm text-gray-600 dark:text-gray-400">SGPA</p>
                    <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                      {sgpa}
                    </p>
                  </div>
                  {semesters.length > 1 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeSemester(semester.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <IoTrashOutline />
                    </Button>
                  )}
                </div>
              </div>

              {/* Subjects Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 px-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Subject Name
                      </th>
                      <th className="text-left py-2 px-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Credits
                      </th>
                      <th className="text-left py-2 px-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Grade
                      </th>
                      <th className="text-left py-2 px-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Points
                      </th>
                      <th className="w-12"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {semester.subjects.map((subject) => {
                      const credits = parseFloat(subject.credits) || 0;
                      const gradePoint = GRADE_POINTS[subject.grade] || 0;
                      const points = credits * gradePoint;

                      return (
                        <tr key={subject.id} className="border-b border-gray-100 dark:border-gray-800">
                          <td className="py-2 px-2">
                            <input
                              type="text"
                              value={subject.name}
                              onChange={(e) => updateSubject(semester.id, subject.id, 'name', e.target.value)}
                              placeholder="Subject name"
                              className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                            />
                          </td>
                          <td className="py-2 px-2">
                            <input
                              type="number"
                              value={subject.credits}
                              onChange={(e) => updateSubject(semester.id, subject.id, 'credits', e.target.value)}
                              placeholder="Credits"
                              min="0"
                              max="10"
                              step="0.5"
                              className="w-24 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                            />
                          </td>
                          <td className="py-2 px-2">
                            <select
                              value={subject.grade}
                              onChange={(e) => updateSubject(semester.id, subject.id, 'grade', e.target.value)}
                              className="w-24 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                            >
                              <option value="">Select</option>
                              {GRADES.map(grade => (
                                <option key={grade} value={grade}>
                                  {grade} ({GRADE_POINTS[grade]})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2 px-2">
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {points.toFixed(2)}
                            </span>
                          </td>
                          <td className="py-2 px-2">
                            {semester.subjects.length > 1 && (
                              <button
                                onClick={() => removeSubject(semester.id, subject.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <IoTrashOutline />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => addSubject(semester.id)}
                className="mt-4"
              >
                <IoAddCircleOutline className="mr-1" />
                Add Subject
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Add Semester Button */}
      <div className="mt-6 text-center">
        <Button onClick={addSemester}>
          <IoAddCircleOutline className="text-xl mr-2" />
          Add Semester
        </Button>
      </div>

      {/* Grade Info */}
      <Card className="mt-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Grade Points Reference
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Object.entries(GRADE_POINTS).map(([grade, point]) => (
            <div key={grade} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
              <span className="font-medium text-gray-900 dark:text-white">{grade}</span>
              <span className="text-gray-600 dark:text-gray-400">{point}</span>
            </div>
          ))}
        </div>
      </Card>
    </Container>
  );
};

export default CGPACalculator;
