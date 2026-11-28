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
    <div className="min-h-screen bg-canvas ambient-canvas text-ink-primary flex flex-col lg:pl-[264px] relative">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 subtle-dot-matrix opacity-45 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />

      <DesktopSidebar />
      <TopHeader />

      {/* Mobile Demo Strip */}
      <div className="sm:hidden px-4 pt-3 relative z-10">
        <DemoBanner compact className="w-full justify-center" />
      </div>

      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-28 lg:pb-12">
        <div key={pathname} className="animate-fade-up">
          <Outlet />
        </div>
      </main>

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
