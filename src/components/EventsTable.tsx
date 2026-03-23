import React, { useEffect, useState } from 'react';
import { getEvents, deleteEvent, type Event } from '../api';
import CreateEventModal from './CreateEventModal';

const EventsTable: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const fetchEvents = (query?: string) => {
    setLoading(true);
    getEvents(query)
      .then(data => {
        setEvents(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch events", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchEvents(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to cancel this event?")) return;
    try {
      await deleteEvent(id);
      fetchEvents(search);
    } catch (err) {
      console.error("Failed to delete event", err);
    }
  };

  const totalPages = Math.ceil(events.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedEvents = events.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="section">
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="section-title">Events</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input 
            type="text" 
            placeholder="Search events..." 
            className="form-input"
            style={{ width: '200px' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="add-btn" onClick={() => setIsModalOpen(true)}>+ Create Event</button>
        </div>
      </div>
      <div className="table-container">
        {loading ? (
          <div style={{ padding: '20px' }}>Loading events...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Event</th>
                <th>Host</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedEvents.map((event) => (
                <tr key={event.id}>
                  <td>{event.event_name}</td>
                  <td>{event.created_by?.user_profile?.firstname} {event.created_by?.user_profile?.lastname}</td>
                  <td>{new Date(event.created_at).toLocaleDateString()}</td>
                  <td>{event.status || (event.isDeleted ? 'Canceled' : 'Active')}</td>
                  <td>
                    {/* <button className="action-btn edit" style={{ marginRight: '8px', background: '#e2e8f0', color: '#4a5568' }}>Edit</button> */}
                    <button className="action-btn delete" onClick={() => handleDelete(event.id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '20px' }}>No events found</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '15px', gap: '15px' }}>
          <button 
            className="action-btn" 
            style={{ background: '#e2e8f0', color: '#4a5568', padding: '8px 12px' }}
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span style={{ fontSize: '14px', color: '#4a5568' }}>Page {currentPage} of {totalPages}</span>
          <button 
            className="action-btn" 
            style={{ background: '#e2e8f0', color: '#4a5568', padding: '8px 12px' }}
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
      <CreateEventModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={() => {
          setIsModalOpen(false);
          fetchEvents(search);
        }}
      />
    </div>
  );
};

export default EventsTable;
