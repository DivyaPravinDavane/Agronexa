'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserRole } from '@/types';

interface FlyingDot {
  id: number;
  x: number;
  y: number;
}

interface AppState {
  role: UserRole;
  simulateError: boolean;
  becomeAgentModalOpen: boolean;
  flyingDots: FlyingDot[];
  cartBadgePulse: number;
  setRole: (role: UserRole) => void;
  setSimulateError: (val: boolean) => void;
  setBecomeAgentModalOpen: (open: boolean) => void;
  triggerFlyingDot: (x: number, y: number) => void;
  clearFlyingDot: (id: number) => void;
  bumpCartPulse: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      role: 'agent',
      simulateError: false,
      becomeAgentModalOpen: false,
      flyingDots: [],
      cartBadgePulse: 0,
      setRole: (role) => set({ role }),
      setSimulateError: (simulateError) => set({ simulateError }),
      setBecomeAgentModalOpen: (becomeAgentModalOpen) =>
        set({ becomeAgentModalOpen }),
      triggerFlyingDot: (x, y) =>
        set((state) => ({
          flyingDots: [...state.flyingDots, { id: Date.now() + Math.random(), x, y }],
          cartBadgePulse: state.cartBadgePulse + 1,
        })),
      clearFlyingDot: (id) =>
        set((state) => ({
          flyingDots: state.flyingDots.filter((d) => d.id !== id),
        })),
      bumpCartPulse: () =>
        set((state) => ({ cartBadgePulse: state.cartBadgePulse + 1 })),
    }),
    {
      name: 'agrinexxa-app-state',
      partialize: (state) => ({
        role: state.role,
        simulateError: state.simulateError,
      }),
    }
  )
);
