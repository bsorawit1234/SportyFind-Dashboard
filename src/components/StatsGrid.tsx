import React, { useEffect, useState } from 'react';
import { getStats, type DashboardStats } from '../api';

const StatsGrid: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getStats()
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch stats", err);
        setError('Failed to load stats');
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="stats-grid" style={{ padding: '20px' }}>Loading stats...</div>;
  if (error) return <div className="stats-grid" style={{ padding: '20px', color: 'red' }}>{error}</div>;
  if (!stats) return null;

  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-label">Total Users</div>
        <div className="stat-value">{stats.totalUsers.count}</div>
        <div className={`stat-change ${!stats.totalUsers.isPositive ? 'negative' : ''}`}>
          {stats.totalUsers.isPositive ? '📈' : '📉'} {stats.totalUsers.trendLabel}
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Active Events</div>
        <div className="stat-value">{stats.activeEvents.count}</div>
        <div className={`stat-change ${!stats.activeEvents.isPositive ? 'negative' : ''}`}>
          {stats.activeEvents.isPositive ? '📈' : '⏱️'} {stats.activeEvents.trendLabel}
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Reported Users</div>
        <div className="stat-value">{stats.reportedUsers.count}</div>
        <div className={`stat-change ${!stats.reportedUsers.isPositive ? 'negative' : ''}`}>
          {!stats.reportedUsers.isPositive ? '⚠️' : '📈'} {stats.reportedUsers.trendLabel}
        </div>
      </div>
    </div>
  );
};

export default StatsGrid;
