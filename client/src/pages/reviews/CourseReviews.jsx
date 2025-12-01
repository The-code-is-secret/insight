/**
 * CourseReviews Page
 * Browse and search course reviews
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IoAddCircleOutline,
  IoSearchOutline,
  IoBookOutline
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { SearchInput } from '@components/common/SearchInput';
import { Button } from '@components/common/Button';
import { Select } from '@components/common/Select';
import { Loading } from '@components/common/Loading';
import { EmptyState } from '@components/common/EmptyState';
import { RatingStars } from '@components/reviews/RatingStars';
import { Pagination } from '@components/common/Pagination';
import { useAuth } from '@hooks/useAuth';
import reviewService from '@services/reviewService';
import toast from 'react-hot-toast';
import { BRANCHES, SEMESTERS } from '@utils/constants';

const COURSES_PER_PAGE = 12;

export const CourseReviews = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchCourses();
  }, [searchQuery, selectedBranch, selectedSemester, sortBy, currentPage]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await reviewService.getCourses({
        search: searchQuery,
        branch: selectedBranch,
        semester: selectedSemester,
        sort: sortBy,
        page: currentPage,
        limit: COURSES_PER_PAGE
      });
      setCourses(response.data.courses);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Course Reviews
          </h1>
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            Read and share reviews about courses
          </p>
        </div>
        {user && (
          <Link to="/reviews/write">
            <Button>
              <IoAddCircleOutline className="text-xl mr-2" />
              Write Review
            </Button>
          </Link>
        )}
      </div>

      <div className="mb-6 space-y-4">
        <SearchInput
          placeholder="Search courses..."
          onSearch={(q) => { setSearchQuery(q); setCurrentPage(1); }}
          className="max-w-2xl"
        />

        <div className="flex flex-wrap gap-4">
          <Select
            value={selectedBranch}
            onChange={(e) => { setSelectedBranch(e.target.value); setCurrentPage(1); }}
            options={[
              { value: '', label: 'All Branches' },
              ...Object.entries(BRANCHES).map(([key, value]) => ({ value: key, label: value }))
            ]}
            className="w-64"
          />
          <Select
            value={selectedSemester}
            onChange={(e) => { setSelectedSemester(e.target.value); setCurrentPage(1); }}
            options={[
              { value: '', label: 'All Semesters' },
              ...SEMESTERS.map(sem => ({ value: sem, label: sem }))
            ]}
            className="w-48"
          />
          <Select
            value={sortBy}
            onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
            options={[
              { value: 'rating', label: 'Highest Rated' },
              { value: 'reviews', label: 'Most Reviews' },
              { value: 'name', label: 'Name (A-Z)' }
            ]}
            className="w-48"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loading size="lg" /></div>
      ) : courses.length === 0 ? (
        <EmptyState
          icon={IoSearchOutline}
          title="No courses found"
          description="Try adjusting your search or filters"
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map(course => (
              <Link
                key={course._id}
                to={`/reviews/course/${course._id}`}
                className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white">
                    <IoBookOutline className="text-2xl" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                      {course.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {course.code}
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <RatingStars rating={course.averageRating} readonly size="sm" />
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">
                      {course.averageRating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {course.reviewCount} reviews
                  </p>
                </div>

                {course.topTags && course.topTags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {course.topTags.slice(0, 3).map((tag, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </div>
          )}
        </>
      )}
    </Container>
  );
};

export default CourseReviews;
