'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, GitBranch } from 'lucide-react';
import {
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  ErrorState,
  Input,
  Modal,
  Skeleton,
  StatusPill,
  Table,
  Tabs,
  Textarea,
} from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { getAdminAgentById, reassignAgentReferrer } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import { toast } from 'sonner';

export default function AdminAgentDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? 'ag-1';
  const queryClient = useQueryClient();

  const [tab, setTab] = useState('overview');
  const [reassignOpen, setReassignOpen] = useState(false);
  const [newRefCode, setNewRefCode] = useState('');
  const [reason, setReason] = useState('');

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-agent', id],
    queryFn: () => getAdminAgentById(id),
  });

  const reassignMutation = useMutation({
    mutationFn: () => reassignAgentReferrer(id, newRefCode, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-agent', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-agents'] });
      setReassignOpen(false);
      setNewRefCode('');
      setReason('');
      toast.success('Referrer reassigned and recorded in Audit Log');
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

  if (isLoading || !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  const { agent, downlines, commissions, withdrawals, activity } = data;
  const levelCounts = [1, 2, 3, 4].map((l) => ({
    level: l,
    count: downlines.filter((d) => d.level === l).length,
    earnings: downlines
      .filter((d) => d.level === l)
      .reduce((s, d) => s + d.earningsForYou, 0),
  }));

  return (
    <PageTransition>
      <div className="space-y-6">
        <Breadcrumbs
          items={[
            { label: 'Admin', href: '/admin/dashboard' },
            { label: 'Agents', href: '/admin/agents' },
            { label: agent.name },
          ]}
        />

        {/* Profile Header */}
        <Card
          padding="lg"
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <Avatar name={agent.name} size="xl" />
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-extrabold text-ink-900">
                  {agent.name}
                </h1>
                <StatusPill status={agent.status} />
                <Badge variant="green">{agent.code}</Badge>
              </div>
              <p className="text-sm text-ink-600 mt-1">
                {agent.mobile} • {agent.email} • {agent.city}, {agent.state}
              </p>
              <p className="text-xs text-ink-400 mt-0.5">
                Upline Referrer: <strong>{agent.referrerName}</strong> (
                {agent.referrerCode}) • Joined {agent.joinedDate}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<GitBranch className="w-4 h-4" />}
            onClick={() => setReassignOpen(true)}
          >
            Reassign Referrer
          </Button>
        </Card>

        {/* Tabs */}
        <Tabs
          layoutId="adminAgentProfileTab"
          activeId={tab}
          onChange={setTab}
          items={[
            { id: 'overview', label: 'Overview' },
            { id: 'downlines', label: 'Downlines', count: agent.totalDownlines },
            { id: 'commissions', label: 'Commissions', count: commissions.length },
            { id: 'withdrawals', label: 'Withdrawals', count: withdrawals.length },
            { id: 'activity', label: 'Activity Log' },
          ]}
        />

        {tab === 'overview' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card padding="md">
              <p className="text-xs text-ink-600">Total Earnings</p>
              <p className="text-2xl font-extrabold text-primary-800 mt-1">
                {formatINR(agent.totalEarnings)}
              </p>
            </Card>
            <Card padding="md">
              <p className="text-xs text-ink-600">Available Wallet</p>
              <p className="text-2xl font-extrabold text-ink-900 mt-1">
                {formatINR(agent.availableBalance)}
              </p>
            </Card>
            <Card padding="md">
              <p className="text-xs text-ink-600">Direct L1 / Total Network</p>
              <p className="text-2xl font-extrabold text-ink-900 mt-1">
                {agent.level1Count} / {agent.totalDownlines}
              </p>
            </Card>
            <Card padding="md">
              <p className="text-xs text-ink-600">Payout UPI</p>
              <p className="text-base font-bold text-primary-800 mt-2 truncate">
                {agent.payoutUpi}
              </p>
            </Card>
          </div>
        )}

        {tab === 'downlines' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {levelCounts.map((lc) => (
                <Card key={lc.level} padding="sm">
                  <p className="text-xs font-bold text-primary-700">
                    Level {lc.level}
                  </p>
                  <p className="text-lg font-extrabold text-ink-900">
                    {lc.count} agents
                  </p>
                  <p className="text-xs text-ink-400">
                    Generated {formatINR(lc.earnings)}
                  </p>
                </Card>
              ))}
            </div>
            <Card padding="md">
              <Table
                data={downlines}
                columns={[
                  {
                    key: 'name',
                    header: 'Downline Agent',
                    render: (r) => (
                      <div>
                        <p className="font-bold">{r.name}</p>
                        <p className="text-xs text-ink-400">{r.city}</p>
                      </div>
                    ),
                  },
                  {
                    key: 'level',
                    header: 'Level',
                    render: (r) => <Badge variant="green">L{r.level}</Badge>,
                  },
                  {
                    key: 'orders',
                    header: 'Orders',
                    align: 'right',
                    render: (r) => r.personalOrders,
                  },
                  {
                    key: 'earnings',
                    header: 'Commission Generated',
                    align: 'right',
                    render: (r) => (
                      <span className="font-bold text-primary-800">
                        {formatINR(r.earningsForYou)}
                      </span>
                    ),
                  },
                ]}
              />
            </Card>
          </div>
        )}

        {tab === 'commissions' && (
          <Card padding="md">
            <Table
              data={commissions}
              columns={[
                { key: 'date', header: 'Date', render: (r) => r.date },
                { key: 'type', header: 'Type', render: (r) => r.typeLabel },
                {
                  key: 'level',
                  header: 'Level',
                  render: (r) => <Badge variant="green">L{r.level}</Badge>,
                },
                {
                  key: 'amount',
                  header: 'Amount',
                  align: 'right',
                  render: (r) => (
                    <span className="font-bold text-primary-800">
                      {formatINR(r.amount)}
                    </span>
                  ),
                },
                {
                  key: 'status',
                  header: 'Status',
                  align: 'right',
                  render: (r) => <StatusPill status={r.status} />,
                },
              ]}
            />
          </Card>
        )}

        {tab === 'withdrawals' && (
          <Card padding="md">
            <Table
              data={withdrawals}
              emptyMessage="No withdrawal requests yet for this agent."
              columns={[
                { key: 'date', header: 'Date', render: (r) => r.date },
                {
                  key: 'amount',
                  header: 'Amount',
                  render: (r) => <strong>{formatINR(r.amount)}</strong>,
                },
                {
                  key: 'method',
                  header: 'Payout Method',
                  render: (r) => r.payoutMethod,
                },
                {
                  key: 'status',
                  header: 'Status',
                  align: 'right',
                  render: (r) => <StatusPill status={r.status} />,
                },
              ]}
            />
          </Card>
        )}

        {tab === 'activity' && (
          <Card padding="md" className="space-y-3">
            {activity.map((log) => (
              <div
                key={log.id}
                className="rounded-xl bg-canvas border border-border p-3.5 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="font-bold text-ink-900">{log.action}</p>
                  <p className="text-xs text-ink-600">
                    By {log.actor} ({log.actorRole}) • {log.entityType} #
                    {log.entityId}
                  </p>
                </div>
                <span className="text-xs text-ink-400">{log.timestamp}</span>
              </div>
            ))}
          </Card>
        )}
      </div>

      {/* Reassign Referrer Modal */}
      <Modal
        open={reassignOpen}
        onClose={() => setReassignOpen(false)}
        title="Reassign Upline Referrer"
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-accent-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-accent-orange" />
            <span>
              <strong>Audited Action (AUTH-04):</strong> Changing an agent’s
              upline updates closure-table links for future orders and is
              permanently logged with your admin ID and reason.
            </span>
          </div>

          <Input
            label="New Referrer Code"
            placeholder="e.g. RAM2041 or DIVYA1023"
            value={newRefCode}
            onChange={(e) => setNewRefCode(e.target.value)}
          />
          <Textarea
            label="Reason for Reassignment (Required)"
            placeholder="Explain why the referrer is being updated..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setReassignOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!newRefCode.trim() || reason.trim().length < 5}
              loading={reassignMutation.isPending}
              onClick={() => reassignMutation.mutate()}
            >
              Confirm Reassignment
            </Button>
          </div>
        </div>
      </Modal>
    </PageTransition>
  );
}
