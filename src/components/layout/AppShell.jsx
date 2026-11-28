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

/*
 * Flow-aware orange header + rounded cream sheet:
 * - On Home, the orange header extends slightly deeper so the dark Personal Balance card bridges the curve.
 * - On subpages, the cream sheet begins cleanly right below TopHeader so the orange-to-cream seam never cuts through headings or wrapped subtitles on 360px–390px phones.
 */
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
  const isWideRoute = pathname === '/campaigns' || pathname === '/agents';

  return (
    <div className="min-h-screen bg-surface-canvas text-ink">
      <DesktopSidebar />

      <div className="lg:pl-[280px]">
        <div className="relative min-h-screen flex flex-col">
          {/* Flow-based warm orange header band */}
          <div
            className={`relative bg-brand-header ${
              isHome ? 'pb-14 sm:pb-16' : 'pb-8 sm:pb-9'
            }`}
          >
            <TopHeader />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-surface-canvas rounded-t-sheet"
            />
          </div>

          <main
            className={`relative z-10 flex-1 w-full ${
              isWideRoute
                ? 'px-4 sm:px-6 lg:pl-[28px] lg:pr-[40px]'
                : 'max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8'
            } pb-safe-main lg:pb-12 ${
              isHome ? '-mt-11 sm:-mt-12' : 'pt-0.5 sm:pt-1'
            }`}
          >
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
