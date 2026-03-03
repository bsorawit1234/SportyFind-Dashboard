import React from 'react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  const navItems = [
    { label: 'Dashboard', icon: '📊' },
    { label: 'User Management', icon: '👥' },
    { label: 'Events', icon: '📅' },
    { label: 'Sports Categories', icon: '⚽' },
    { label: 'Reports', icon: '📈' },
  ];

  return (
    <div className="sidebar">
      <div className="logo">🛡️ Admin</div>
      {navItems.map((item) => (
        <div
          key={item.label}
          className={`nav-item ${activeTab === item.label ? 'active' : ''}`}
          onClick={() => onTabChange(item.label)}
        >
          <span className="nav-icon">{item.icon}</span>
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
};

export default Sidebar;
