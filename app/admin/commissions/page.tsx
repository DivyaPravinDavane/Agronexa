'use client';

import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  Calculator,
  Check,
  Save,
  RotateCcw,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Input,
  Modal,
  ProgressBar,
  RadioCard,
  Select,
  Skeleton,
  Switch,
  Tabs,
} from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { getCommissionSettings, updateCommissionSettings } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import type { CommissionLevelRule, CommissionSettings, OrderStatus } from '@/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const ALL_TRIGGER_STATUSES: OrderStatus[] = [
  'Placed',
  'Processing',
  'Shipped',
  'Delivered',
];

export default function AdminCommissionsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'order' | 'registration'>('order');
  const [draft, setDraft] = useState<CommissionSettings | null>(null);
  const [simAmount, setSimAmount] = useState(10000);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-commission-settings'],
    queryFn: getCommissionSettings,
  });

  useEffect(() => {
    if (data && !draft) {
      setDraft(structuredClone(data));
    }
  }, [data, draft]);

  const saveMutation = useMutation({
    mutationFn: (next: CommissionSettings) => updateCommissionSettings(next),
    onSuccess: (saved) => {
      queryClient.setQueryData(['admin-commission-settings'], saved);
      setDraft(structuredClone(saved));
      setConfirmOpen(false);
      toast.success(`Commission Settings v${saved.version} saved & audit-logged`);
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

  if (isLoading || !draft || !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-[460px] rounded-2xl" />
      </div>
    );
  }

  const isDirty = JSON.stringify(draft) !== JSON.stringify(data);
  const rulesKey = activeTab === 'order' ? 'orderRules' : 'registrationRules';
  const currentRules = draft[rulesKey];

  const totalOrderPercent = draft.orderRules
    .filter((r) => r.enabled && r.valueType === 'percent')
    .reduce((sum, r) => sum + Number(r.value || 0), 0);

  const ceiling = draft.rateCeilingPercent;
  const overCeiling = totalOrderPercent > ceiling;
  const nearCeiling = !overCeiling && totalOrderPercent >= ceiling * 0.85;

  const updateRule = (level: number, patch: Partial<CommissionLevelRule>) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [rulesKey]: prev[rulesKey].map((r) =>
          r.level === level ? { ...r, ...patch } : r
        ),
      };
    });
  };

  const toggleTriggerStatus = (st: OrderStatus) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const exists = prev.triggerStatuses.includes(st);
      const next = exists
        ? prev.triggerStatuses.filter((s) => s !== st)
        : [...prev.triggerStatuses, st];
      return {
        ...prev,
        triggerStatuses: next.length ? next : ['Delivered'],
      };
    });
  };

  // Simulator calculation
  const simRows = draft.orderRules
    .filter((r) => r.enabled)
    .map((r) => ({
      level: r.level,
      rateLabel: r.valueType === 'percent' ? `${r.value}%` : `₹${r.value}`,
      payout:
        r.valueType === 'percent'
          ? Math.round((simAmount * r.value) / 100)
          : r.value,
    }));
  const simTotalPayout = simRows.reduce((s, r) => s + r.payout, 0);

  return (
    <PageTransition>
      <div className="space-y-6 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
              Commission Settings
            </h1>
            <p className="text-sm text-ink-600 mt-0.5">
              Configure up to 10 levels for Order and Registration commissions
              (v{data.version} • updated {data.updatedAt})
            </p>
          </div>
          <Tabs
            layoutId="adminCommissionTypeTab"
            activeId={activeTab}
            onChange={(id) => setActiveTab(id as 'order' | 'registration')}
            items={[
              { id: 'order', label: 'Order Commission' },
              { id: 'registration', label: 'Registration Commission' },
            ]}
          />
        </div>

        {/* Margin Ceiling Meter & Warning Banner */}
        {activeTab === 'order' && (
          <Card
            padding="md"
            className={cn(
              'space-y-3',
              overCeiling
                ? 'border-danger/60 bg-red-50/40'
                : nearCeiling
                ? 'border-amber-300 bg-accent-amber-50/50'
                : ''
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-ink-900">
                  Total Enabled Order Commission Rate
                </span>
                <Badge
                  variant={overCeiling ? 'red' : nearCeiling ? 'amber' : 'green'}
                >
                  {totalOrderPercent.toFixed(2)}% / {ceiling}% ceiling
                </Badge>
              </div>
              <span className="text-xs text-ink-600">
                Changes apply only to new orders (historical ledger immutable)
              </span>
            </div>

            <ProgressBar
              value={totalOrderPercent}
              max={ceiling}
              tone={overCeiling ? 'red' : nearCeiling ? 'amber' : 'green'}
            />

            {overCeiling && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-danger">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Margin Warning: Sum of active level percentages (
                  {totalOrderPercent.toFixed(2)}%) exceeds your configured{' '}
                  {ceiling}% margin ceiling.
                </span>
              </div>
            )}
          </Card>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: 10-Level Configuration Table + Rules */}
          <div className="xl:col-span-8 space-y-5">
            <Card padding="md" className="space-y-4">
              <h2 className="text-base font-bold text-ink-900">
                {activeTab === 'order'
                  ? 'Order Commission Levels (L1 – L10)'
                  : 'Registration Bonus Levels (L1 – L10)'}
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs uppercase text-ink-400">
                      <th className="py-2.5 px-3">Level</th>
                      <th className="py-2.5 px-3">Enabled</th>
                      <th className="py-2.5 px-3">Calculation Type</th>
                      <th className="py-2.5 px-3">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {currentRules.map((rule) => (
                      <tr
                        key={rule.level}
                        className={cn(!rule.enabled && 'opacity-55')}
                      >
                        <td className="py-2.5 px-3 font-bold text-ink-900">
                          Level {rule.level}
                        </td>
                        <td className="py-2.5 px-3">
                          <Switch
                            checked={rule.enabled}
                            onChange={(v) => updateRule(rule.level, { enabled: v })}
                          />
                        </td>
                        <td className="py-2.5 px-3 w-44">
                          <Select
                            aria-label={`Level ${rule.level} type`}
                            value={rule.valueType}
                            disabled={!rule.enabled}
                            onChange={(e) =>
                              updateRule(rule.level, {
                                valueType: e.target.value as 'percent' | 'fixed',
                              })
                            }
                            options={[
                              { label: 'Percentage (%)', value: 'percent' },
                              { label: 'Fixed (₹)', value: 'fixed' },
                            ]}
                          />
                        </td>
                        <td className="py-2.5 px-3 w-36">
                          <Input
                            type="number"
                            step="0.25"
                            min={0}
                            disabled={!rule.enabled}
                            leftAddon={rule.valueType === 'fixed' ? '₹' : '%'}
                            value={rule.value}
                            onChange={(e) =>
                              updateRule(rule.level, {
                                value: Math.max(0, Number(e.target.value)),
                              })
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Trigger Statuses, Hold Days, Commissionable Basis */}
            <Card padding="lg" className="space-y-5">
              <h2 className="text-base font-bold text-ink-900">
                Engine Triggers &amp; Policy Rules
              </h2>

              {/* Trigger Status Chips */}
              <div className="space-y-2">
                <p className="text-sm font-semibold text-ink-900">
                  Order Statuses That Trigger Commission (COM-04)
                </p>
                <div className="flex flex-wrap gap-2">
                  {ALL_TRIGGER_STATUSES.map((st) => {
                    const active = draft.triggerStatuses.includes(st);
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => toggleTriggerStatus(st)}
                        className={cn(
                          'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors',
                          active
                            ? 'bg-primary-700 text-white border-primary-700'
                            : 'bg-white text-ink-600 border-border hover:bg-primary-50'
                        )}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Hold Period Before Withdrawable (Days)"
                  type="number"
                  min={0}
                  max={30}
                  value={draft.holdPeriodDays}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      holdPeriodDays: Math.max(0, Number(e.target.value)),
                    })
                  }
                  hint="Protects against order cancellations / returns (COM-10)"
                />
                <Select
                  label="Suspended Upline Handling (COM-11)"
                  value={draft.skipSuspendedAgents}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      skipSuspendedAgents: e.target.value as 'skip' | 'hold',
                    })
                  }
                  options={[
                    { label: 'Skip suspended agent (no payout)', value: 'skip' },
                    { label: 'Hold commission until reactivated', value: 'hold' },
                  ]}
                />
              </div>

              {/* Commissionable Amount Basis */}
              <div className="space-y-2.5">
                <p className="text-sm font-semibold text-ink-900">
                  Commissionable Amount Basis (COM-03)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <RadioCard
                    selected={draft.commissionableBasis === 'subtotal_excl_all'}
                    onSelect={() =>
                      setDraft({
                        ...draft,
                        commissionableBasis: 'subtotal_excl_all',
                      })
                    }
                    title="Product Subtotal"
                    description="Excl. GST, shipping & discount"
                  />
                  <RadioCard
                    selected={draft.commissionableBasis === 'subtotal_incl_tax'}
                    onSelect={() =>
                      setDraft({
                        ...draft,
                        commissionableBasis: 'subtotal_incl_tax',
                      })
                    }
                    title="Subtotal + Tax"
                    description="Excl. shipping charges"
                  />
                  <RadioCard
                    selected={draft.commissionableBasis === 'grand_total'}
                    onSelect={() =>
                      setDraft({ ...draft, commissionableBasis: 'grand_total' })
                    }
                    title="Grand Total"
                    description="Full invoice value"
                  />
                </div>
              </div>

              {/* Registration Condition */}
              <div className="pt-2 border-t border-border">
                <Switch
                  checked={draft.registrationAfterFirstOrder}
                  onChange={(v) =>
                    setDraft({ ...draft, registrationAfterFirstOrder: v })
                  }
                  label="Release Registration Commission only after the new user's first paid order (COM-05)"
                />
              </div>
            </Card>
          </div>

          {/* Right: Live Payout Simulator */}
          <Card padding="lg" className="xl:col-span-4 space-y-4 sticky top-20">
            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-ink-900">
                  Live Payout Simulator
                </h2>
                <p className="text-xs text-ink-400">
                  Preview multi-level split before saving
                </p>
              </div>
            </div>

            <Input
              label="Sample Order Commissionable Amount"
              type="number"
              leftAddon="₹"
              value={simAmount}
              onChange={(e) => setSimAmount(Math.max(0, Number(e.target.value)))}
            />

            <div className="divide-y divide-border/70 text-sm">
              {simRows.map((row) => (
                <div
                  key={row.level}
                  className="py-2 flex items-center justify-between"
                >
                  <span className="text-ink-600">
                    Level {row.level}{' '}
                    <span className="text-xs text-ink-400">
                      ({row.rateLabel})
                    </span>
                  </span>
                  <span className="font-bold text-ink-900">
                    {formatINR(row.payout)}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-primary-50 border border-primary-200 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-primary-700">
                  Total Max Payout
                </p>
                <p className="text-xs text-ink-600">
                  {simAmount > 0
                    ? `${((simTotalPayout / simAmount) * 100).toFixed(1)}% of order`
                    : '0%'}
                </p>
              </div>
              <span className="text-xl font-extrabold text-primary-900">
                {formatINR(simTotalPayout)}
              </span>
            </div>
          </Card>
        </div>
      </div>

      {/* Sticky Unsaved Changes Bar */}
      {isDirty && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl rounded-2xl bg-ink-900 text-white px-5 py-3.5 shadow-2xl flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold">
            You have unsaved commission rule changes
          </p>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="!text-gray-200 hover:!bg-white/10"
              leftIcon={<RotateCcw className="w-4 h-4" />}
              onClick={() => setDraft(structuredClone(data))}
            >
              Discard
            </Button>
            <Button
              size="sm"
              leftIcon={<Save className="w-4 h-4" />}
              onClick={() => setConfirmOpen(true)}
            >
              Save Settings
            </Button>
          </div>
        </div>
      )}

      {/* Confirm Save Modal */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Publish Commission Settings?"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-ink-600">
            This will create <strong>Version {data.version + 1}</strong> and log
            the diff in the Admin Audit Log. Existing credited commissions will
            remain unchanged.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              loading={saveMutation.isPending}
              onClick={() => saveMutation.mutate(draft)}
            >
              Confirm &amp; Publish
            </Button>
          </div>
        </div>
      </Modal>
    </PageTransition>
  );
}
