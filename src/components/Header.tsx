import React from 'react';
import { auth } from '../firebase';

const Header: React.FC = () => {
  const handleLogout = async () => {
    try {
      await auth.signOut();
      localStorage.removeItem('adminToken');
      window.location.href = '/admin/login';
    } catch (err) {
      console.error('Logout failed', err);
    }
  };

  return (
    <div className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div className="branding" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '24px' }}>🛡️</span>
        <span style={{ fontSize: '20px', fontWeight: '700', color: '#1a202c' }}>Admin Dashboard</span>
      </div>
      
      <button 
        onClick={handleLogout}
        style={{
          padding: '8px 16px',
          background: '#fee2e2',
          color: '#ef4444',
          border: 'none',
          borderRadius: '8px',
          fontWeight: '600',
          cursor: 'pointer',
          transition: 'all 0.2s',
        }}
        onMouseOver={(e) => e.currentTarget.style.background = '#fecaca'}
        onMouseOut={(e) => e.currentTarget.style.background = '#fee2e2'}
      >
        Sign Out
      </button>
    </div>
  );
};

export default Header;
