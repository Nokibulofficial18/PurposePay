import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import DesktopSidebar from './DesktopSidebar';
import TopHeader from './TopHeader';
import MobileBottomNav from './MobileBottomNav';
import NotificationDrawer from './NotificationDrawer';
import DemoWalkthroughModal from './DemoWalkthroughModal';
import ToastViewport from '../common/Toast';
import ReceiptModal from '../wallet/ReceiptModal';
import { AnimatedRouteStage } from '../common/MotionPrimitives';
import { usePurposePay } from '../../context/PurposePayContext';

/*
 * Persistent Shell + Unified Responsive Edges + Interruptible Route Stage:
 * - DesktopSidebar and TopHeader stay mounted and stationary across all navigation.
 * - Common edges across every route: 40px side padding after the 268px desktop sidebar (16px on mobile, 24px on sm).
 * - On Home, the orange header extends slightly deeper so the dark Personal Balance card bridges the curve.
 */
export default function AppShell() {
  const { pathname } = useLocation();
  const { language, activeReceiptModal, setActiveReceiptModal } = usePurposePay();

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
          {/* Persistent warm orange header band */}
          <div
            className={`relative bg-brand-header transition-[padding] duration-state ease-out ${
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
            className={`relative z-10 flex-1 w-full px-4 sm:px-6 lg:pl-[28px] lg:pr-[40px] pb-safe-main lg:pb-12 ${
              isHome ? '-mt-11 sm:-mt-12' : 'pt-0.5 sm:pt-1'
            }`}
          >
            <AnimatedRouteStage />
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
