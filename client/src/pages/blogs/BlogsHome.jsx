/**
 * BlogsHome Page
 * Browse and search all published blogs
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { IoAddCircleOutline, IoSearchOutline, IoTrendingUpOutline } from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { BlogCard } from '@components/blogs/BlogCard';
import { SearchInput } from '@components/common/SearchInput';
import { Button } from '@components/common/Button';
import { Loading } from '@components/common/Loading';
import { EmptyState } from '@components/common/EmptyState';
import { Pagination } from '@components/common/Pagination';
import { useAuth } from '@hooks/useAuth';
import blogService from '@services/blogService';
import toast from 'react-hot-toast';

const BLOGS_PER_PAGE = 12;
const TRENDING_COUNT = 5;

export const BlogsHome = () => {
  const { user } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [trendingBlogs, setTrendingBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [allTags, setAllTags] = useState([]);

  useEffect(() => {
    fetchBlogs();
    fetchTrendingBlogs();
  }, [searchQuery, selectedTag, sortBy, currentPage]);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const response = await blogService.getBlogs({
        search: searchQuery,
        tag: selectedTag,
        sort: sortBy,
        page: currentPage,
        limit: BLOGS_PER_PAGE
      });
      setBlogs(response.data.blogs);
      setTotalPages(response.data.totalPages);
      
      // Extract unique tags
      const tags = new Set();
      response.data.blogs.forEach(blog => {
        blog.tags?.forEach(tag => tags.add(tag));
      });
      setAllTags(Array.from(tags));
    } catch (error) {
      console.error('Error fetching blogs:', error);
      toast.error('Failed to load blogs');
    } finally {
      setLoading(false);
    }
  };

  const fetchTrendingBlogs = async () => {
    try {
      const response = await blogService.getTrendingBlogs(TRENDING_COUNT);
      setTrendingBlogs(response.data);
    } catch (error) {
      console.error('Error fetching trending blogs:', error);
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleTagSelect = (tag) => {
    setSelectedTag(tag === selectedTag ? '' : tag);
    setCurrentPage(1);
  };

  const handleSortChange = (sort) => {
    setSortBy(sort);
    setCurrentPage(1);
  };

  return (
    <Container className="py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main Content */}
        <div className="flex-1">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Blogs
              </h1>
              <p className="mt-1 text-gray-600 dark:text-gray-400">
                Discover articles, tutorials, and insights from the community
              </p>
            </div>
            {user && (
              <Link to="/blogs/create">
                <Button>
                  <IoAddCircleOutline className="text-xl mr-2" />
                  Write a Blog
                </Button>
              </Link>
            )}
          </div>

          {/* Search and Filters */}
          <div className="mb-6 space-y-4">
            <SearchInput
              placeholder="Search blogs..."
              onSearch={handleSearch}
              className="max-w-2xl"
            />

            {/* Tags */}
            {allTags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {allTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => handleTagSelect(tag)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      selectedTag === tag
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}

            {/* Sort */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                className="px-3 py-1 rounded-md bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-sm"
              >
                <option value="latest">Latest</option>
                <option value="popular">Most Popular</option>
                <option value="views">Most Viewed</option>
              </select>
            </div>
          </div>

          {/* Blogs Grid */}
          {loading ? (
            <div className="flex justify-center py-12">
              <Loading size="lg" />
            </div>
          ) : blogs.length === 0 ? (
            <EmptyState
              icon={IoSearchOutline}
              title="No blogs found"
              description={
                searchQuery || selectedTag
                  ? "Try adjusting your search or filters"
                  : "Be the first to write a blog!"
              }
              action={
                user && !searchQuery && !selectedTag ? (
                  <Link to="/blogs/create">
                    <Button>
                      <IoAddCircleOutline className="text-xl mr-2" />
                      Write a Blog
                    </Button>
                  </Link>
                ) : null
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {blogs.map(blog => (
                  <BlogCard key={blog._id} blog={blog} />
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
        </div>

        {/* Sidebar */}
        <aside className="lg:w-80 space-y-6">
          {/* Trending Blogs */}
          {trendingBlogs.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <IoTrendingUpOutline className="text-xl text-primary-500" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Trending
                </h2>
              </div>
              <div className="space-y-4">
                {trendingBlogs.map(blog => (
                  <BlogCard key={blog._id} blog={blog} variant="compact" />
                ))}
              </div>
            </div>
          )}

          {/* Popular Tags */}
          {allTags.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Popular Tags
              </h2>
              <div className="flex flex-wrap gap-2">
                {allTags.slice(0, 15).map(tag => (
                  <button
                    key={tag}
                    onClick={() => handleTagSelect(tag)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      selectedTag === tag
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </Container>
  );
};

export default BlogsHome;
