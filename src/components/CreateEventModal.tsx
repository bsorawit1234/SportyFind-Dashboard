import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { createEvent, getSports, type Sport } from '../api';
import LocationPicker from './LocationPicker';

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateEventModal: React.FC<CreateEventModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [eventName, setEventName] = useState('');
  const [sportId, setSportId] = useState<number | ''>('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [duration, setDuration] = useState<number | ''>('');
  const [maxPeople, setMaxPeople] = useState<number | ''>('');
  const [amount, setAmount] = useState<number | ''>(0);
  const [visibilityId] = useState<number>(1);

  // Map Picker State
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{
    name: string;
    latitude: number;
    longitude: number;
    formattedAddress: string;
  } | null>(null);

  const [sports, setSports] = useState<Sport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      getSports().then(setSports).catch(console.error);
    } else {
      // Reset state if needed when closed
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!eventName || !sportId || !startTime || !endTime || !selectedLocation) {
      setError('Please fill all required fields and pick a location on the map');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await createEvent({
        event_name: eventName,
        sport_type_id: Number(sportId),
        location: {
          name: selectedLocation.name,
          latitude: selectedLocation.latitude,
          longitude: selectedLocation.longitude,
        },
        starttime: new Date(startTime).toISOString(),
        endtime: new Date(endTime).toISOString(),
        duration: Number(duration),
        max_people: Number(maxPeople),
        amount: Number(amount),
        visibility_id: visibilityId
      });
      // clear form
      setEventName(''); setSportId(''); setSelectedLocation(null); setStartTime(''); setEndTime(''); setDuration(''); setMaxPeople(''); setAmount(0);
      onSuccess();
    } catch (err) {
      console.error(err);
      setError('Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <>
      <div className="modal" id="createEventModal" style={{ display: !showLocationPicker ? 'flex' : 'none' }}>
        <div className="modal-content">
          <h2 className="modal-title">Create Event</h2>
          {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}
          
          <div className="form-group">
            <label className="form-label">Event Name *</label>
            <input type="text" className="form-input" value={eventName} onChange={e => setEventName(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Sport *</label>
            <select className="form-select" value={sportId} onChange={e => setSportId(Number(e.target.value))}>
              <option value="">Select a sport</option>
              {sports.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          
          <div className="form-group">
            <label className="form-label">Location *</label>
            <div style={{ border: '1px solid #ddd', padding: '10px', borderRadius: '4px', backgroundColor: '#f9f9f9' }}>
              {selectedLocation ? (
                <div style={{ marginBottom: '10px' }}>
                  <div style={{ fontWeight: 'bold' }}>{selectedLocation.name}</div>
                  <div style={{ fontSize: '12px', color: '#666' }}>{selectedLocation.formattedAddress}</div>
                </div>
              ) : (
                <div style={{ marginBottom: '10px', color: '#888', fontStyle: 'italic' }}>No location selected</div>
              )}
              <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => setShowLocationPicker(true)}>
                🗺️ {selectedLocation ? 'Change Location' : 'Pick Location on Map'}
              </button>
            </div>
          </div>

          <div className="form-group" style={{ display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <label className="form-label">Start Time *</label>
              <input type="datetime-local" className="form-input" value={startTime} onChange={e => setStartTime(e.target.value)} />
            </div>
            <div style={{ flex: 1 }}>
              <label className="form-label">End Time *</label>
              <input type="datetime-local" className="form-input" value={endTime} onChange={e => setEndTime(e.target.value)} />
            </div>
          </div>
          <div className="form-group" style={{ display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <label className="form-label">Duration (hrs)</label>
              <input type="number" className="form-input" value={duration} onChange={e => setDuration(Number(e.target.value))} />
            </div>
            <div style={{ flex: 1 }}>
              <label className="form-label">Max People</label>
              <input type="number" className="form-input" value={maxPeople} onChange={e => setMaxPeople(Number(e.target.value))} />
            </div>
            <div style={{ flex: 1 }}>
              <label className="form-label">Amount</label>
              <input type="number" className="form-input" value={amount} onChange={e => setAmount(Number(e.target.value))} />
            </div>
          </div>
          
          <div className="modal-actions">
            <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Creating...' : 'Create Event'}
            </button>
            <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          </div>
        </div>
      </div>

      {showLocationPicker && (
        <LocationPicker 
          onClose={() => setShowLocationPicker(false)}
          onLocationSelect={(loc) => {
            setSelectedLocation(loc);
            setShowLocationPicker(false);
          }}
        />
      )}
    </>,
    document.body
  );
};

export default CreateEventModal;
