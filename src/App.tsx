import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AppLayout from './components/Layout';
import Dashboard from './pages/Dashboard';
import MessagePool from './pages/MessagePool';
import Listings from './pages/Listings';
import ContactLogs from './pages/ContactLogs';
import Scraping from './pages/Scraping';
import WhatsApp from './pages/WhatsApp';
import CronJobs from './pages/CronJobs';

const App: React.FC = () => {
  return (
    <Router>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/messages" element={<MessagePool />} />
          <Route path="/listings" element={<Listings />} />
          <Route path="/contacts" element={<ContactLogs />} />
          <Route path="/scraping" element={<Scraping />} />
          <Route path="/whatsapp" element={<WhatsApp />} />
          <Route path="/cron-jobs" element={<CronJobs />} />
        </Routes>
      </AppLayout>
    </Router>
  );
};

export default App;
