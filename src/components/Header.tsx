import React from 'react';

const Header: React.FC = () => {
  return (
    <div className="header">
      <div className="branding" style={{ marginRight: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '24px' }}>🛡️</span>
        <span style={{ fontSize: '20px', fontWeight: '700', color: '#1a202c' }}>Admin</span>
      </div>
      <div className="search-bar">
        <input type="text" className="search-input" placeholder="Search..." />
      </div>
      <div className="header-icons">
        <button className="icon-btn">🔔</button>
        <button className="icon-btn">⚙️</button>
        <button className="icon-btn">👤</button>
      </div>
    </div>
  );
};

export default Header;
