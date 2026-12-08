'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import {
  Avatar,
  Button,
  Card,
  ErrorState,
  Modal,
  Pagination,
  SearchBar,
  Select,
  Skeleton,
  StatusPill,
  Table,
  type TableColumn,
} from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { getAdminAgents, updateAdminAgentStatus } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import { exportToCsv } from '@/lib/utils';
import type { AdminAgent } from '@/types';
import { toast } from 'sonner';

const PAGE_SIZE = 8;

export default function AdminAgentsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [confirmAgent, setConfirmAgent] = useState<AdminAgent | null>(null);

  const { data: agents = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-agents'],
    queryFn: getAdminAgents,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'Active' | 'Suspended' }) =>
      updateAdminAgentStatus(id, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin-agents'] });
      setConfirmAgent(null);
      toast.success(`${updated.name} is now ${updated.status}`);
    },
  });

  const filtered = useMemo(() => {
    return agents.filter((a) => {
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          a.name.toLowerCase().includes(q) ||
          a.code.toLowerCase().includes(q) ||
          a.mobile.includes(q) ||
          a.city.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [agents, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const columns: TableColumn<AdminAgent>[] = [
    {
      key: 'name',
      header: 'Agent',
      render: (r) => (
        <div className="flex items-center gap-3">
          <Avatar name={r.name} size="sm" />
          <div>
            <p className="font-bold text-ink-900">{r.name}</p>
            <p className="text-xs text-ink-400">
              {r.mobile} • {r.city}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'code',
      header: 'Ref Code',
      render: (r) => (
        <span className="font-mono text-xs font-bold px-2 py-1 rounded-lg bg-primary-50 text-primary-800">
          {r.code}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusPill status={r.status} />,
    },
    {
      key: 'l1',
      header: 'L1 / Total',
      align: 'right',
      render: (r) => (
        <span className="font-semibold">
          {r.level1Count} / {r.totalDownlines}
        </span>
      ),
    },
    {
      key: 'earnings',
      header: 'Total Earnings',
      align: 'right',
      render: (r) => (
        <span className="font-extrabold text-primary-800">
          {formatINR(r.totalEarnings)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      render: (r) => (
        <Button
          size="xs"
          variant={r.status === 'Active' ? 'outline' : 'primary'}
          onClick={(e) => {
            e.stopPropagation();
            setConfirmAgent(r);
          }}
        >
          {r.status === 'Active' ? 'Suspend' : 'Activate'}
        </Button>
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
              Manage Agents
            </h1>
            <p className="text-sm text-ink-600 mt-0.5">
              Search agents, inspect 10-level downlines, and manage account status
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={() => {
              exportToCsv(
                'agronexa-agents.csv',
                filtered.map((a) => ({
                  Name: a.name,
                  Code: a.code,
                  Mobile: a.mobile,
                  City: a.city,
                  Status: a.status,
                  L1Count: a.level1Count,
                  TotalDownlines: a.totalDownlines,
                  TotalEarnings: a.totalEarnings,
                }))
              );
              toast.success('Agents list exported');
            }}
          >
            Export CSV
          </Button>
        </div>

        <Card padding="md" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <SearchBar
              value={search}
              onChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              placeholder="Search name, phone, city or referral code..."
              className="w-full sm:w-80"
            />
            <div className="w-40">
              <Select
                aria-label="Filter agent status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { label: 'All Status', value: 'All' },
                  { label: 'Active', value: 'Active' },
                  { label: 'Suspended', value: 'Suspended' },
                ]}
              />
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : (
            <>
              <Table
                columns={columns}
                data={paginated}
                onRowClick={(row) => router.push(`/admin/agents/${row.id}`)}
              />
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </>
          )}
        </Card>
      </div>

      <Modal
        open={Boolean(confirmAgent)}
        onClose={() => setConfirmAgent(null)}
        title={
          confirmAgent?.status === 'Active'
            ? 'Suspend Agent Account?'
            : 'Reactivate Agent Account?'
        }
        size="sm"
      >
        {confirmAgent && (
          <div className="space-y-4">
            <p className="text-sm text-ink-600 leading-relaxed">
              {confirmAgent.status === 'Active'
                ? `Suspending ${confirmAgent.name} (${confirmAgent.code}) will skip/hold future commissions per rule COM-11 and freeze pending payouts. This action is audit-logged.`
                : `Reactivating ${confirmAgent.name} (${confirmAgent.code}) will restore commission eligibility immediately.`}
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setConfirmAgent(null)}>
                Cancel
              </Button>
              <Button
                variant={confirmAgent.status === 'Active' ? 'danger' : 'primary'}
                loading={statusMutation.isPending}
                onClick={() =>
                  statusMutation.mutate({
                    id: confirmAgent.id,
                    status:
                      confirmAgent.status === 'Active' ? 'Suspended' : 'Active',
                  })
                }
              >
                Confirm
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
