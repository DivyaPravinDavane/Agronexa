'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { useQuery } from '@tanstack/react-query';
import { Download, Calendar } from 'lucide-react';
import {
  Button,
  Card,
  ErrorState,
  Select,
  Skeleton,
  Table,
  Tabs,
} from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { getAdminAgents, getAdminDashboard, getAdminWithdrawals } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import { exportToCsv } from '@/lib/utils';
import { toast } from 'sonner';

const OrdersVsCommissionLineChart = dynamic(
  () =>
    import('@/components/charts/AdminCharts').then(
      (m) => m.OrdersVsCommissionLineChart
    ),
  { ssr: false, loading: () => <Skeleton className="h-[220px] rounded-xl" /> }
);

export default function AdminReportsPage() {
  const [reportTab, setReportTab] = useState('commissions');
  const [dateRange, setDateRange] = useState('last_6_months');

  const { data: dash, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-reports-dash'],
    queryFn: getAdminDashboard,
  });
  const { data: agents = [] } = useQuery({
    queryKey: ['admin-agents'],
    queryFn: getAdminAgents,
  });
  const { data: wdRes } = useQuery({
    queryKey: ['admin-withdrawals'],
    queryFn: getAdminWithdrawals,
  });

  const handleExport = () => {
    if (reportTab === 'agents') {
      exportToCsv(
        'report-agent-performance.csv',
        agents.map((a) => ({
          Agent: a.name,
          Code: a.code,
          Downlines: a.totalDownlines,
          Orders: a.personalOrders,
          TotalEarnings: a.totalEarnings,
        }))
      );
    } else if (reportTab === 'payouts') {
      exportToCsv(
        'report-payouts.csv',
        (wdRes?.withdrawals ?? []).map((w) => ({
          Agent: w.agentName,
          Date: w.date,
          Amount: w.amount,
          Net: w.netAmount,
          Status: w.status,
          UTR: w.txnReference ?? '',
        }))
      );
    } else {
      exportToCsv(
        'report-commissions.csv',
        (dash?.ordersVsCommission ?? []).map((r) => ({
          Month: r.month,
          OrderGMV: r.ordersValue,
          CommissionPaid: r.commission,
        }))
      );
    }
    toast.success('Report exported to CSV');
  };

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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
              Reports &amp; Analytics
            </h1>
            <p className="text-sm text-ink-600 mt-0.5">
              Exportable commission summaries, agent leaderboard metrics, and payout reconciliation
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-44">
              <Select
                aria-label="Date range"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                options={[
                  { label: 'Last 30 Days', value: 'last_30_days' },
                  { label: 'Last 3 Months', value: 'last_3_months' },
                  { label: 'Last 6 Months', value: 'last_6_months' },
                  { label: 'FY 2026–27', value: 'fy_2026' },
                ]}
              />
            </div>
            <Button
              size="sm"
              leftIcon={<Download className="w-4 h-4" />}
              onClick={handleExport}
            >
              Export CSV
            </Button>
          </div>
        </div>

        <Tabs
          layoutId="adminReportsTab"
          activeId={reportTab}
          onChange={setReportTab}
          items={[
            { id: 'commissions', label: 'Commission Report' },
            { id: 'agents', label: 'Agent Performance' },
            { id: 'payouts', label: 'Payouts Report' },
          ]}
        />

        {isLoading || !dash ? (
          <Skeleton className="h-72 rounded-2xl" />
        ) : (
          <div className="space-y-6">
            <Card padding="lg" className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-ink-900">
                  Order GMV vs Multi-Level Commission Trend
                </h2>
                <span className="inline-flex items-center gap-1 text-xs text-ink-400">
                  <Calendar className="w-3.5 h-3.5" /> {dateRange.replace(/_/g, ' ')}
                </span>
              </div>
              <OrdersVsCommissionLineChart data={dash.ordersVsCommission} />
            </Card>

            {reportTab === 'commissions' && (
              <Card padding="md">
                <Table
                  data={dash.ordersVsCommission.map((m) => ({
                    id: m.month,
                    ...m,
                    ratio: `${((m.commission / m.ordersValue) * 100).toFixed(1)}%`,
                  }))}
                  columns={[
                    { key: 'month', header: 'Month', render: (r) => <strong>{r.month} 2026</strong> },
                    {
                      key: 'gmv',
                      header: 'Commissionable Order GMV',
                      align: 'right',
                      render: (r) => formatINR(r.ordersValue),
                    },
                    {
                      key: 'comm',
                      header: 'Commission Accrued',
                      align: 'right',
                      render: (r) => (
                        <strong className="text-primary-800">
                          {formatINR(r.commission)}
                        </strong>
                      ),
                    },
                    { key: 'ratio', header: 'Effective Rate', align: 'right', render: (r) => r.ratio },
                  ]}
                />
              </Card>
            )}

            {reportTab === 'agents' && (
              <Card padding="md">
                <Table
                  data={agents.slice(0, 10)}
                  columns={[
                    { key: 'name', header: 'Agent', render: (r) => <strong>{r.name}</strong> },
                    { key: 'code', header: 'Code', render: (r) => r.code },
                    { key: 'downlines', header: 'Downlines', align: 'right', render: (r) => r.totalDownlines },
                    { key: 'orders', header: 'Orders', align: 'right', render: (r) => r.personalOrders },
                    {
                      key: 'earnings',
                      header: 'Total Earned',
                      align: 'right',
                      render: (r) => (
                        <strong className="text-primary-800">
                          {formatINR(r.totalEarnings)}
                        </strong>
                      ),
                    },
                  ]}
                />
              </Card>
            )}

            {reportTab === 'payouts' && (
              <Card padding="md">
                <Table
                  data={wdRes?.withdrawals ?? []}
                  columns={[
                    { key: 'date', header: 'Date', render: (r) => r.date },
                    { key: 'agent', header: 'Agent', render: (r) => <strong>{r.agentName}</strong> },
                    { key: 'amount', header: 'Gross', align: 'right', render: (r) => formatINR(r.amount) },
                    { key: 'net', header: 'Net Paid', align: 'right', render: (r) => <strong>{formatINR(r.netAmount)}</strong> },
                    { key: 'utr', header: 'UTR Ref', align: 'right', render: (r) => r.txnReference ?? '—' },
                  ]}
                />
              </Card>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
