import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { createEvent, getSports, type Sport } from '../api';
import LocationPicker from './LocationPicker';

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const LEVEL_TAGS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'hard', label: 'Advanced' },
  { value: 'insane', label: 'Pro' },
];

const ADDITIONAL_TAGS = [
  { value: 'competitive', label: 'Competitive' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'training', label: 'Training' },
  { value: 'tournament', label: 'Tournament' },
];

const sectionStyle: React.CSSProperties = {
  borderTop: '1px solid #e2e8f0',
  marginTop: '20px',
  paddingTop: '20px',
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: '13px',
  fontWeight: '700',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  color: '#6366f1',
  marginBottom: '16px',
};

const tagBtnStyle = (active: boolean): React.CSSProperties => ({
  padding: '6px 14px',
  borderRadius: '20px',
  border: '2px solid',
  borderColor: active ? '#6366f1' : '#e2e8f0',
  background: active ? '#ede9fe' : 'white',
  color: active ? '#4f46e5' : '#718096',
  fontWeight: '600',
  fontSize: '13px',
  cursor: 'pointer',
  transition: 'all 0.2s',
});

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  border: '2px solid #e2e8f0',
  borderRadius: '10px',
  fontSize: '14px',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s',
  outline: 'none',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '6px',
  color: '#4a5568',
  fontWeight: '600',
  fontSize: '13px',
};

