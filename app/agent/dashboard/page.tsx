'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Wallet,
  Trophy,
  Users,
  Clock,
  TrendingUp,
  Network,
  Link2,
  UserPlus,
  ArrowRight,
  Award,
  MousePointerClick,
  Activity,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CopyButton,
  ErrorState,
  ProgressBar,
  Select,
  Skeleton,
  StatCard,
} from '@/components/ui';
import {
  FadeUp,
  PageTransition,
  StaggerContainer,
  StaggerItem,
} from '@/components/motion';
import { MiniReferralTree } from '@/components/agent/MiniReferralTree';
import { InviteAgentModal } from '@/components/agent/InviteAgentModal';
import { getAgentSummary, getEarningsChart } from '@/lib/fakeApi';
import type { EarningsRange } from '@/types';

const EarningsAreaChart = dynamic(
  () => import('@/components/charts/EarningsAreaChart'),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[240px] rounded-xl" />,
  }
);

export default function AgentDashboardPage() {
  const [range, setRange] = useState<EarningsRange>('6m');
  const [inviteOpen, setInviteOpen] = useState(false);

  const {
    data: summaryRes,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['agent-summary'],
    queryFn: getAgentSummary,
  });

  const { data: chartData = [], isLoading: chartLoading } = useQuery({
    queryKey: ['agent-earnings-chart', range],
    queryFn: () => getEarningsChart(range),
  });

  if (isError) {
    return (
      <ErrorState
        message={(error as Error)?.message}
        onRetry={() => refetch()}
      />
    );
  }

  const summary = summaryRes?.summary;
  const recentActivity = summaryRes?.recentActivity ?? [];
  const remainingForBadge = summary
    ? Math.max(0, summary.milestoneTarget - summary.milestoneCurrent)
    : 2;

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header Row (matches Image 1 exactly) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-[30px] font-extrabold text-ink-900 tracking-tight">
              Agent Dashboard
            </h1>
            <p className="text-sm text-ink-600 mt-0.5 font-medium">
              Share &bull; Refer &bull; Earn
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full bg-primary-50 border border-primary-200 px-4 py-2 text-sm font-bold text-primary-900 shadow-soft">
            <span>Welcome back, {summary?.firstName ?? 'Divya'}!</span>
            <span className="inline-block origin-[70%_70%] animate-wave">👋</span>
          </div>
        </div>

        {/* Row of 4 StatCards (2x2 Grid on Mobile!) */}
        {isLoading || !summary ? (
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : (
          <StaggerContainer className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
            <StaggerItem>
              <StatCard
                label="Available Balance"
                value={summary.availableBalance}
                currency
                className="!p-3.5 sm:!p-5 gap-2.5 sm:gap-4"
                icon={<Wallet className="w-5 h-5 sm:w-6 sm:h-6" />}
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                label="Total Earnings"
                value={summary.totalEarnings}
                currency
                className="!p-3.5 sm:!p-5 gap-2.5 sm:gap-4"
                icon={<Trophy className="w-5 h-5 sm:w-6 sm:h-6" />}
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                label="Active Downlines"
                value={summary.activeDownlines}
                className="!p-3.5 sm:!p-5 gap-2.5 sm:gap-4"
                icon={<Users className="w-5 h-5 sm:w-6 sm:h-6" />}
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                label="Pending Payout"
                value={summary.pendingWithdrawal}
                currency
                tone="orange"
                className="!p-3.5 sm:!p-5 gap-2.5 sm:gap-4"
                icon={<Clock className="w-5 h-5 sm:w-6 sm:h-6" />}
              />
            </StaggerItem>
          </StaggerContainer>
        )}

        {/* Two-Column Row: Earnings Overview + Your Referral Network */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Earnings Overview */}
          <Card padding="md" className="sm:p-6 lg:col-span-7 flex flex-col justify-between min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-primary-50 text-primary-700 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </span>
                <h2 className="text-base sm:text-lg font-bold text-ink-900">
                  Your Earnings Overview
                </h2>
              </div>
              <div className="w-full sm:w-40">
                <Select
                  aria-label="Earnings timeframe"
                  value={range}
                  onChange={(e) => setRange(e.target.value as EarningsRange)}
                  options={[
                    { label: 'Last 30 Days', value: '30d' },
                    { label: 'Last 3 Months', value: '3m' },
                    { label: 'Last 6 Months', value: '6m' },
                    { label: 'Last 12 Months', value: '12m' },
                  ]}
                />
              </div>
            </div>

            {chartLoading ? (
              <Skeleton className="h-[200px] sm:h-[240px] rounded-xl" />
            ) : (
              <EarningsAreaChart data={chartData} />
            )}
          </Card>

          {/* Right: Your Referral Network Mini Tree (horizontally scrollable inside card) */}
          <Card padding="md" className="sm:p-6 lg:col-span-5 flex flex-col min-w-0">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-primary-50 text-primary-700 flex items-center justify-center shrink-0">
                  <Network className="w-4 h-4" />
                </span>
                <h2 className="text-base sm:text-lg font-bold text-ink-900">
                  Your Referral Network
                </h2>
              </div>
              <Link
                href="/agent/network"
                className="text-xs font-bold text-primary-700 hover:underline shrink-0"
              >
                Full Tree →
              </Link>
            </div>
            <div className="flex-1 overflow-x-auto hide-scrollbar py-1">
              <div className="min-w-[290px] flex items-center justify-center">
                <MiniReferralTree />
              </div>
            </div>
            <Link href="/agent/network" className="mt-4 lg:hidden">
              <Button variant="soft" fullWidth size="sm">
                View Full Network
              </Button>
            </Link>
          </Card>
        </div>

        {/* Bottom Action Row: Share Your Store Link + Invite New Agents */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
          <Card padding="md" className="lg:col-span-7 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary-100/80 text-primary-700 flex items-center justify-center shrink-0">
              <Link2 className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0 space-y-2.5">
              <div>
                <h2 className="text-base font-bold text-ink-900">
                  Share Your Store Link
                </h2>
                <p className="text-xs text-ink-600">
                  Invite customers and agents
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  readOnly
                  value={summary?.referralLink ?? 'https://agronexa.in/ref/divya'}
                  aria-label="Your referral store link"
                  className="flex-1 h-12 sm:h-11 rounded-xl border border-border bg-canvas px-3.5 text-sm font-medium text-ink-900 select-all"
                />
                <CopyButton
                  text={summary?.referralLink ?? 'https://agronexa.in/ref/divya'}
                  label="Copy Link"
                  copiedLabel="Copied ✓"
                  className="w-full sm:w-auto h-12 sm:h-11"
                />
              </div>
            </div>
          </Card>

          <Card padding="md" className="lg:col-span-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-primary-100/80 text-primary-700 flex items-center justify-center shrink-0">
                <UserPlus className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-ink-900">
                  Invite New Agents
                </h2>
                <p className="text-xs text-ink-600">
                  Grow your network and earn more
                </p>
              </div>
            </div>
            <Button
              onClick={() => setInviteOpen(true)}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="w-full sm:w-auto h-12 sm:h-11 shrink-0"
            >
              Invite Now
            </Button>
          </Card>
        </div>

        {/* Below-the-fold polish: Referral Code + Clicks Sparkline + Milestone + Recent Activity */}
        <FadeUp className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Milestone + Code + Link Clicks Sparkline */}
          <div className="lg:col-span-5 space-y-4">
            <Card padding="md" className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-accent-orange" />
                  <h3 className="text-sm font-bold text-ink-900">
                    Silver Agent Milestone
                  </h3>
                </div>
                <Badge variant="amber">
                  {summary?.milestoneCurrent ?? 48}/{summary?.milestoneTarget ?? 50}
                </Badge>
              </div>
              <p className="text-xs text-ink-600">
                Recruit <strong>{remainingForBadge} more agents</strong> to unlock
                the <strong>{summary?.milestoneBadge ?? 'Silver'} badge</strong>{' '}
                and priority payout badge!
              </p>
              <ProgressBar
                value={summary?.milestoneCurrent ?? 48}
                max={summary?.milestoneTarget ?? 50}
              />
            </Card>

            <Card padding="md" className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-ink-600">
                    Your Referral Code
                  </p>
                  <p className="text-lg font-extrabold text-primary-900 tracking-wide">
                    {summary?.referralCode ?? 'DIVYA1023'}
                  </p>
                </div>
                <CopyButton
                  text={summary?.referralCode ?? 'DIVYA1023'}
                  label="Copy Code"
                  variant="soft"
                  size="sm"
                />
              </div>
              <div className="pt-3 border-t border-border flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-ink-400 flex items-center gap-1">
                    <MousePointerClick className="w-3.5 h-3.5 text-primary-600" />
                    Shared Link Clicks (30d)
                  </p>
                  <p className="text-xl font-extrabold text-ink-900 mt-0.5">
                    {summary?.linkClicks ?? 342}
                  </p>
                </div>
                {/* Mini SVG sparkline */}
                <svg viewBox="0 0 120 36" className="w-28 h-9" aria-hidden="true">
                  <polyline
                    fill="none"
                    stroke="#1F8A3E"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={(summary?.clickSparkline ?? [22, 28, 34, 41, 49, 61, 72])
                      .map((v, i, arr) => {
                        const x = (i / (arr.length - 1)) * 114 + 3;
                        const y = 33 - (v / 80) * 28;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                </svg>
              </div>
            </Card>
          </div>

          {/* Right: Recent Activity Feed */}
          <Card padding="md" className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink-900 flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary-700" /> Recent Activity
              </h3>
              <Link
                href="/agent/earnings"
                className="text-xs font-semibold text-primary-700 hover:underline"
              >
                View Earnings →
              </Link>
            </div>
            <div className="divide-y divide-border/70">
              {recentActivity.map((act) => (
                <div
                  key={act.id}
                  className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-medium text-ink-900">{act.text}</p>
                    <p className="text-xs text-ink-400 mt-0.5">{act.time}</p>
                  </div>
                  <Badge variant={act.badge === 'Pending' ? 'amber' : 'green'}>
                    {act.badge}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </FadeUp>
      </div>

      <InviteAgentModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        referralLink={summary?.referralLink}
        referralCode={summary?.referralCode}
      />
    </PageTransition>
  );
}
