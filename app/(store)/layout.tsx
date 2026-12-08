import React from 'react';
import { StoreHeader } from '@/components/layout/StoreHeader';
import { StoreFooter } from '@/components/layout/StoreFooter';
import { BottomTabBar } from '@/components/layout/BottomTabBar';
import { LeafWatermark } from '@/components/ui';

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh-screen flex flex-col bg-canvas relative pb-mobile-nav md:pb-0">
      <StoreHeader />
      <main className="flex-1 relative min-w-0">
        {children}
        <LeafWatermark className="fixed bottom-0 right-0 w-56 h-48 sm:w-64 sm:h-56 pointer-events-none opacity-60 -z-0" />
      </main>
      <StoreFooter />
      <BottomTabBar />
    </div>
  );
}
