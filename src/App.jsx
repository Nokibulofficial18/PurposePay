import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PurposePayProvider } from './context/PurposePayContext';
import AppShell from './components/layout/AppShell';
import HomeDashboard from './pages/HomeDashboard';
import AgentFinder from './pages/AgentFinder';
import SendMoney from './pages/SendMoney';
import PurposeCampaigns from './pages/PurposeCampaigns';
import TransparentLedger from './pages/TransparentLedger';
import ActivityHistory from './pages/ActivityHistory';
import ProfileSettings from './pages/ProfileSettings';

export default function App() {
  return (
    <PurposePayProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<HomeDashboard />} />
            <Route path="/agents" element={<AgentFinder />} />
            <Route path="/send" element={<SendMoney />} />
            <Route path="/campaigns" element={<PurposeCampaigns />} />
            <Route path="/campaigns/:campaignId" element={<PurposeCampaigns />} />
            <Route path="/ledger" element={<TransparentLedger />} />
            <Route path="/ledger/:campaignId" element={<TransparentLedger />} />
            <Route path="/activity" element={<ActivityHistory />} />
            <Route path="/profile" element={<ProfileSettings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PurposePayProvider>
  );
}
