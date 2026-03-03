import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { createSport } from '../api';

interface AddSportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const AddSportModal: React.FC<AddSportModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [name, setName] = useState('');
  const [iconUrl, setIconUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError('Name is required');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await createSport({ name, icon_url: iconUrl });
      setName('');
      setIconUrl('');
      onSuccess();
    } catch (err) {
      console.error(err);
      setError('Failed to create sport');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="modal" id="addSportModal">
      <div className="modal-content">
        <h2 className="modal-title">Add Sport</h2>
        {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}
        <div className="form-group">
          <label className="form-label">Name</label>
          <input 
            type="text" 
            className="form-input" 
            placeholder="Sport name" 
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Icon URL</label>
          <input 
            type="text" 
            className="form-input" 
            placeholder="https://example.com/icon.png" 
            value={iconUrl}
            onChange={(e) => setIconUrl(e.target.value)}
          />
        </div>
        <div className="modal-actions">
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Adding...' : 'Add Sport'}
          </button>
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default AddSportModal;
