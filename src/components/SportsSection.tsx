import React, { useEffect, useState } from 'react';
import { getSports, type Sport } from '../api';

const getSportFallbackIcon = (name: string) => {
  const lName = name.toLowerCase();
  if (lName.includes('football') || lName.includes('soccer')) return '⚽';
  if (lName.includes('badminton')) return '🏸';
  return '🏆'; // Generic fallback if needed
};

const SportIcon: React.FC<{ sport: Sport }> = ({ sport }) => {
  const [error, setError] = useState(!sport.icon_url);

  if (error) {
    return <div className="sport-icon" style={{ fontSize: '24px' }}>{getSportFallbackIcon(sport.name)}</div>;
  }

  return (
    <img 
      src={sport.icon_url} 
      alt={sport.name} 
      className="sport-icon" 
      style={{ width: '24px', height: '24px', objectFit: 'contain' }}
      onError={() => setError(true)}
    />
  );
};

const SportsSection: React.FC = () => {
  const [sports, setSports] = useState<Sport[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="section">
      <div className="section-header">
        <h2 className="section-title">Sports Categories</h2>
      </div>
      {loading ? (
        <div style={{ padding: '20px' }}>Loading sports...</div>
      ) : (
        <div className="sports-grid">
          {sports.map(sport => (
            <div className="sport-card" key={sport.id}>
              <SportIcon sport={sport} />
              <div className="sport-name">{sport.name}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SportsSection;
