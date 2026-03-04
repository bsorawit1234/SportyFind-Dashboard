import React from 'react';
import Header from '../components/Header';
import StatsGrid from '../components/StatsGrid';
import SportsSection from '../components/SportsSection';
import ReportedUsersTable from '../components/ReportedUsersTable';
import EventsTable from '../components/EventsTable';

const Dashboard: React.FC = () => {
  return (
    <div className="container">
      <div className="main-content">
        <Header />
        <StatsGrid />
        <SportsSection />
        <ReportedUsersTable />
        <EventsTable />
      </div>
    </div>
  );
};

export default Dashboard;