const CreateEventModal: React.FC<CreateEventModalProps> = ({ isOpen, onClose, onSuccess }) => {
  // Basic
  const [eventName, setEventName] = useState('');
  const [sportId, setSportId] = useState<number | ''>('');
  const [description, setDescription] = useState('');

  // Time
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState<number | ''>(60);

  // Participants
  const [maxPeople, setMaxPeople] = useState<number | ''>(10);

  // Location
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{
    name: string; latitude: number; longitude: number; formattedAddress: string;
  } | null>(null);

  // Tags
  const [levelTags, setLevelTags] = useState<string[]>([]);
  const [additionalTags, setAdditionalTags] = useState<string[]>([]);

  const [sports, setSports] = useState<Sport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) getSports().then(setSports).catch(console.error);
  }, [isOpen]);

  const toggleTag = (tag: string, list: string[], setter: (v: string[]) => void) => {
    setter(list.includes(tag) ? list.filter(t => t !== tag) : [...list, tag]);
  };

  const resetForm = () => {
    setEventName(''); setSportId(''); setDescription(''); setStartTime('');
    setDuration(60); setMaxPeople(10); setSelectedLocation(null);
    setLevelTags([]); setAdditionalTags([]); setError(null);
  };

  const handleClose = () => { resetForm(); onClose(); };

  const handleSubmit = async () => {
    if (!eventName || !sportId || !startTime || !selectedLocation) {
      setError('Please fill in all required fields (*)');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await createEvent({
        event_name: eventName,
        sport_type_id: Number(sportId),
        visibility_id: 1,
        starttime: new Date(startTime).toISOString(),
        duration: Number(duration),
        max_people: Number(maxPeople),
        description,
        location: {
          name: selectedLocation.name,
          latitude: selectedLocation.latitude,
          longitude: selectedLocation.longitude,
        },
        level_tag: levelTags,
        additional_tag: additionalTags,
        amount: 0,
      } as any);
      resetForm();
      onSuccess();
    } catch (err: any) {
      console.error(err);
      if (err?.response?.status === 409) {
        const conflict = err.response.data?.data?.conflictEvent;
        setError(`Time conflict! This overlaps with "${conflict?.eventName || 'another event'}" (${conflict ? new Date(conflict.starttime).toLocaleString() : ''})`);
      } else {
        setError(err?.response?.data?.message || 'Failed to create event.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <>
      {!showLocationPicker && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000, padding: '20px',
          }}
          onClick={(e) => e.target === e.currentTarget && handleClose()}
        >
          <div style={{
            background: 'white', borderRadius: '20px', width: '100%', maxWidth: '560px',
            maxHeight: '90vh', overflowY: 'auto', padding: '32px',
            boxShadow: '0 24px 64px rgba(0,0,0,0.2)',
          }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#1a202c' }}>Create Event</h2>
              <button onClick={handleClose} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#718096' }}>✕</button>
            </div>

            {error && (
              <div style={{ background: '#fff5f5', color: '#c53030', padding: '12px 16px', borderRadius: '10px', marginBottom: '16px', fontSize: '13px', border: '1px solid #fed7d7' }}>
                {error}
              </div>
            )}

            {/* Section: Basic Info */}
            <div>
              <div style={sectionTitleStyle}>Basic Info</div>
              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>Event Name *</label>
                <input style={inputStyle} type="text" placeholder="e.g. Sunday Morning Badminton" value={eventName} onChange={e => setEventName(e.target.value)} />
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>Sport *</label>
                <select style={inputStyle} value={sportId} onChange={e => setSportId(Number(e.target.value))}>
                  <option value="">Select a sport</option>
                  {sports.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>Description</label>
                <textarea style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }} placeholder="Describe your event..." value={description} onChange={e => setDescription(e.target.value)} />
              </div>
            </div>

            {/* Section: Location */}
            <div style={sectionStyle}>
              <div style={sectionTitleStyle}>Location</div>
              <div style={{ border: '2px solid #e2e8f0', borderRadius: '12px', padding: '14px', background: '#f7fafc' }}>
                {selectedLocation ? (
                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ fontWeight: '700', color: '#1a202c' }}>📍 {selectedLocation.name}</div>
                    <div style={{ fontSize: '12px', color: '#718096', marginTop: '2px' }}>{selectedLocation.formattedAddress}</div>
                  </div>
                ) : (
                  <div style={{ color: '#a0aec0', fontSize: '14px', marginBottom: '10px', fontStyle: 'italic' }}>No location selected yet *</div>
                )}
                <button
                  onClick={() => setShowLocationPicker(true)}
                  style={{ width: '100%', padding: '10px', background: 'white', border: '2px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', fontWeight: '600', color: '#4a5568', fontSize: '14px' }}
                >
                  🗺️ {selectedLocation ? 'Change Location' : 'Pick on Map'}
                </button>
              </div>
            </div>

            {/* Section: Time */}
            <div style={sectionStyle}>
              <div style={sectionTitleStyle}>Schedule</div>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '14px' }}>
                <div style={{ flex: 2 }}>
                  <label style={labelStyle}>Start Time *</label>
                  <input style={inputStyle} type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Duration (min)</label>
                  <input style={inputStyle} type="number" min="1" value={duration} onChange={e => setDuration(Number(e.target.value))} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Max Players</label>
                  <input style={inputStyle} type="number" min="1" value={maxPeople} onChange={e => setMaxPeople(Number(e.target.value))} />
                </div>
              </div>
            </div>

            {/* Section: Tags */}
            <div style={sectionStyle}>
              <div style={sectionTitleStyle}>Tags</div>
              <div style={{ marginBottom: '14px' }}>
                <label style={labelStyle}>Skill Level</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {LEVEL_TAGS.map(t => (
                    <button key={t.value} style={tagBtnStyle(levelTags.includes(t.value))} onClick={() => toggleTag(t.value, levelTags, setLevelTags)}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={labelStyle}>Additional Tags</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {ADDITIONAL_TAGS.map(t => (
                    <button key={t.value} style={tagBtnStyle(additionalTags.includes(t.value))} onClick={() => toggleTag(t.value, additionalTags, setAdditionalTags)}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Free event notice */}
            <div style={sectionStyle}>
              <div style={{ background: '#f0fff4', border: '1px solid #9ae6b4', borderRadius: '10px', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '20px' }}>🎉</span>
                <div>
                  <div style={{ fontWeight: '700', color: '#276749', fontSize: '13px' }}>Admin Events Are Always Free</div>
                  <div style={{ fontSize: '12px', color: '#48bb78', marginTop: '2px' }}>Participants will not be charged. Amount is automatically set to ฿0.</div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '28px' }}>
              <button onClick={handleClose} disabled={loading} style={{
                flex: 1, padding: '14px', background: 'white', border: '2px solid #e2e8f0',
                borderRadius: '12px', fontWeight: '600', cursor: 'pointer', color: '#718096', fontSize: '15px',
              }}>
                Cancel
              </button>
              <button onClick={handleSubmit} disabled={loading} style={{
                flex: 2, padding: '14px',
                background: loading ? '#a5b4fc' : 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                border: 'none', borderRadius: '12px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer',
                color: 'white', fontSize: '15px', boxShadow: '0 4px 12px rgba(99,102,241,0.3)',
              }}>
                {loading ? 'Creating...' : '+ Create Event'}
              </button>
            </div>
          </div>
        </div>
      )}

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
