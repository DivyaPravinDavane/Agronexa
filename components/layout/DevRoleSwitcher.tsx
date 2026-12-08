'use client';

import React, { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  Sparkles,
  ChevronUp,
  ChevronDown,
  AlertCircle,
  Store,
  LayoutDashboard,
  ShieldCheck,
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import type { UserRole } from '@/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const ROLES: { id: UserRole; label: string; route?: string }[] = [
  { id: 'visitor', label: 'Visitor', route: '/' },
  { id: 'customer', label: 'Customer', route: '/' },
  { id: 'agent', label: 'Agent', route: '/agent/dashboard' },
  { id: 'admin', label: 'Admin', route: '/admin/dashboard' },
];

export function DevRoleSwitcher() {
  const [expanded, setExpanded] = useState(false);
  const role = useAppStore((s) => s.role);
  const setRole = useAppStore((s) => s.setRole);
  const simulateError = useAppStore((s) => s.simulateError);
  const setSimulateError = useAppStore((s) => s.setSimulateError);
  const router = useRouter();
  const pathname = usePathname();

  const handleSelectRole = (next: UserRole, route?: string) => {
    setRole(next);
    toast.success(`Switched preview role to ${next.toUpperCase()}`);
    if (route) {
      if (next === 'agent' && !pathname.startsWith('/agent')) {
        router.push(route);
      } else if (next === 'admin' && !pathname.startsWith('/admin')) {
        router.push(route);
      } else if ((next === 'visitor' || next === 'customer') && (pathname.startsWith('/agent') || pathname.startsWith('/admin'))) {
        router.push(route);
      }
    }
  };

  return (
    <div className="fixed bottom-above-nav md:bottom-4 left-3 z-30">
      <div className="bg-ink-900/95 text-white rounded-2xl shadow-soft-lg border border-white/10 backdrop-blur-md overflow-hidden">
        {expanded && (
          <div className="p-3 border-b border-white/10 space-y-2.5 w-60">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
              <span>Preview Role</span>
              <span className="text-primary-300">Dev Mode</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleSelectRole(r.id, r.route)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors text-left',
                    role === r.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-white/10 text-gray-200 hover:bg-white/15'
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <div className="pt-1 border-t border-white/10 flex items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={() => router.push('/')}
                className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium"
              >
                <Store className="w-3 h-3" /> Store
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('agent');
                  router.push('/agent/dashboard');
                }}
                className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium"
              >
                <LayoutDashboard className="w-3 h-3" /> Agent
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('admin');
                  router.push('/admin/dashboard');
                }}
                className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-medium"
              >
                <ShieldCheck className="w-3 h-3" /> Admin
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setSimulateError(!simulateError);
                toast.info(
                  !simulateError
                    ? 'Error simulation ON — API calls will fail'
                    : 'Error simulation OFF — normal mode restored'
                );
              }}
              className={cn(
                'w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
                simulateError
                  ? 'bg-danger/90 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/15'
              )}
            >
              <span className="inline-flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                Simulate API Error
              </span>
              <span className="font-bold">{simulateError ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold hover:bg-white/5 transition-colors w-full"
        >
          <Sparkles className="w-3.5 h-3.5 text-primary-400" />
          <span>Role:</span>
          <span className="px-1.5 py-0.5 rounded bg-primary-600/90 text-white capitalize">
            {role}
          </span>
          {simulateError && (
            <span className="w-2 h-2 rounded-full bg-danger animate-pulse" />
          )}
          <span className="ml-auto text-gray-400">
            {expanded ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5" />
            )}
          </span>
        </button>
      </div>
    </div>
  );
}
