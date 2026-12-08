'use client';

import React, { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Download,
  CheckCircle2,
  XCircle,
  Sliders,
} from 'lucide-react';
import {
  Button,
  Card,
  Checkbox,
  Drawer,
  ErrorState,
  Input,
  Skeleton,
  StatusPill,
  Tabs,
  Textarea,
} from '@/components/ui';
import { PageTransition } from '@/components/motion';
import {
  getAdminWithdrawals,
  processAdminWithdrawal,
  updateWithdrawalLimits,
} from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import { exportToCsv } from '@/lib/utils';
import type { Withdrawal } from '@/types';
import { toast } from 'sonner';

export default function AdminWithdrawalsPage() {
  const queryClient = useQueryClient();
  const [statusTab, setStatusTab] = useState('All');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeWd, setActiveWd] = useState<Withdrawal | null>(null);
  const [utrInput, setUtrInput] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [minLimit, setMinLimit] = useState(500);
  const [maxLimit, setMaxLimit] = useState(25000);
  const [feePercent, setFeePercent] = useState(2);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-withdrawals'],
    queryFn: getAdminWithdrawals,
  });

  const withdrawals = useMemo(() => data?.withdrawals ?? [], [data]);

  const counts = useMemo(
    () => ({
      All: withdrawals.length,
      Pending: withdrawals.filter((w) => w.status === 'Pending').length,
      Approved: withdrawals.filter((w) => w.status === 'Approved').length,
      Paid: withdrawals.filter((w) => w.status === 'Paid').length,
      Rejected: withdrawals.filter((w) => w.status === 'Rejected').length,
    }),
    [withdrawals]
  );

  const filtered = useMemo(
    () =>
      statusTab === 'All'
        ? withdrawals
        : withdrawals.filter((w) => w.status === statusTab),
    [withdrawals, statusTab]
  );

  const processMutation = useMutation({
    mutationFn: ({
      id,
      status,
      txnReference,
      remarks,
    }: {
      id: string;
      status: Withdrawal['status'];
      txnReference?: string;
      remarks?: string;
    }) => processAdminWithdrawal(id, status, { txnReference, remarks }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin-withdrawals'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      setActiveWd(updated);
      setUtrInput('');
      setRejectReason('');
      toast.success(`Request marked ${updated.status}`);
    },
  });

  const limitsMutation = useMutation({
    mutationFn: () =>
      updateWithdrawalLimits({ min: minLimit, max: maxLimit, feePercent }),
    onSuccess: () => toast.success('Withdrawal limits updated'),
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleExportBatch = () => {
    const targetRows = selectedIds.length
      ? withdrawals.filter((w) => selectedIds.includes(w.id))
      : filtered;
    exportToCsv(
      'agronexa-payout-batch.csv',
      targetRows.map((w) => ({
        RequestId: w.id,
        AgentName: w.agentName,
        AgentCode: w.agentCode,
        Date: w.date,
        GrossAmount: w.amount,
        Fee: w.fee,
        NetPayable: w.netAmount,
        PayoutDetails: w.payoutMethod,
        Status: w.status,
        UTR: w.txnReference ?? '',
      }))
    );
    toast.success(`Exported ${targetRows.length} payout records to CSV`);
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
              Withdrawal Requests
            </h1>
            <p className="text-sm text-ink-600 mt-0.5">
              Review agent payout details, mark paid with UTR reference, or export bank batch CSV
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportBatch}
            leftIcon={<Download className="w-4 h-4" />}
          >
            Export Payout Batch CSV ({selectedIds.length || filtered.length})
          </Button>
        </div>

        <Tabs
          layoutId="adminWithdrawalsTab"
          activeId={statusTab}
          onChange={setStatusTab}
          items={[
            { id: 'All', label: 'All', count: counts.All },
            { id: 'Pending', label: 'Pending', count: counts.Pending },
            { id: 'Approved', label: 'Approved', count: counts.Approved },
            { id: 'Paid', label: 'Paid', count: counts.Paid },
            { id: 'Rejected', label: 'Rejected', count: counts.Rejected },
          ]}
        />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Requests Table */}
          <Card padding="md" className="xl:col-span-8 space-y-3">
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16 rounded-xl" />
                ))}
              </div>
            ) : (
              <div className="divide-y divide-border/80">
                {filtered.map((wd) => (
                  <div
                    key={wd.id}
                    onClick={() => setActiveWd(wd)}
                    className="py-3.5 first:pt-1 last:pb-1 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-primary-50/40 rounded-xl px-2 -mx-2 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={selectedIds.includes(wd.id)}
                          onChange={() => toggleSelect(wd.id)}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-ink-900">
                          {wd.agentName}{' '}
                          <span className="text-xs font-mono text-ink-400">
                            ({wd.agentCode})
                          </span>
                        </p>
                        <p className="text-xs text-ink-600 truncate">
                          {wd.payoutMethod} • Requested {wd.date}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 ml-auto">
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-primary-900">
                          {formatINR(wd.amount)}
                        </p>
                        <p className="text-[11px] text-ink-400">
                          Net {formatINR(wd.netAmount)}
                        </p>
                      </div>
                      <StatusPill status={wd.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Limits Configuration Card (WD-01) */}
          <Card padding="lg" className="xl:col-span-4 space-y-4">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-primary-700" />
              <h2 className="text-base font-bold text-ink-900">
                Payout Limits &amp; Fee
              </h2>
            </div>
            <Input
              label="Minimum Withdrawal (₹)"
              type="number"
              value={minLimit}
              onChange={(e) => setMinLimit(Number(e.target.value))}
            />
            <Input
              label="Maximum Per Request (₹)"
              type="number"
              value={maxLimit}
              onChange={(e) => setMaxLimit(Number(e.target.value))}
            />
            <Input
              label="Processing / TDS Fee (%)"
              type="number"
              step="0.5"
              value={feePercent}
              onChange={(e) => setFeePercent(Number(e.target.value))}
            />
            <Button
              fullWidth
              loading={limitsMutation.isPending}
              onClick={() => limitsMutation.mutate()}
            >
              Update Limits
            </Button>
          </Card>
        </div>
      </div>

      {/* Request Processing Drawer */}
      <Drawer
        open={Boolean(activeWd)}
        onClose={() => setActiveWd(null)}
        title="Process Withdrawal Request"
      >
        {activeWd && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-canvas border border-border p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-base font-extrabold text-ink-900">
                  {activeWd.agentName}
                </span>
                <StatusPill status={activeWd.status} />
              </div>
              <p className="text-xs text-ink-600">
                Code: <strong>{activeWd.agentCode}</strong> • {activeWd.payoutMethod}
              </p>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border text-xs">
                <div>
                  <p className="text-ink-400">Gross</p>
                  <p className="font-bold text-ink-900">
                    {formatINR(activeWd.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-ink-400">Fee</p>
                  <p className="font-bold text-ink-900">
                    {formatINR(activeWd.fee)}
                  </p>
                </div>
                <div>
                  <p className="text-ink-400">Net Payable</p>
                  <p className="font-extrabold text-primary-800">
                    {formatINR(activeWd.netAmount)}
                  </p>
                </div>
              </div>
            </div>

            {activeWd.txnReference && (
              <div className="rounded-xl bg-primary-50 border border-primary-200 p-3.5 text-xs">
                <p className="font-bold text-primary-800">
                  Transaction Reference (UTR)
                </p>
                <p className="font-mono text-sm text-primary-900 mt-0.5">
                  {activeWd.txnReference}
                </p>
              </div>
            )}

            {(activeWd.status === 'Pending' || activeWd.status === 'Approved') && (
              <>
                {/* Mark Paid Section */}
                <div className="rounded-2xl border border-primary-200 bg-primary-50/40 p-4 space-y-3">
                  <p className="text-sm font-bold text-primary-900">
                    Mark as Paid (Requires UTR / Reference)
                  </p>
                  <Input
                    label="Bank / UPI Transaction Reference"
                    placeholder="e.g. UTR63409281722"
                    value={utrInput}
                    onChange={(e) => setUtrInput(e.target.value)}
                  />
                  <Button
                    fullWidth
                    disabled={utrInput.trim().length < 6}
                    loading={processMutation.isPending}
                    leftIcon={<CheckCircle2 className="w-4 h-4" />}
                    onClick={() =>
                      processMutation.mutate({
                        id: activeWd.id,
                        status: 'Paid',
                        txnReference: utrInput.trim().toUpperCase(),
                        remarks: 'Transferred and reconciled by Finance',
                      })
                    }
                  >
                    Mark Paid
                  </Button>
                </div>

                {/* Reject Section */}
                <div className="rounded-2xl border border-red-200 bg-red-50/40 p-4 space-y-3">
                  <p className="text-sm font-bold text-danger">
                    Reject Request (Returns Funds to Wallet)
                  </p>
                  <Textarea
                    label="Rejection Reason (Required)"
                    placeholder="e.g. Invalid UPI ID or mismatched beneficiary name..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                  />
                  <Button
                    fullWidth
                    variant="danger"
                    disabled={rejectReason.trim().length < 5}
                    loading={processMutation.isPending}
                    leftIcon={<XCircle className="w-4 h-4" />}
                    onClick={() =>
                      processMutation.mutate({
                        id: activeWd.id,
                        status: 'Rejected',
                        remarks: rejectReason.trim(),
                      })
                    }
                  >
                    Reject &amp; Refund Wallet
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </Drawer>
    </PageTransition>
  );
}
