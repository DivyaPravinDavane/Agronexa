'use client';

import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Download,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Receipt,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Drawer,
  EmptyState,
  ErrorState,
  Pagination,
  Select,
  Skeleton,
  StatusPill,
  Table,
  Tabs,
  type TableColumn,
} from '@/components/ui';
import { CountUp, PageTransition } from '@/components/motion';
import { getEarnings } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import { exportToCsv } from '@/lib/utils';
import type { CommissionTransaction, CommissionType } from '@/types';
import { toast } from 'sonner';

const PAGE_SIZE = 7;

export default function AgentEarningsPage() {
  const [commType, setCommType] = useState<CommissionType>('order');
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAllLevels, setShowAllLevels] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedTxn, setSelectedTxn] = useState<CommissionTransaction | null>(
    null
  );

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['agent-earnings', commType],
    queryFn: () => getEarnings(commType),
  });

  const filteredTxns = useMemo(() => {
    const list = data?.allTransactions ?? [];
    return list.filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      return true;
    });
  }, [data, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTxns.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedTxns = filteredTxns.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const visibleLevels = showAllLevels
    ? data?.breakdown ?? []
    : (data?.breakdown ?? []).slice(0, 3);
  const maxLevelAmt = Math.max(
    1,
    ...(data?.breakdown ?? []).map((b) => b.amount)
  );

  const handleExport = () => {
    if (!filteredTxns.length) return;
    exportToCsv(
      `agronexa-earnings-${commType}.csv`,
      filteredTxns.map((t) => ({
        Date: t.date,
        Type: t.typeLabel,
        Level: `L${t.level}`,
        SourceUser: t.sourceUser,
        OrderNo: t.orderNo ?? '-',
        BaseAmount: t.baseAmount,
        Rate: t.rateUsed,
        AmountINR: t.amount,
        Status: t.status,
      }))
    );
    toast.success('Earnings CSV exported!');
  };

  const columns: TableColumn<CommissionTransaction>[] = [
    {
      key: 'date',
      header: 'Date',
      render: (r) => <span className="text-ink-600">{r.date}</span>,
    },
    {
      key: 'type',
      header: 'Type',
      render: (r) => (
        <div>
          <p className="font-semibold text-ink-900">{r.typeLabel}</p>
          <p className="text-xs text-ink-400">
            Level {r.level} • {r.sourceUser}
          </p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (r) => (
        <span
          className={
            r.amount >= 0
              ? 'font-extrabold text-primary-800'
              : 'font-extrabold text-danger'
          }
        >
          {r.amount >= 0 ? `+${formatINR(r.amount)}` : formatINR(r.amount)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      render: (r) => <StatusPill status={r.status} />,
    },
  ];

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
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
              Earnings
            </h1>
            <p className="text-sm text-ink-600 mt-0.5">
              Detailed commission ledger by order, registration, and downline level
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-32">
              <Select
                aria-label="Reporting period"
                value={period}
                onChange={(e) =>
                  setPeriod(e.target.value as 'daily' | 'weekly' | 'monthly')
                }
                options={[
                  { label: 'Daily', value: 'daily' },
                  { label: 'Weekly', value: 'weekly' },
                  { label: 'Monthly', value: 'monthly' },
                ]}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              leftIcon={<Download className="w-4 h-4" />}
            >
              Export CSV
            </Button>
          </div>
        </div>

        {/* Order Commission | Registration Commission Animated Pill Tabs */}
        <Tabs
          layoutId="earningsTypeTab"
          activeId={commType}
          onChange={(id) => setCommType(id as CommissionType)}
          items={[
            { id: 'order', label: 'Order Commission' },
            { id: 'registration', label: 'Registration Commission' },
          ]}
        />

        {isLoading || !data ? (
          <div className="space-y-4">
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-52 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={commType}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-6"
            >
              {/* Summary Hero Card (matches screenshot) */}
              <Card
                padding="lg"
                className="bg-gradient-to-r from-primary-50/90 via-white to-primary-50/40 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center"
              >
                <div>
                  <p className="text-3xl sm:text-4xl font-extrabold text-primary-900 tabular-nums">
                    <CountUp value={data.totalEarnings} currency />
                  </p>
                  <p className="text-sm font-semibold text-ink-600 mt-1">
                    Total Earnings ({commType === 'order' ? 'Orders' : 'Registrations'}:{' '}
                    <span className="text-primary-800">
                      {formatINR(data.typeTotal)}
                    </span>
                    )
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5 sm:border-l sm:border-border sm:pl-6">
                  <div>
                    <p className="text-xs font-semibold text-ink-600 uppercase">
                      This Month ({period})
                    </p>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-2xl font-extrabold text-ink-900">
                        {formatINR(data.overallThisMonth)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-xs font-bold text-success">
                        <TrendingUp className="w-3.5 h-3.5" /> ↑
                        {data.growthPercent}%
                      </span>
                    </div>
                  </div>
                  {/* Tiny green bar-chart icon matching screenshot */}
                  <div className="flex items-end gap-1.5 h-11" aria-hidden="true">
                    <span className="w-2.5 h-5 rounded-t bg-primary-300" />
                    <span className="w-2.5 h-7 rounded-t bg-primary-500" />
                    <span className="w-2.5 h-11 rounded-t bg-primary-700" />
                  </div>
                </div>
              </Card>

              {/* Level Breakdown with Horizontal Bar Chart */}
              <Card padding="lg" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base sm:text-lg font-bold text-ink-900">
                    Level Breakdown
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAllLevels((s) => !s)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary-700 hover:underline"
                  >
                    {showAllLevels ? (
                      <>
                        Show top 3 <ChevronUp className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        Show all 10 levels <ChevronDown className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-3">
                  {visibleLevels.map((row) => {
                    const widthPct = Math.max(
                      4,
                      Math.round((row.amount / maxLevelAmt) * 100)
                    );
                    return (
                      <div key={row.level} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-ink-900">
                              Level {row.level}
                            </span>
                            <Badge variant="neutral" className="text-[11px]">
                              {row.rate} • {row.count} txns
                            </Badge>
                          </div>
                          <span className="font-extrabold text-primary-800 tabular-nums">
                            {formatINR(row.amount)}
                          </span>
                        </div>
                        <div className="h-2.5 rounded-full bg-primary-50 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${widthPct}%` }}
                            transition={{ duration: 0.45 }}
                            className="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-700"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* Transactions Table */}
              <Card padding="md" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base sm:text-lg font-bold text-ink-900">
                    Transactions
                  </h2>
                  <div className="flex items-center gap-2">
                    <div className="w-36">
                      <Select
                        aria-label="Filter transaction status"
                        value={statusFilter}
                        onChange={(e) => {
                          setStatusFilter(e.target.value);
                          setPage(1);
                        }}
                        options={[
                          { label: 'All Status', value: 'All' },
                          { label: 'Credited', value: 'Credited' },
                          { label: 'On Hold', value: 'On Hold' },
                          { label: 'Reversed', value: 'Reversed' },
                        ]}
                      />
                    </div>
                  </div>
                </div>

                {paginatedTxns.length === 0 ? (
                  <EmptyState
                    title="No commission transactions found"
                    description="Try selecting a different status filter."
                    actionLabel="Clear Filter"
                    onAction={() => setStatusFilter('All')}
                  />
                ) : (
                  <>
                    <Table
                      columns={columns}
                      data={paginatedTxns}
                      onRowClick={(row) => setSelectedTxn(row)}
                    />
                    <Pagination
                      page={currentPage}
                      totalPages={totalPages}
                      onPageChange={setPage}
                    />
                  </>
                )}
              </Card>
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Transaction Detail Drawer */}
      <Drawer
        open={Boolean(selectedTxn)}
        onClose={() => setSelectedTxn(null)}
        title={
          <span className="inline-flex items-center gap-2">
            <Receipt className="w-5 h-5 text-primary-700" /> Commission Detail
          </span>
        }
      >
        {selectedTxn && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-primary-50 border border-primary-200 p-5 text-center">
              <p className="text-xs font-semibold uppercase text-primary-700">
                {selectedTxn.typeLabel}
              </p>
              <p
                className={`text-3xl font-extrabold mt-1 ${
                  selectedTxn.amount >= 0 ? 'text-primary-900' : 'text-danger'
                }`}
              >
                {selectedTxn.amount >= 0
                  ? `+${formatINR(selectedTxn.amount)}`
                  : formatINR(selectedTxn.amount)}
              </p>
              <div className="mt-2">
                <StatusPill status={selectedTxn.status} />
              </div>
            </div>

            <div className="space-y-3 text-sm">
              {[
                ['Date', selectedTxn.date],
                ['Order Reference', selectedTxn.orderNo ?? 'N/A (Registration)'],
                ['Downline Member', selectedTxn.sourceUser],
                ['Network Level', `Level ${selectedTxn.level}`],
                ['Commissionable Base', formatINR(selectedTxn.baseAmount)],
                ['Rate Snapshot Used', selectedTxn.rateUsed],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-center justify-between py-2 border-b border-border/70"
                >
                  <span className="text-ink-600">{k}</span>
                  <span className="font-bold text-ink-900">{v}</span>
                </div>
              ))}
            </div>

            {selectedTxn.note && (
              <div className="rounded-xl bg-canvas border border-border p-3.5 text-xs text-ink-600">
                <p className="font-bold text-ink-900 mb-1">Ledger Note</p>
                {selectedTxn.note}
              </div>
            )}
          </div>
        )}
      </Drawer>
    </PageTransition>
  );
}
