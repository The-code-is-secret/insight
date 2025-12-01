/**
 * Timetable Page
 * Weekly timetable/schedule manager
 */

import { useState } from 'react';
import { IoTimeOutline, IoAddCircleOutline, IoTrashOutline } from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Button } from '@components/common/Button';
import { Input } from '@components/common/Input';
import { Select } from '@components/common/Select';
import { Card } from '@components/common/Card';
import { Modal } from '@components/common/Modal';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TIME_SLOTS = [
  '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM'
];

const COLORS = [
  'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700',
  'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 border-green-300 dark:border-green-700',
  'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-700',
  'bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-700',
  'bg-pink-100 dark:bg-pink-900 text-pink-700 dark:text-pink-300 border-pink-300 dark:border-pink-700',
  'bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700',
];

export const Timetable = () => {
  const [schedule, setSchedule] = useState({});
  const [addModal, setAddModal] = useState({ isOpen: false, day: '', slot: '' });
  const [editClass, setEditClass] = useState(null);
  const [classForm, setClassForm] = useState({
    subject: '',
    teacher: '',
    room: '',
    type: 'lecture'
  });

  const openAddModal = (day, slot) => {
    setEditClass(null);
    setClassForm({ subject: '', teacher: '', room: '', type: 'lecture' });
    setAddModal({ isOpen: true, day, slot });
  };

  const openEditModal = (day, slot, classData) => {
    setEditClass({ day, slot });
    setClassForm(classData);
    setAddModal({ isOpen: true, day, slot });
  };

  const closeModal = () => {
    setAddModal({ isOpen: false, day: '', slot: '' });
    setEditClass(null);
    setClassForm({ subject: '', teacher: '', room: '', type: 'lecture' });
  };

  const addClass = () => {
    const { day, slot } = addModal;
    const key = `${day}-${slot}`;
    
    // Assign a color based on subject
    const existingColors = Object.values(schedule)
      .filter(c => c.subject === classForm.subject)
      .map(c => c.color);
    
    const color = existingColors[0] || COLORS[Object.keys(schedule).length % COLORS.length];

    setSchedule({
      ...schedule,
      [key]: { ...classForm, color }
    });
    closeModal();
  };

  const removeClass = (day, slot) => {
    const key = `${day}-${slot}`;
    const newSchedule = { ...schedule };
    delete newSchedule[key];
    setSchedule(newSchedule);
  };

  const getClass = (day, slot) => {
    const key = `${day}-${slot}`;
    return schedule[key];
  };

  return (
    <Container className="py-8 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
            <IoTimeOutline className="text-2xl text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Timetable
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage your weekly class schedule
            </p>
          </div>
        </div>
      </div>

      {/* Timetable Grid */}
      <Card className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="p-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 min-w-[100px]">
                Time
              </th>
              {DAYS.map(day => (
                <th
                  key={day}
                  className="p-3 text-center text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 min-w-[150px]"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TIME_SLOTS.map(slot => (
              <tr key={slot}>
                <td className="p-3 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 border-b border-r border-gray-200 dark:border-gray-700">
                  {slot}
                </td>
                {DAYS.map(day => {
                  const classData = getClass(day, slot);
                  
                  return (
                    <td
                      key={`${day}-${slot}`}
                      className="p-2 border-b border-r border-gray-200 dark:border-gray-700 align-top"
                    >
                      {classData ? (
                        <div
                          className={`${classData.color} p-3 rounded-lg border-2 cursor-pointer hover:opacity-80 transition-opacity relative group`}
                          onClick={() => openEditModal(day, slot, classData)}
                        >
                          <p className="font-semibold text-sm mb-1">
                            {classData.subject}
                          </p>
                          {classData.teacher && (
                            <p className="text-xs opacity-90">{classData.teacher}</p>
                          )}
                          {classData.room && (
                            <p className="text-xs opacity-90">Room: {classData.room}</p>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeClass(day, slot);
                            }}
                            className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <IoTrashOutline className="text-red-600" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => openAddModal(day, slot)}
                          className="w-full h-full min-h-[60px] flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors"
                        >
                          <IoAddCircleOutline className="text-2xl" />
                        </button>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Legend */}
      {Object.keys(schedule).length > 0 && (
        <Card className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Subjects
          </h3>
          <div className="flex flex-wrap gap-3">
            {Array.from(new Set(Object.values(schedule).map(c => c.subject))).map(subject => {
              const classData = Object.values(schedule).find(c => c.subject === subject);
              return (
                <div
                  key={subject}
                  className={`${classData.color} px-3 py-1.5 rounded-lg border-2 text-sm font-medium`}
                >
                  {subject}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={addModal.isOpen}
        onClose={closeModal}
        title={editClass ? 'Edit Class' : 'Add Class'}
      >
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              {addModal.day} at {addModal.slot}
            </p>
          </div>

          <Input
            label="Subject Name"
            placeholder="e.g., Data Structures"
            value={classForm.subject}
            onChange={(e) => setClassForm({ ...classForm, subject: e.target.value })}
            required
          />

          <Input
            label="Teacher"
            placeholder="e.g., Dr. Smith"
            value={classForm.teacher}
            onChange={(e) => setClassForm({ ...classForm, teacher: e.target.value })}
          />

          <Input
            label="Room/Location"
            placeholder="e.g., Room 301"
            value={classForm.room}
            onChange={(e) => setClassForm({ ...classForm, room: e.target.value })}
          />

          <Select
            label="Type"
            value={classForm.type}
            onChange={(e) => setClassForm({ ...classForm, type: e.target.value })}
            options={[
              { value: 'lecture', label: 'Lecture' },
              { value: 'lab', label: 'Lab' },
              { value: 'tutorial', label: 'Tutorial' }
            ]}
          />

          <div className="flex gap-3 justify-end pt-4">
            <Button variant="outline" onClick={closeModal}>
              Cancel
            </Button>
            <Button onClick={addClass} disabled={!classForm.subject.trim()}>
              {editClass ? 'Update' : 'Add'} Class
            </Button>
          </div>
        </div>
      </Modal>
    </Container>
  );
};

export default Timetable;
