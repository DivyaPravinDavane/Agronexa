'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Shield, History, Check, Minus } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Input,
  Modal,
  Skeleton,
  StatusPill,
  Switch,
  Table,
  Tabs,
} from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { getAdminSettingsData } from '@/lib/fakeApi';
import type { AuditLogEntry } from '@/types';
import { toast } from 'sonner';

const PERMISSIONS_MATRIX = [
  { cap: 'Configure Commission Rules', superAdmin: true, admin: true, finance: false, support: false },
  { cap: 'Approve & Mark Withdrawals Paid', superAdmin: true, admin: false, finance: true, support: false },
  { cap: 'Reassign Agent Referrers', superAdmin: true, admin: true, finance: false, support: false },
  { cap: 'Manage Products & Orders', superAdmin: true, admin: true, finance: false, support: true },
  { cap: 'View Immutable Audit Logs', superAdmin: true, admin: true, finance: true, support: false },
];

export default function AdminSettingsPage() {
  const [tab, setTab] = useState('general');
  const [storeName, setStoreName] = useState('Agronexa');
  const [cookieDays, setCookieDays] = useState(30);
  const [codEnabled, setCodEnabled] = useState(true);
  const [diffLog, setDiffLog] = useState<AuditLogEntry | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: getAdminSettingsData,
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
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
            Admin Settings
          </h1>
          <p className="text-sm text-ink-600 mt-0.5">
            Storefront parameters, RBAC admin roles matrix, and immutable audit logs
          </p>
        </div>

        <Tabs
          layoutId="adminSettingsTab"
          activeId={tab}
          onChange={setTab}
          items={[
            { id: 'general', label: 'General' },
            { id: 'roles', label: 'Admin Users & Roles', icon: <Shield className="w-4 h-4" /> },
            { id: 'audit', label: 'Audit Log', icon: <History className="w-4 h-4" /> },
          ]}
        />

        {tab === 'general' && (
          <Card padding="lg" className="max-w-2xl space-y-4">
            <h2 className="text-base font-bold text-ink-900">
              Platform Configuration
            </h2>
            <Input
              label="Storefront Brand Name"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
            />
            <Input
              label="Referral Attribution Cookie Window (Days)"
              type="number"
              value={cookieDays}
              onChange={(e) => setCookieDays(Number(e.target.value))}
              hint="First-touch attribution window for ?ref=CODE links (AUTH-03)"
            />
            <Switch
              checked={codEnabled}
              onChange={setCodEnabled}
              label="Enable Cash on Delivery (COD) for rural pin codes"
            />
            <div className="pt-2">
              <Button
                onClick={() =>
                  toast.success('General settings saved & audit-logged')
                }
              >
                Save Changes
              </Button>
            </div>
          </Card>
        )}

        {tab === 'roles' && (
          <div className="space-y-6">
            <Card padding="md" className="space-y-4">
              <h2 className="text-base font-bold text-ink-900">
                Admin Team Members
              </h2>
              {isLoading || !data ? (
                <Skeleton className="h-40 rounded-xl" />
              ) : (
                <Table
                  data={data.adminUsers}
                  columns={[
                    {
                      key: 'name',
                      header: 'Admin User',
                      render: (r) => (
                        <div>
                          <p className="font-bold text-ink-900">{r.name}</p>
                          <p className="text-xs text-ink-400">{r.email}</p>
                        </div>
                      ),
                    },
                    {
                      key: 'role',
                      header: 'Role',
                      render: (r) => <Badge variant="green">{r.role}</Badge>,
                    },
                    {
                      key: 'status',
                      header: 'Status',
                      render: (r) => (
                        <StatusPill
                          status={r.status === 'Active' ? 'Active' : 'Suspended'}
                        />
                      ),
                    },
                    {
                      key: 'lastActive',
                      header: 'Last Active',
                      align: 'right',
                      render: (r) => (
                        <span className="text-xs text-ink-600">{r.lastActive}</span>
                      ),
                    },
                  ]}
                />
              )}
            </Card>

            <Card padding="md" className="space-y-4">
              <h2 className="text-base font-bold text-ink-900">
                Role Permissions Matrix (ADM-08)
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs uppercase text-ink-400">
                      <th className="py-2.5 px-3">Capability</th>
                      <th className="py-2.5 px-3 text-center">Super Admin</th>
                      <th className="py-2.5 px-3 text-center">Admin</th>
                      <th className="py-2.5 px-3 text-center">Finance</th>
                      <th className="py-2.5 px-3 text-center">Support</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {PERMISSIONS_MATRIX.map((row) => (
                      <tr key={row.cap}>
                        <td className="py-3 px-3 font-medium text-ink-900">
                          {row.cap}
                        </td>
                        {[row.superAdmin, row.admin, row.finance, row.support].map(
                          (allowed, idx) => (
                            <td key={idx} className="py-3 px-3 text-center">
                              {allowed ? (
                                <Check className="w-4 h-4 text-primary-700 mx-auto" />
                              ) : (
                                <Minus className="w-4 h-4 text-ink-400 mx-auto" />
                              )}
                            </td>
                          )
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {tab === 'audit' && (
          <Card padding="md" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink-900">
                Immutable Audit Log (ADM-09)
              </h2>
              <span className="text-xs text-ink-400">
                Click any row to inspect Before / After diff
              </span>
            </div>
            {isLoading || !data ? (
              <Skeleton className="h-48 rounded-xl" />
            ) : (
              <Table
                data={data.auditLogs}
                onRowClick={(row) => setDiffLog(row)}
                columns={[
                  { key: 'time', header: 'Timestamp', render: (r) => r.timestamp },
                  {
                    key: 'actor',
                    header: 'Actor',
                    render: (r) => (
                      <div>
                        <p className="font-bold text-ink-900">{r.actor}</p>
                        <p className="text-xs text-ink-400">{r.actorRole}</p>
                      </div>
                    ),
                  },
                  {
                    key: 'action',
                    header: 'Action',
                    render: (r) => (
                      <Badge variant="blue" className="font-mono text-[11px]">
                        {r.action}
                      </Badge>
                    ),
                  },
                  {
                    key: 'entity',
                    header: 'Entity',
                    align: 'right',
                    render: (r) => (
                      <span className="font-semibold">
                        {r.entityType} ({r.entityId})
                      </span>
                    ),
                  },
                ]}
              />
            )}
          </Card>
        )}
      </div>

      {/* Audit Log Before/After Diff Modal */}
      <Modal
        open={Boolean(diffLog)}
        onClose={() => setDiffLog(null)}
        title={`Audit Diff — ${diffLog?.action ?? ''}`}
        description={
          diffLog
            ? `${diffLog.actor} (${diffLog.actorRole}) on ${diffLog.timestamp}`
            : ''
        }
      >
        {diffLog && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl bg-red-50/70 border border-red-200 p-4 space-y-2">
              <p className="font-bold uppercase text-danger">Before</p>
              <pre className="font-mono text-ink-900 whitespace-pre-wrap">
                {JSON.stringify(diffLog.before, null, 2)}
              </pre>
            </div>
            <div className="rounded-xl bg-primary-50/80 border border-primary-200 p-4 space-y-2">
              <p className="font-bold uppercase text-primary-800">After</p>
              <pre className="font-mono text-ink-900 whitespace-pre-wrap">
                {JSON.stringify(diffLog.after, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
