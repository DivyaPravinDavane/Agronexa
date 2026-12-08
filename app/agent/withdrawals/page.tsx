'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Wallet,
  CheckCircle2,
  AlertCircle,
  Info,
  Receipt,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Drawer,
  ErrorState,
  Input,
  Modal,
  Skeleton,
  StatusPill,
  Table,
  Tooltip,
  type TableColumn,
} from '@/components/ui';
import { CountUp, PageTransition } from '@/components/motion';
import { getWithdrawals, requestWithdrawal } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import type { Withdrawal } from '@/types';
import { toast } from 'sonner';

const QUICK_AMOUNTS = [500, 1000, 5000];

export default function AgentWithdrawalsPage() {
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [pendingAmount, setPendingAmount] = useState(0);
  const [selectedWd, setSelectedWd] = useState<Withdrawal | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['agent-withdrawals'],
    queryFn: getWithdrawals,
  });

  const summary = data?.summary;
  const withdrawals = data?.withdrawals ?? [];
  const minW = summary?.minWithdrawal ?? 500;
  const maxAvailable = summary?.availableBalance ?? 0;
  const feePct = summary?.withdrawalFeePercent ?? 2;
  const hasPayoutSaved = Boolean(summary?.payoutUpi || summary?.payoutBank);

  const schema = z.object({
    amount: z.coerce
      .number()
      .min(minW, `Minimum withdrawal amount is ${formatINR(minW)}`)
      .max(
        Math.max(minW, maxAvailable),
        `Amount cannot exceed available balance (${formatINR(maxAvailable)})`
      ),
  });

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<{ amount: number }>({
    resolver: zodResolver(schema),
    defaultValues: { amount: 1000 },
  });

  const enteredAmount = Number(watch('amount')) || 0;
  const calcFee = Math.round((enteredAmount * feePct) / 100);
  const calcNet = Math.max(0, enteredAmount - calcFee);

  const withdrawMutation = useMutation({
    mutationFn: (amt: number) => requestWithdrawal(amt),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-withdrawals'] });
      queryClient.invalidateQueries({ queryKey: ['agent-summary'] });
      setConfirmOpen(false);
      setSuccessOpen(true);
      reset({ amount: 500 });
      toast.success('Withdrawal request submitted!');
    },
    onError: (err: Error) => {
      toast.error(err.message);
      setConfirmOpen(false);
    },
  });

  const columns: TableColumn<Withdrawal>[] = [
    {
      key: 'date',
      header: 'Date',
      render: (r) => <span className="text-ink-600">{r.date}</span>,
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (r) => (
        <div>
          <p className="font-bold text-ink-900">{formatINR(r.amount)}</p>
          <p className="text-[11px] text-ink-400">Net {formatINR(r.netAmount)}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      render: (r) =>
        r.status === 'Rejected' && r.remarks ? (
          <Tooltip content={r.remarks}>
            <span className="inline-flex items-center gap-1">
              <StatusPill status={r.status} />
              <Info className="w-3.5 h-3.5 text-danger" />
            </span>
          </Tooltip>
        ) : (
          <StatusPill status={r.status} />
        ),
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
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
            Withdrawals
          </h1>
          <p className="text-sm text-ink-600 mt-0.5">
            Transfer your approved commissions to your verified UPI or bank account
          </p>
        </div>

        {/* Top Wallet Balance Card (matches screenshot) */}
        {isLoading || !summary ? (
          <Skeleton className="h-32 rounded-2xl" />
        ) : (
          <Card
            padding="lg"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-5"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary-100 text-primary-700 flex items-center justify-center shrink-0">
                <Wallet className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink-600">
                  Available Balance
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold text-primary-900 tabular-nums mt-0.5">
                  <CountUp value={summary.availableBalance} currency />
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="amber">
                On Hold: {formatINR(summary.pendingWithdrawal)}
              </Badge>
              <Badge variant="green">Minimum: {formatINR(minW)}</Badge>
              <Badge variant="neutral">Fee: {feePct}%</Badge>
            </div>
          </Card>
        )}

        {/* Two Columns: Request Form + History Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Request Withdrawal Card */}
          <Card padding="lg" className="lg:col-span-5 space-y-4">
            <h2 className="text-lg font-bold text-ink-900">
              Request Withdrawal
            </h2>

            {!hasPayoutSaved && !isLoading ? (
              <div className="rounded-xl bg-accent-amber-50 border border-amber-200 p-4 space-y-2.5">
                <div className="flex items-start gap-2.5 text-amber-800">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-bold">Payout details required</p>
                    <p className="text-xs mt-0.5">
                      Add your UPI ID or Bank Account in your profile before
                      submitting a withdrawal request.
                    </p>
                  </div>
                </div>
                <Link href="/agent/profile">
                  <Button size="sm" fullWidth>
                    Add Payout Details
                  </Button>
                </Link>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit((vals) => {
                  setPendingAmount(vals.amount);
                  setConfirmOpen(true);
                })}
                className="space-y-4"
              >
                <Input
                  label="Withdrawal Amount"
                  type="number"
                  leftAddon="₹"
                  placeholder={`Enter Amount (Min ₹${minW})`}
                  error={errors.amount?.message}
                  rightAddon={
                    <button
                      type="button"
                      onClick={() =>
                        setValue('amount', maxAvailable, {
                          shouldValidate: true,
                        })
                      }
                      className="text-xs font-extrabold text-primary-700 bg-primary-50 px-2 py-1 rounded-md hover:bg-primary-100"
                    >
                      MAX
                    </button>
                  }
                  {...register('amount')}
                />

                {/* Quick Chips */}
                <div className="flex items-center gap-2">
                  {QUICK_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() =>
                        setValue('amount', amt, { shouldValidate: true })
                      }
                      className="flex-1 py-1.5 rounded-xl border border-border bg-canvas hover:bg-primary-50 hover:border-primary-300 text-xs font-bold text-ink-900 transition-colors"
                    >
                      {formatINR(amt)}
                    </button>
                  ))}
                </div>

                {/* Saved Payout Display */}
                <div className="rounded-xl bg-canvas border border-border p-3.5 flex items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="text-xs text-ink-400">Saved Payout Method</p>
                    <p className="font-bold text-ink-900">
                      UPI ID: {summary?.payoutUpi ?? 'divya@okaxis'}
                    </p>
                  </div>
                  <Link
                    href="/agent/profile"
                    className="text-xs font-bold text-primary-700 hover:underline"
                  >
                    Change
                  </Link>
                </div>

                {/* Live Fee & Net Payout */}
                <div className="rounded-xl bg-primary-50/70 border border-primary-100 p-3.5 space-y-1.5 text-xs sm:text-sm">
                  <div className="flex justify-between text-ink-600">
                    <span>Requested Amount</span>
                    <span className="font-semibold text-ink-900">
                      {formatINR(enteredAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-ink-600">
                    <span>Processing / TDS Fee ({feePct}%)</span>
                    <span className="font-semibold text-ink-900">
                      -{formatINR(calcFee)}
                    </span>
                  </div>
                  <div className="flex justify-between font-extrabold text-primary-900 pt-1.5 border-t border-primary-200/80">
                    <span>Net Payout to UPI</span>
                    <span>{formatINR(calcNet)}</span>
                  </div>
                </div>

                <Button type="submit" fullWidth size="lg">
                  Request Withdrawal
                </Button>
              </form>
            )}
          </Card>

          {/* Withdrawal History Table */}
          <Card padding="md" className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink-900">
                Withdrawal History
              </h2>
              <span className="text-xs text-ink-400">
                Click any row for UTR &amp; remarks
              </span>
            </div>

            {isLoading ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-14 rounded-xl" />
                ))}
              </div>
            ) : (
              <Table
                columns={columns}
                data={withdrawals}
                onRowClick={(row) => setSelectedWd(row)}
              />
            )}
          </Card>
        </div>
      </div>

      {/* Confirm Withdrawal Modal */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Withdrawal Request"
        description="The requested amount will be locked from your available balance until processed."
        size="sm"
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-canvas border border-border p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-600">Amount</span>
              <span className="font-bold">{formatINR(pendingAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-600">Fee ({feePct}%)</span>
              <span>-{formatINR(Math.round((pendingAmount * feePct) / 100))}</span>
            </div>
            <div className="flex justify-between font-extrabold text-primary-800 pt-2 border-t border-border">
              <span>Net You Receive</span>
              <span>
                {formatINR(
                  pendingAmount - Math.round((pendingAmount * feePct) / 100)
                )}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              loading={withdrawMutation.isPending}
              onClick={() => withdrawMutation.mutate(pendingAmount)}
            >
              Confirm Request
            </Button>
          </div>
        </div>
      </Modal>

      {/* Success Modal */}
      <Modal
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
        size="sm"
      >
        <div className="text-center py-3 space-y-4">
          <div className="w-14 h-14 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-ink-900">
              Request Submitted!
            </h3>
            <p className="text-sm text-ink-600 mt-1">
              Your withdrawal of <strong>{formatINR(pendingAmount)}</strong> is
              now <strong>Pending</strong>. Payouts typically clear within 1–3
              business days.
            </p>
          </div>
          <Button fullWidth onClick={() => setSuccessOpen(false)}>
            Done
          </Button>
        </div>
      </Modal>

      {/* Withdrawal Detail Drawer */}
      <Drawer
        open={Boolean(selectedWd)}
        onClose={() => setSelectedWd(null)}
        title={
          <span className="inline-flex items-center gap-2">
            <Receipt className="w-5 h-5 text-primary-700" /> Payout Details
          </span>
        }
      >
        {selectedWd && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-canvas border border-border p-5 text-center space-y-2">
              <p className="text-xs font-semibold text-ink-400">
                Withdrawal Amount
              </p>
              <p className="text-3xl font-extrabold text-primary-900">
                {formatINR(selectedWd.amount)}
              </p>
              <StatusPill status={selectedWd.status} />
            </div>

            <div className="space-y-3 text-sm">
              {[
                ['Requested On', selectedWd.date],
                ['Payout Destination', selectedWd.payoutMethod],
                ['Processing Fee', formatINR(selectedWd.fee)],
                ['Net Payout', formatINR(selectedWd.netAmount)],
                ['Transaction Ref (UTR)', selectedWd.txnReference ?? 'Pending'],
                ['Processed Date', selectedWd.processedAt ?? 'In queue'],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between gap-4 py-2 border-b border-border/70"
                >
                  <span className="text-ink-600">{k}</span>
                  <span className="font-bold text-ink-900 text-right">{v}</span>
                </div>
              ))}
            </div>

            {selectedWd.remarks && (
              <div className="rounded-xl bg-primary-50 border border-primary-100 p-3.5 text-xs text-ink-900">
                <p className="font-bold text-primary-800 mb-1">Admin Remarks</p>
                {selectedWd.remarks}
              </div>
            )}
          </div>
        )}
      </Drawer>
    </PageTransition>
  );
}
