/**
 * LostAndFound Page
 * Report and find lost items on campus
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IoSearchOutline,
  IoAddCircleOutline,
  IoLocationOutline,
  IoCalendarOutline
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Button } from '@components/common/Button';
import { Card } from '@components/common/Card';
import { Badge } from '@components/common/Badge';
import { Tabs } from '@components/common/Tabs';
import { SearchInput } from '@components/common/SearchInput';
import { Loading } from '@components/common/Loading';
import { EmptyState } from '@components/common/EmptyState';
import { Modal } from '@components/common/Modal';
import { Textarea } from '@components/common/Textarea';
import { useAuth } from '@hooks/useAuth';
import lostFoundService from '@services/lostFoundService';
import toast from 'react-hot-toast';
import { formatRelativeTime } from '@utils/formatters';

export const LostAndFound = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('lost');
  const [searchQuery, setSearchQuery] = useState('');
  const [contactModal, setContactModal] = useState({ isOpen: false, item: null });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchItems();
  }, [activeTab, searchQuery]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const response = await lostFoundService.getItems({
        type: activeTab,
        search: searchQuery
      });
      setItems(response.data);
    } catch (error) {
      console.error('Error fetching items:', error);
      toast.error('Failed to load items');
    } finally {
      setLoading(false);
    }
  };

  const handleContact = async () => {
    try {
      await lostFoundService.contactOwner(contactModal.item._id, message);
      toast.success('Message sent to the poster!');
      setContactModal({ isOpen: false, item: null });
      setMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    }
  };

  const tabs = [
    { id: 'lost', label: 'Lost Items' },
    { id: 'found', label: 'Found Items' }
  ];

  return (
    <Container className="py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
            <IoSearchOutline className="text-2xl text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Lost & Found</h1>
            <p className="text-gray-600 dark:text-gray-400">Report or find lost items</p>
          </div>
        </div>
        {user && (
          <Link to="/lost-found/report">
            <Button>
              <IoAddCircleOutline className="text-xl mr-2" />
              Report Item
            </Button>
          </Link>
        )}
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} className="mb-6" />

      <SearchInput
        placeholder="Search items..."
        onSearch={setSearchQuery}
        className="max-w-2xl mb-6"
      />

      {loading ? (
        <div className="flex justify-center py-12"><Loading size="lg" /></div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={IoSearchOutline}
          title="No items found"
          description={searchQuery ? "Try different keywords" : `No ${activeTab} items reported yet`}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(item => (
            <Card key={item._id} className="hover:shadow-lg transition-shadow">
              {item.image && (
                <img src={item.image} alt={item.title} className="w-full h-48 object-cover rounded-lg mb-4" />
              )}
              <div className="space-y-3">
                <div>
                  <Badge variant={item.type === 'lost' ? 'danger' : 'success'}>
                    {item.type === 'lost' ? 'Lost' : 'Found'}
                  </Badge>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mt-2">
                    {item.title}
                  </h3>
                </div>
                <p className="text-gray-600 dark:text-gray-400 line-clamp-3">
                  {item.description}
                </p>
                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-2">
                    <IoLocationOutline />
                    <span>{item.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <IoCalendarOutline />
                    <span>{formatRelativeTime(item.date)}</span>
                  </div>
                </div>
                {user && user._id !== item.reporter._id && (
                  <Button
                    size="sm"
                    onClick={() => setContactModal({ isOpen: true, item })}
                    className="w-full"
                  >
                    Contact Reporter
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Contact Modal */}
      <Modal
        isOpen={contactModal.isOpen}
        onClose={() => setContactModal({ isOpen: false, item: null })}
        title="Contact Reporter"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Send a message to the person who reported this item.
          </p>
          <Textarea
            label="Your Message"
            placeholder="Provide details about the item or how to contact you..."
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setContactModal({ isOpen: false, item: null })}>
              Cancel
            </Button>
            <Button onClick={handleContact} disabled={!message.trim()}>
              Send Message
            </Button>
          </div>
        </div>
      </Modal>
    </Container>
  );
};

export default LostAndFound;
