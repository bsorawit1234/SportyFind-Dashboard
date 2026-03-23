import React, { useEffect, useState } from 'react';
import { getReportedUsers, banUser, dismissReport, unbanUser, type Report } from '../api';

const ReportedUsersTable: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'PENDING' | 'ALL'>('PENDING');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 5;

  const fetchReports = () => {
    setLoading(true);
    getReportedUsers({
      search: search || undefined,
      status: filterStatus,
      page: currentPage,
      limit
    })
      .then(res => {
        setReports(res.data);
        setTotalPages(res.totalPages || 1);
        setCurrentPage(res.page || 1);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch reports", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReports();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, filterStatus, currentPage]);

  const handleBan = async (id: string) => {
    if (!window.confirm("Are you sure you want to ban this user?")) return;
    try {
      await banUser(id);
      fetchReports();
    } catch (err) {
      console.error("Failed to ban user", err);
    }
  };

  const handleDismiss = async (id: string) => {
    try {
      await dismissReport(id);
      fetchReports();
    } catch (err) {
      console.error("Failed to dismiss report", err);
    }
  };

  const handleUnban = async (userId: string) => {
    if (!window.confirm("Are you sure you want to unban this user?")) return;
    try {
      await unbanUser(userId);
      fetchReports();
    } catch (err) {
      console.error("Failed to unban user", err);
    }
  };

  return (
    <div className="section">
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="section-title">Reported Users</h2>
        <div style={{ display: 'flex', gap: '12px' }}>
          <select 
            className="form-select" 
            style={{ width: '160px', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '10px' }} 
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value as any);
              setCurrentPage(1);
            }}
          >
            <option value="PENDING">Pending Only</option>
            <option value="ALL">All Reports</option>
          </select>
          <input 
            type="text" 
            placeholder="Search reports by name..." 
            className="form-input"
            style={{ width: '250px' }}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
      </div>
      <div className="table-container">
        {loading ? (
          <div style={{ padding: '20px' }}>Loading reports...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Reporter</th>
                <th>Date</th>
                <th>Severity</th>
                <th>Reason</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report.id}>
                  <td>{report.reported_user?.user_profile?.firstname} {report.reported_user?.user_profile?.lastname}</td>
                  <td>{report.reporter?.user_profile?.firstname} {report.reporter?.user_profile?.lastname}</td>
                  <td>{new Date(report.created_at).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge ${report.severity.toLowerCase()}`}>
                      {report.severity}
                    </span>
                  </td>
                  <td>{report.reason}</td>
                  <td>
                    {report.status === 'PENDING' ? (
                      <>
                        <button className="action-btn delete" onClick={() => handleBan(report.id)} style={{ marginRight: '8px' }}>Ban</button>
                        <button className="action-btn dismiss" onClick={() => handleDismiss(report.id)}>Dismiss</button>
                      </>
                    ) : report.status === 'BANNED' || report.reported_user?.is_banned ? (
                      <>
                        <button className="action-btn" onClick={() => handleUnban(report.reported_user.id)} style={{ background: '#48bb78', color: '#fff', marginRight: '8px' }}>Unban</button>
                        <span className="badge" style={{ background: '#e2e8f0', color: '#4a5568' }}>{report.status}</span>
                      </>
                    ) : (
                      <span className="badge" style={{ background: '#e2e8f0', color: '#4a5568' }}>{report.status}</span>
                    )}
                  </td>
                </tr>
              ))}
              {reports.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '20px' }}>No reports found</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '15px', gap: '15px' }}>
          <button 
            className="action-btn" 
            style={{ background: '#e2e8f0', color: '#4a5568', padding: '8px 12px' }}
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span style={{ fontSize: '14px', color: '#4a5568' }}>Page {currentPage} of {totalPages}</span>
          <button 
            className="action-btn" 
            style={{ background: '#e2e8f0', color: '#4a5568', padding: '8px 12px' }}
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default ReportedUsersTable;
