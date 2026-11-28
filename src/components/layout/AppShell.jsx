import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import DesktopSidebar from './DesktopSidebar';
import TopHeader from './TopHeader';
import MobileBottomNav from './MobileBottomNav';
import NotificationDrawer from './NotificationDrawer';
import ToastViewport from '../common/Toast';
import DemoBanner from '../common/DemoBanner';
import ReceiptModal from '../wallet/ReceiptModal';
import { usePurposePay } from '../../context/PurposePayContext';

export default function AppShell() {
  const { pathname } = useLocation();
  const { language, activeReceiptModal, setActiveReceiptModal } = usePurposePay();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  useEffect(() => {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = language;
    }
  }, [language]);

  return (
    <div className="min-h-screen bg-surface-canvas text-ink">
      <DesktopSidebar />

      <div className="lg:pl-[288px]">
        <div className="relative min-h-screen flex flex-col">
          {/* Orange gradient header band with the cream sheet's rounded top edge (design: Home / Groups frames) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[340px] sm:h-[360px] bg-brand-header"
          >
            <div className="absolute inset-x-0 bottom-0 h-8 bg-surface-canvas rounded-t-sheet" />
          </div>

          <TopHeader />

          {/* Mobile Demo Strip */}
          <div className="sm:hidden px-4 pt-1 relative z-10">
            <DemoBanner compact className="w-full justify-center" />
          </div>

          <main className="relative z-10 flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-32 lg:pb-12">
            <Outlet />
          </main>
        </div>
      </div>

      <MobileBottomNav />
      <NotificationDrawer />
      <ToastViewport />

      <ReceiptModal
        transaction={activeReceiptModal}
        isOpen={Boolean(activeReceiptModal)}
        onClose={() => setActiveReceiptModal(null)}
      />
    </div>
  );
}
