import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import DesktopSidebar from './DesktopSidebar';
import TopHeader from './TopHeader';
import MobileBottomNav from './MobileBottomNav';
import NotificationDrawer from './NotificationDrawer';
import DemoWalkthroughModal from './DemoWalkthroughModal';
import ToastViewport from '../common/Toast';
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

  const isHome = pathname === '/';

  return (
    <div className="min-h-screen bg-surface-canvas text-ink">
      <DesktopSidebar />

      <div className="lg:pl-[280px]">
        <div className="relative min-h-screen flex flex-col">
          {/* Shallower warm orange header band with cream sheet transition */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[196px] sm:h-[212px] bg-brand-header"
          >
            <div className="absolute inset-x-0 bottom-0 h-7 bg-surface-canvas rounded-t-sheet" />
          </div>

          <TopHeader />

          <main className="relative z-10 flex-1 w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pt-2.5 sm:pt-4 pb-28 lg:pb-12">
            {/* Home reveals balance and primary actions immediately; other routes enter with a short 8px rise */}
            <div key={pathname} className={isHome ? '' : 'animate-page-enter'}>
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      <MobileBottomNav />
      <NotificationDrawer />
      <DemoWalkthroughModal />
      <ToastViewport />

      <ReceiptModal
        transaction={activeReceiptModal}
        isOpen={Boolean(activeReceiptModal)}
        onClose={() => setActiveReceiptModal(null)}
      />
    </div>
  );
}
