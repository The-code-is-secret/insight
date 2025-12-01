/**
 * Opportunities Page
 * Browse internships, workshops, competitions, and other opportunities
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IoBriefcaseOutline,
  IoAddCircleOutline,
  IoBookmarkOutline,
  IoBookmark,
  IoCalendarOutline,
  IoBusinessOutline,
  IoLinkOutline
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Button } from '@components/common/Button';
import { Card } from '@components/common/Card';
import { Badge } from '@components/common/Badge';
import { Select } from '@components/common/Select';
import { SearchInput } from '@components/common/SearchInput';
import { Loading } from '@components/common/Loading';
import { EmptyState } from '@components/common/EmptyState';
import { useAuth } from '@hooks/useAuth';
import opportunityService from '@services/opportunityService';
import toast from 'react-hot-toast';
import { formatDate, formatRelativeTime } from '@utils/formatters';

const CATEGORIES = ['All', 'Internship', 'Workshop', 'Competition', 'Scholarship', 'Event', 'Other'];

export const Opportunities = () => {
  const { user } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [savedIds, setSavedIds] = useState([]);

  useEffect(() => {
    fetchOpportunities();
    if (user) fetchSaved();
  }, [searchQuery, category]);

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      const response = await opportunityService.getOpportunities({
        search: searchQuery,
        category: category !== 'All' ? category : undefined
      });
      setOpportunities(response.data);
    } catch (error) {
      console.error('Error fetching opportunities:', error);
      toast.error('Failed to load opportunities');
    } finally {
      setLoading(false);
    }
  };

  const fetchSaved = async () => {
    try {
      const response = await opportunityService.getSaved();
      setSavedIds(response.data.map(opp => opp._id));
    } catch (error) {
      console.error('Error fetching saved:', error);
    }
  };

  const handleSave = async (id) => {
    if (!user) {
      toast.error('Please login to save opportunities');
      return;
    }

    try {
      const isSaved = savedIds.includes(id);
      if (isSaved) {
        await opportunityService.unsave(id);
        setSavedIds(savedIds.filter(sid => sid !== id));
        toast.success('Removed from saved');
      } else {
        await opportunityService.save(id);
        setSavedIds([...savedIds, id]);
        toast.success('Saved successfully');
      }
    } catch (error) {
      console.error('Error saving:', error);
      toast.error('Failed to save');
    }
  };

  const getCategoryColor = (cat) => {
    const colors = {
      'Internship': 'primary',
      'Workshop': 'success',
      'Competition': 'warning',
      'Scholarship': 'info',
      'Event': 'secondary',
      'Other': 'default'
    };
    return colors[cat] || 'default';
  };

  return (
    <Container className="py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
            <IoBriefcaseOutline className="text-2xl text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Opportunities</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Internships, workshops, competitions, and more
            </p>
          </div>
        </div>
        {user && (
          <Link to="/opportunities/post">
            <Button>
              <IoAddCircleOutline className="text-xl mr-2" />
              Post Opportunity
            </Button>
          </Link>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <SearchInput
          placeholder="Search opportunities..."
          onSearch={setSearchQuery}
          className="flex-1"
        />
        <Select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={CATEGORIES.map(cat => ({ value: cat, label: cat }))}
          className="w-48"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loading size="lg" /></div>
      ) : opportunities.length === 0 ? (
        <EmptyState
          icon={IoBriefcaseOutline}
          title="No opportunities found"
          description={searchQuery || category !== 'All' ? "Try different filters" : "Check back later"}
        />
      ) : (
        <div className="space-y-4">
          {opportunities.map(opp => {
            const isSaved = savedIds.includes(opp._id);
            const isExpired = new Date(opp.deadline) < new Date();

            return (
              <Card key={opp._id} className="hover:shadow-lg transition-shadow">
                <div className="flex gap-4">
                  {opp.logo && (
                    <img src={opp.logo} alt={opp.organization} className="w-16 h-16 rounded-lg object-cover" />
                  )}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={getCategoryColor(opp.category)}>{opp.category}</Badge>
                          {isExpired && <Badge variant="danger">Expired</Badge>}
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                          {opp.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1 mt-1">
                          <IoBusinessOutline />
                          {opp.organization}
                        </p>
                      </div>
                      <button
                        onClick={() => handleSave(opp._id)}
                        className="text-2xl text-gray-400 hover:text-primary-600 transition-colors"
                      >
                        {isSaved ? <IoBookmark className="text-primary-600" /> : <IoBookmarkOutline />}
                      </button>
                    </div>

                    <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                      {opp.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center gap-1">
                        <IoCalendarOutline />
                        <span>Deadline: {formatDate(opp.deadline)}</span>
                      </div>
                      {opp.stipend && (
                        <span className="font-medium text-green-600 dark:text-green-400">
                          {opp.stipend}
                        </span>
                      )}
                      <span>Posted {formatRelativeTime(opp.createdAt)}</span>
                    </div>

                    {opp.tags && opp.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {opp.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {opp.link && (
                      <div className="mt-3">
                        <a
                          href={opp.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 hover:underline"
                        >
                          <IoLinkOutline />
                          <span>View Details / Apply</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </Container>
  );
};

export default Opportunities;
