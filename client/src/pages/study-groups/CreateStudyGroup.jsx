/**
 * CreateStudyGroup Page
 * Create or edit a study group
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IoPeopleOutline } from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { CreateGroupForm } from '@components/study-groups/CreateGroupForm';
import { Loading } from '@components/common/Loading';
import studyGroupService from '@services/studyGroupService';
import toast from 'react-hot-toast';

export const CreateStudyGroup = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isEdit) {
      fetchGroup();
    }
  }, [id]);

  const fetchGroup = async () => {
    try {
      setLoading(true);
      const response = await studyGroupService.getGroupById(id);
      setGroup(response.data);
    } catch (error) {
      console.error('Error fetching group:', error);
      toast.error('Failed to load group');
      navigate('/study-groups');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data) => {
    try {
      setIsSubmitting(true);
      
      if (isEdit) {
        await studyGroupService.updateGroup(id, data);
        toast.success('Study group updated successfully!');
        navigate(`/study-groups/${id}`);
      } else {
        const response = await studyGroupService.createGroup(data);
        toast.success('Study group created successfully!');
        navigate(`/study-groups/${response.data._id}`);
      }
    } catch (error) {
      console.error('Error saving group:', error);
      toast.error(error.response?.data?.message || 'Failed to save group');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Container className="py-8">
        <div className="flex justify-center py-12">
          <Loading size="lg" />
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
          <IoPeopleOutline className="text-2xl text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {isEdit ? 'Edit Study Group' : 'Create Study Group'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {isEdit ? 'Update your study group details' : 'Start a new study group and collaborate with peers'}
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
        <CreateGroupForm
          onSubmit={handleSubmit}
          initialValues={group}
          isSubmitting={isSubmitting}
        />
      </div>
    </Container>
  );
};

export default CreateStudyGroup;
