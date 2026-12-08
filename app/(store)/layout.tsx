import React from 'react';
import { StoreHeader } from '@/components/layout/StoreHeader';
import { StoreFooter } from '@/components/layout/StoreFooter';
import { LeafWatermark } from '@/components/ui';

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-canvas relative">
      <StoreHeader />
      <main className="flex-1 relative">
        {children}
        <LeafWatermark className="fixed bottom-0 right-0 w-64 h-56 -z-0 opacity-70" />
      </main>
      <StoreFooter />
    </div>
  );
}
