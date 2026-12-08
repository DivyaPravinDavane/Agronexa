'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { User } from 'lucide-react';
import { Tooltip, Skeleton } from '@/components/ui';
import { getNetworkOverview } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';

export function MiniReferralTree() {
  const { data, isLoading } = useQuery({
    queryKey: ['agent-network'],
    queryFn: getNetworkOverview,
  });

  if (isLoading) {
    return <Skeleton className="h-56 w-full rounded-xl" />;
  }

  const allNodes = data?.nodes ?? [];
  const l1Nodes = allNodes.filter((n) => n.level === 1).slice(0, 3);

  return (
    <div className="flex flex-col items-center justify-between h-full pt-1 select-none w-full">
      {/* Root "You" pill */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="inline-flex items-center gap-2 rounded-full bg-primary-100/90 border border-primary-200 pl-1.5 pr-4 py-1"
      >
        <span className="w-7 h-7 rounded-full bg-primary-700 text-white flex items-center justify-center shadow-sm">
          <User className="w-4 h-4" />
        </span>
        <span className="text-sm font-bold text-primary-900">You</span>
      </motion.div>

      {/* Elbow connector */}
      <div className="w-full max-w-[330px] relative h-7">
        <div className="absolute left-1/2 top-0 h-3.5 w-px bg-primary-300 -translate-x-1/2" />
        <div className="absolute left-[16.66%] right-[16.66%] top-3.5 h-px bg-primary-300" />
        <div className="absolute left-[16.66%] top-3.5 h-3.5 w-px bg-primary-300" />
        <div className="absolute left-1/2 top-3.5 h-3.5 w-px bg-primary-300 -translate-x-1/2" />
        <div className="absolute right-[16.66%] top-3.5 h-3.5 w-px bg-primary-300" />
      </div>

      {/* 3 Level 1 columns, each with up to 3 Level 2 nodes */}
      <div className="grid grid-cols-3 gap-2 w-full max-w-[360px]">
        {l1Nodes.map((l1, idx) => {
          const children = allNodes
            .filter((n) => n.parentId === l1.id)
            .slice(0, 3);

          return (
            <motion.div
              key={l1.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.08 }}
              className="flex flex-col items-center"
            >
              <Tooltip
                content={
                  <div className="space-y-0.5 text-left">
                    <p className="font-bold">{l1.name}</p>
                    <p className="text-[11px] text-gray-300">
                      Joined {l1.joinedDate}
                    </p>
                    <p className="text-[11px] text-primary-300 font-semibold">
                      Earned you {formatINR(l1.earningsForYou)}
                    </p>
                  </div>
                }
              >
                <button
                  type="button"
                  className="w-9 h-9 rounded-full bg-primary-50 border border-primary-200 text-primary-700 flex items-center justify-center hover:bg-primary-700 hover:text-white transition-colors"
                >
                  <User className="w-4 h-4" />
                </button>
              </Tooltip>

              <span className="mt-1 px-2.5 py-0.5 rounded-full bg-primary-50 text-[11px] font-semibold text-primary-800">
                Level 1
              </span>

              {/* Connector down to L2 */}
              <div className="w-16 relative h-4">
                <div className="absolute left-1/2 top-0 h-2 w-px bg-primary-200 -translate-x-1/2" />
                <div className="absolute left-1 right-1 top-2 h-px bg-primary-200" />
                <div className="absolute left-1 top-2 h-2 w-px bg-primary-200" />
                <div className="absolute left-1/2 top-2 h-2 w-px bg-primary-200 -translate-x-1/2" />
                <div className="absolute right-1 top-2 h-2 w-px bg-primary-200" />
              </div>

              <div className="flex items-center justify-center gap-1.5 min-h-[24px]">
                {children.map((l2) => (
                  <Tooltip
                    key={l2.id}
                    content={
                      <div className="space-y-0.5 text-left">
                        <p className="font-bold">{l2.name} (L2)</p>
                        <p className="text-[11px] text-gray-300">
                          Joined {l2.joinedDate}
                        </p>
                        <p className="text-[11px] text-primary-300 font-semibold">
                          Earned you {formatINR(l2.earningsForYou)}
                        </p>
                      </div>
                    }
                  >
                    <button
                      type="button"
                      className="w-6 h-6 rounded-full bg-primary-100/90 text-primary-700 flex items-center justify-center hover:bg-primary-600 hover:text-white transition-colors"
                    >
                      <User className="w-3 h-3" />
                    </button>
                  </Tooltip>
                ))}
              </div>
              <span className="text-[11px] font-medium text-ink-600 mt-1">
                Level 2
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Footer Pill */}
      <div className="mt-4 px-4 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-xs font-semibold text-primary-800">
        ... and more up to 10 levels
      </div>
    </div>
  );
}
