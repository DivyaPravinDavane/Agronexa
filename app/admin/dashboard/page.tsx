'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  ShoppingBag,
  IndianRupee,
  Clock,
  Wallet,
  Package,
  Percent,
  BarChart3,
  Check,
  X,
  ArrowRight,
} from 'lucide-react';
import {
  Avatar,
  Button,
  Card,
  ErrorState,
  Skeleton,
  StatCard,
  StatusPill,
} from '@/components/ui';
import {
  PageTransition,
  ScaleOnHover,
  StaggerContainer,
  StaggerItem,
} from '@/components/motion';
import { getAdminDashboard, processAdminWithdrawal } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import { toast } from 'sonner';

const WeeklyAgentsBarChart = dynamic(
  () =>
    import('@/components/charts/AdminCharts').then(
      (m) => m.WeeklyAgentsBarChart
    ),
  { ssr: false, loading: () => <Skeleton className="h-[220px] rounded-xl" /> }
);

const OrdersVsCommissionLineChart = dynamic(
  () =>
    import('@/components/charts/AdminCharts').then(
      (m) => m.OrdersVsCommissionLineChart
    ),
  { ssr: false, loading: () => <Skeleton className="h-[220px] rounded-xl" /> }
);

const QUICK_ACTIONS = [
  { href: '/admin/agents', label: 'Manage Agents', icon: Users },
  { href: '/admin/products', label: 'Manage Products', icon: Package },
  { href: '/admin/orders', label: 'View Orders', icon: ShoppingBag },
  { href: '/admin/commissions', label: 'Commissions', icon: Percent },
  { href: '/admin/withdrawals', label: 'Withdrawals', icon: Wallet },
  { href: '/admin/reports', label: 'Reports', icon: BarChart3 },
];

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: getAdminDashboard,
  });

  const quickActionMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'Approved' | 'Rejected' }) =>
      processAdminWithdrawal(id, status, {
        remarks:
          status === 'Approved'
            ? 'Quick approved from Admin Dashboard'
            : 'Rejected from Admin Dashboard — requires review',
      }),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['admin-withdrawals'] });
      toast.success(`Withdrawal ${vars.status.toLowerCase()}`);
    },
  });

  if (isError) {
    return (
      <ErrorState
        message={(error as Error)?.message}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
              Admin Dashboard
            </h1>
            <p className="text-sm text-ink-600 mt-0.5">
              Platform-wide agents, sales volume, commissions &amp; payout queues
            </p>
          </div>
          <Link href="/admin/commissions">
            <Button size="sm" variant="soft">
              Configure Commission Rules
            </Button>
          </Link>
        </div>

        {/* StatCards Row (2-col on mobile!) */}
        {isLoading || !data ? (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : (
          <StaggerContainer className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            <StaggerItem>
              <StatCard
                label="Total Agents"
                value={data.stats.totalAgents}
                className="!p-3.5 sm:!p-5 gap-2.5 sm:gap-4"
                icon={<Users className="w-5 h-5" />}
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                label="Total Orders"
                value={data.stats.totalOrders}
                className="!p-3.5 sm:!p-5 gap-2.5 sm:gap-4"
                icon={<ShoppingBag className="w-5 h-5" />}
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                label="Total Revenue"
                value={data.stats.totalEarnings}
                currency
                className="!p-3.5 sm:!p-5 gap-2.5 sm:gap-4"
                icon={<IndianRupee className="w-5 h-5" />}
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                label="Payable"
                value={data.stats.commissionPayable}
                currency
                className="!p-3.5 sm:!p-5 gap-2.5 sm:gap-4"
                icon={<Wallet className="w-5 h-5" />}
              />
            </StaggerItem>
            <StaggerItem className="col-span-2 lg:col-span-1">
              <StatCard
                label="Pending Withdrawals"
                value={data.stats.pendingWithdrawalsAmount}
                currency
                tone="orange"
                sublabel={`${data.stats.pendingWithdrawalsCount} requests`}
                className="!p-3.5 sm:!p-5 gap-2.5 sm:gap-4"
                icon={<Clock className="w-5 h-5" />}
              />
            </StaggerItem>
          </StaggerContainer>
        )}

        {/* Quick Actions (2-column grid of >=56px tiles on mobile) */}
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-ink-900">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {QUICK_ACTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <ScaleOnHover key={item.href}>
                  <Link
                    href={item.href}
                    className="min-h-[60px] flex sm:flex-col items-center sm:justify-center text-left sm:text-center gap-3 sm:gap-2.5 rounded-2xl bg-white border border-border px-3.5 py-3 sm:p-4 shadow-soft hover:border-primary-300 transition-all h-full active:scale-95"
                  >
                    <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-primary-50 text-primary-700 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-ink-900 leading-tight">
                      {item.label}
                    </span>
                  </Link>
                </ScaleOnHover>
              );
            })}
          </div>
        </section>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card padding="lg" className="lg:col-span-5 space-y-3">
            <h2 className="text-base font-bold text-ink-900">
              New Agents Per Week
            </h2>
            {isLoading || !data ? (
              <Skeleton className="h-[220px] rounded-xl" />
            ) : (
              <WeeklyAgentsBarChart data={data.weeklyAgents} />
            )}
          </Card>

          <Card padding="lg" className="lg:col-span-7 space-y-3">
            <h2 className="text-base font-bold text-ink-900">
              Orders Value vs Commission Paid
            </h2>
            {isLoading || !data ? (
              <Skeleton className="h-[220px] rounded-xl" />
            ) : (
              <OrdersVsCommissionLineChart data={data.ordersVsCommission} />
            )}
          </Card>
        </div>

        {/* Bottom Tables: Top Agents Leaderboard + Recent Withdrawal Requests */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card padding="md" className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink-900">
                Top Agents Leaderboard
              </h2>
              <Link
                href="/admin/agents"
                className="inline-flex items-center gap-1 text-xs font-bold text-primary-700 hover:underline"
              >
                All Agents <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-border/70">
              {(data?.topAgents ?? []).map((agent, idx) => (
                <Link
                  key={agent.id}
                  href={`/admin/agents/${agent.id}`}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 hover:bg-primary-50/40 rounded-lg px-2 -mx-2 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 text-xs font-extrabold text-primary-700">
                      #{idx + 1}
                    </span>
                    <Avatar name={agent.name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink-900 truncate">
                        {agent.name}
                      </p>
                      <p className="text-xs text-ink-400">
                        {agent.code} • {agent.totalDownlines} downlines
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-primary-800 shrink-0">
                    {formatINR(agent.totalEarnings)}
                  </span>
                </Link>
              ))}
            </div>
          </Card>

          <Card padding="md" className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink-900">
                Recent Withdrawal Requests
              </h2>
              <Link
                href="/admin/withdrawals"
                className="inline-flex items-center gap-1 text-xs font-bold text-primary-700 hover:underline"
              >
                Process Queue <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-border/70">
              {(data?.recentWithdrawals ?? []).map((wd) => (
                <div
                  key={wd.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-ink-900">
                      {wd.agentName}{' '}
                      <span className="text-xs font-normal text-ink-400">
                        ({wd.agentCode})
                      </span>
                    </p>
                    <p className="text-xs text-ink-600">
                      <strong>{formatINR(wd.amount)}</strong> • {wd.payoutMethod}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {wd.status === 'Pending' ? (
                      <>
                        <Button
                          size="xs"
                          onClick={() =>
                            quickActionMutation.mutate({
                              id: wd.id,
                              status: 'Approved',
                            })
                          }
                          leftIcon={<Check className="w-3.5 h-3.5" />}
                        >
                          Approve
                        </Button>
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() =>
                            quickActionMutation.mutate({
                              id: wd.id,
                              status: 'Rejected',
                            })
                          }
                          className="!border-red-300 !text-danger hover:!bg-red-50"
                          leftIcon={<X className="w-3.5 h-3.5" />}
                        >
                          Reject
                        </Button>
                      </>
                    ) : (
                      <StatusPill status={wd.status} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
}
