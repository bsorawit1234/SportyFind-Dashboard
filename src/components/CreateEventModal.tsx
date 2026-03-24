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
  const [visibilityId] = useState<number>(1); // Always public for admin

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

  // Pricing
  const [pricingModel, setPricingModel] = useState<'hybrid' | 'split'>('hybrid');
  const [amount, setAmount] = useState<number | ''>(0);
  const [amountPerGame, setAmountPerGame] = useState<number | ''>(0);
  const [courtHour, setCourtHour] = useState<number | ''>(1);
  const [shuttleUsed, setShuttleUsed] = useState<number | ''>(0);

  // Bank (optional)
  const [showBank, setShowBank] = useState(false);
  const [bankName, setBankName] = useState('');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [promptpayNumber, setPromptpayNumber] = useState('');

  const [sports, setSports] = useState<Sport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedSport = sports.find(s => s.id === sportId);
  const isFootball = selectedSport?.name?.toLowerCase().includes('football') ||
                     selectedSport?.name?.toLowerCase().includes('soccer');

  useEffect(() => {
    if (isOpen) getSports().then(setSports).catch(console.error);
  }, [isOpen]);

  const toggleTag = (tag: string, list: string[], setter: (v: string[]) => void) => {
    setter(list.includes(tag) ? list.filter(t => t !== tag) : [...list, tag]);
  };

  const resetForm = () => {
    setEventName(''); setSportId(''); setDescription(''); setStartTime('');
    setDuration(60); setMaxPeople(10); setSelectedLocation(null);
    setLevelTags([]); setAdditionalTags([]);
    setPricingModel('hybrid'); setAmount(0); setAmountPerGame(0);
    setCourtHour(1); setShuttleUsed(0);
    setBankName(''); setBankAccountNumber(''); setAccountName('');
    setPromptpayNumber(''); setShowBank(false); setError(null);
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
      const payload: any = {
        event_name: eventName,
        sport_type_id: Number(sportId),
        visibility_id: visibilityId,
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
        pricing_model: pricingModel,
        amount: Number(amount),
        amount_per_game: Number(amountPerGame),
        court_hour: Number(courtHour),
        shuttle_used: Number(shuttleUsed),
      };
      if (showBank) {
        if (bankName) payload.bank_name = bankName;
        if (bankAccountNumber) payload.bank_account_number = bankAccountNumber;
        if (accountName) payload.account_name = accountName;
        if (promptpayNumber) payload.promptpay_number = promptpayNumber;
      }
      await createEvent(payload);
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
              <div style={{ display: 'flex', gap: '12px', marginBottom: '14px' }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Sport *</label>
                  <select style={inputStyle} value={sportId} onChange={e => setSportId(Number(e.target.value))}>
                    <option value="">Select a sport</option>
                    {sports.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Visibility</label>
                  <select style={inputStyle} value={visibilityId} disabled>
                    <option value={1}>Public</option>
                    <option value={2}>Private</option>
                  </select>
                </div>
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

            {/* Section: Pricing */}
            <div style={sectionStyle}>
              <div style={sectionTitleStyle}>Pricing</div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                {(['hybrid', 'split'] as const).map(m => (
                  <button key={m} onClick={() => setPricingModel(m)} style={{
                    flex: 1, padding: '10px', borderRadius: '10px', border: '2px solid',
                    borderColor: pricingModel === m ? '#6366f1' : '#e2e8f0',
                    background: pricingModel === m ? '#ede9fe' : 'white',
                    color: pricingModel === m ? '#4f46e5' : '#718096',
                    fontWeight: '700', cursor: 'pointer', fontSize: '13px',
                  }}>
                    {m === 'hybrid' ? '⚖️ Equal (Hybrid)' : '✂️ Custom (Split)'}
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>{isFootball ? 'Pitch Fee (฿)' : 'Court Fee (฿)'}</label>
                  <input style={inputStyle} type="number" min="0" value={amount} onChange={e => setAmount(Number(e.target.value))} />
                </div>
                <div>
                  <label style={labelStyle}>Hours Booked</label>
                  <input style={inputStyle} type="number" min="1" value={courtHour} onChange={e => setCourtHour(Number(e.target.value))} />
                </div>
                {!isFootball && (
                  <>
                    <div>
                      <label style={labelStyle}>Price/Shuttle (฿)</label>
                      <input style={inputStyle} type="number" min="0" value={amountPerGame} onChange={e => setAmountPerGame(Number(e.target.value))} />
                    </div>
                    <div>
                      <label style={labelStyle}>Shuttles Used</label>
                      <input style={inputStyle} type="number" min="0" value={shuttleUsed} onChange={e => setShuttleUsed(Number(e.target.value))} />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Section: Bank Info (Optional) */}
            <div style={sectionStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={sectionTitleStyle}>Payment Info (Optional)</div>
                <button onClick={() => setShowBank(v => !v)} style={{ fontSize: '12px', color: '#6366f1', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '600' }}>
                  {showBank ? '▲ Hide' : '▼ Add'}
                </button>
              </div>
              {showBank && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={labelStyle}>Bank Name</label>
                    <input style={inputStyle} type="text" placeholder="e.g. Kasikorn" value={bankName} onChange={e => setBankName(e.target.value)} />
                  </div>
                  <div>
                    <label style={labelStyle}>Account Number</label>
                    <input style={inputStyle} type="text" value={bankAccountNumber} onChange={e => setBankAccountNumber(e.target.value)} />
                  </div>
                  <div>
                    <label style={labelStyle}>Account Name</label>
                    <input style={inputStyle} type="text" value={accountName} onChange={e => setAccountName(e.target.value)} />
                  </div>
                  <div>
                    <label style={labelStyle}>PromptPay Number</label>
                    <input style={inputStyle} type="text" value={promptpayNumber} onChange={e => setPromptpayNumber(e.target.value)} />
                  </div>
                </div>
              )}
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
