/**
 * ProfessorReviews Page
 * Browse and search professor reviews
 */

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  IoAddCircleOutline,
  IoSearchOutline,
  IoPersonOutline,
  IoSchoolOutline,
  IoStarOutline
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
import { BRANCHES } from '@utils/constants';

const PROFESSORS_PER_PAGE = 12;

export const ProfessorReviews = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [professors, setProfessors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [sortBy, setSortBy] = useState('rating');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchProfessors();
  }, [searchQuery, selectedDepartment, sortBy, currentPage]);

  const fetchProfessors = async () => {
    try {
      setLoading(true);
      const response = await reviewService.getProfessors({
        search: searchQuery,
        department: selectedDepartment,
        sort: sortBy,
        page: currentPage,
        limit: PROFESSORS_PER_PAGE
      });
      setProfessors(response.data.professors);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching professors:', error);
      toast.error('Failed to load professors');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleDepartmentChange = (e) => {
    setSelectedDepartment(e.target.value);
    setCurrentPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setCurrentPage(1);
  };

  return (
    <Container className="py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Professor Reviews
          </h1>
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            Read and share reviews about professors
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

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <SearchInput
          placeholder="Search professors..."
          onSearch={handleSearch}
          className="max-w-2xl"
        />

        <div className="flex flex-wrap gap-4">
          <Select
            value={selectedDepartment}
            onChange={handleDepartmentChange}
            options={[
              { value: '', label: 'All Departments' },
              ...Object.entries(BRANCHES).map(([key, value]) => ({
                value: key,
                label: value
              }))
            ]}
            className="w-64"
          />

          <Select
            value={sortBy}
            onChange={handleSortChange}
            options={[
              { value: 'rating', label: 'Highest Rated' },
              { value: 'reviews', label: 'Most Reviews' },
              { value: 'name', label: 'Name (A-Z)' }
            ]}
            className="w-48"
          />
        </div>
      </div>

      {/* Professors Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loading size="lg" />
        </div>
      ) : professors.length === 0 ? (
        <EmptyState
          icon={IoSearchOutline}
          title="No professors found"
          description={
            searchQuery || selectedDepartment
              ? "Try adjusting your search or filters"
              : "No professors have been reviewed yet"
          }
          action={
            user && (
              <Link to="/reviews/write">
                <Button>
                  <IoAddCircleOutline className="text-xl mr-2" />
                  Write First Review
                </Button>
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {professors.map(professor => (
              <Link
                key={professor._id}
                to={`/reviews/professor/${professor._id}`}
                className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Header */}
                <div className="flex items-start gap-4 mb-4">
                  <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                    {professor.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                      {professor.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1 mt-1">
                      <IoSchoolOutline />
                      {BRANCHES[professor.department] || professor.department}
                    </p>
                  </div>
                </div>

                {/* Rating */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <RatingStars rating={professor.averageRating} readonly size="sm" />
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">
                      {professor.averageRating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {professor.reviewCount} {professor.reviewCount === 1 ? 'review' : 'reviews'}
                  </p>
                </div>

                {/* Top Tags */}
                {professor.topTags && professor.topTags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {professor.topTags.slice(0, 3).map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </>
      )}
    </Container>
  );
};

export default ProfessorReviews;
