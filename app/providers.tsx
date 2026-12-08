'use client';

import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'sonner';
import { useAppStore } from '@/stores/useAppStore';
import { DevRoleSwitcher } from '@/components/layout/DevRoleSwitcher';
import { BecomeAgentModal } from '@/components/store/BecomeAgentModal';

function FlyingCartDots() {
  const flyingDots = useAppStore((s) => s.flyingDots);
  const clearFlyingDot = useAppStore((s) => s.clearFlyingDot);

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      <AnimatePresence>
        {flyingDots.map((dot) => {
          const targetX =
            typeof window !== 'undefined' ? window.innerWidth - 90 : 300;
          return (
            <motion.span
              key={dot.id}
              initial={{ x: dot.x, y: dot.y, scale: 1, opacity: 1 }}
              animate={{ x: targetX, y: 26, scale: 0.45, opacity: 0.25 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              onAnimationComplete={() => clearFlyingDot(dot.id)}
              className="fixed w-4 h-4 rounded-full bg-primary-600 shadow-md ring-4 ring-primary-200"
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: false,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        {children}
        <FlyingCartDots />
        <BecomeAgentModal />
        <DevRoleSwitcher />
        <Toaster
          position="top-right"
          richColors
          toastOptions={{
            className: 'rounded-xl border border-border font-sans',
          }}
        />
      </MotionConfig>
    </QueryClientProvider>
  );
}
