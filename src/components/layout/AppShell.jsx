import React, { useEffect } from 'react';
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
 * Quiet Graphite + Warm Off-White Application Shell:
 * - Fixed 248px graphite left sidebar on desktop; fluid workspace with 24–32px gutters.
 * - Compact 56px warm off-white top bar with hairline bottom border (no oversized orange gradient).
 * - Single visible "Demo data" label lives cleanly in the shell.
 */
export default function AppShell() {
  const { language, activeReceiptModal, setActiveReceiptModal } = usePurposePay();

  useEffect(() => {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = language;
    }
  }, [language]);

  return (
    <div className="min-h-screen bg-surface-canvas text-ink">
      <DesktopSidebar />

      <div className="lg:pl-[248px]">
        <div className="relative min-h-screen flex flex-col">
          <TopHeader />

          <main className="relative z-10 flex-1 w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-6 pb-safe-main lg:pb-12">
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
