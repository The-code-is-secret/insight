/**
 * Events Page
 * Browse and manage campus events
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IoCalendarOutline,
  IoAddCircleOutline,
  IoLocationOutline,
  IoTimeOutline
} from 'react-icons/io5';
import { Container } from '@components/layout/Container';
import { Button } from '@components/common/Button';
import { Card } from '@components/common/Card';
import { Badge } from '@components/common/Badge';
import { Tabs } from '@components/common/Tabs';
import { Loading } from '@components/common/Loading';
import { EmptyState } from '@components/common/EmptyState';
import { useAuth } from '@hooks/useAuth';
import eventService from '@services/eventService';
import toast from 'react-hot-toast';
import { formatDate, formatTime } from '@utils/formatters';

export const Events = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
    fetchEvents();
  }, [activeTab]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await eventService.getEvents({ filter: activeTab });
      setEvents(response.data);
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleRSVP = async (eventId) => {
    try {
      await eventService.rsvpEvent(eventId);
      toast.success('RSVP confirmed!');
      fetchEvents();
    } catch (error) {
      console.error('Error with RSVP:', error);
      toast.error('Failed to RSVP');
    }
  };

  const tabs = [
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'past', label: 'Past' },
    { id: 'my-events', label: 'My Events' }
  ];

  return (
    <Container className="py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-lg">
            <IoCalendarOutline className="text-2xl text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Events</h1>
            <p className="text-gray-600 dark:text-gray-400">Campus events and activities</p>
          </div>
        </div>
        {user && (
          <Link to="/events/create">
            <Button>
              <IoAddCircleOutline className="text-xl mr-2" />
              Create Event
            </Button>
          </Link>
        )}
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} className="mb-6" />

      {loading ? (
        <div className="flex justify-center py-12"><Loading size="lg" /></div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={IoCalendarOutline}
          title="No events found"
          description="Check back later for upcoming events"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map(event => (
            <Card key={event._id} className="hover:shadow-lg transition-shadow">
              {event.image && (
                <img src={event.image} alt={event.title} className="w-full h-48 object-cover rounded-t-lg mb-4" />
              )}
              <div className="space-y-3">
                <div>
                  <Badge variant="primary">{event.category}</Badge>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mt-2">
                    {event.title}
                  </h3>
                </div>
                <p className="text-gray-600 dark:text-gray-400 line-clamp-2">
                  {event.description}
                </p>
                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-2">
                    <IoCalendarOutline />
                    <span>{formatDate(event.date)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <IoTimeOutline />
                    <span>{formatTime(event.startTime)} - {formatTime(event.endTime)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <IoLocationOutline />
                    <span>{event.location}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {event.attendees?.length || 0} attending
                  </span>
                  {user && !event.isPast && (
                    <Button size="sm" onClick={() => handleRSVP(event._id)}>
                      {event.hasRSVP ? 'Registered' : 'RSVP'}
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Container>
  );
};

export default Events;
