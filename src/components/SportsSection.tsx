import React, { useEffect, useState } from 'react';
import { getSports, toggleSportStatus, type Sport } from '../api';
import AddSportModal from './AddSportModal';

const SportsSection: React.FC = () => {
  const [sports, setSports] = useState<Sport[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchSports = () => {
    setLoading(true);
    getSports()
      .then(data => {
        setSports(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch sports", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchSports();
  }, []);

  const handleToggle = async (id: number) => {
    try {
      await toggleSportStatus(id);
      fetchSports(); // Refresh list after toggle
    } catch (err) {
      console.error("Failed to toggle sport", err);
    }
  };

  return (
    <div className="section">
      <div className="section-header">
        <h2 className="section-title">Sports Categories</h2>
        <button className="add-btn" onClick={() => setIsModalOpen(true)}>+ Add Sport</button>
      </div>
      {loading ? (
        <div style={{ padding: '20px' }}>Loading sports...</div>
      ) : (
        <div className="sports-grid">
          {sports.map(sport => (
            <div className="sport-card" key={sport.id}>
              {sport.icon_url ? (
                <img src={sport.icon_url} alt={sport.name} className="sport-icon" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
              ) : (
                <div className="sport-icon">⚽</div>
              )}
              <div className="sport-name">{sport.name}</div>
              <div 
                className={`toggle-switch ${sport.isActive ? 'active' : ''}`}
                onClick={() => handleToggle(sport.id)}
                style={{ cursor: 'pointer' }}
              ></div>
            </div>
          ))}
        </div>
      )}
      <AddSportModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={() => {
          setIsModalOpen(false);
          fetchSports();
        }}
      />
    </div>
  );
};

export default SportsSection;
