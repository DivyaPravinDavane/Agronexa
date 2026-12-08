'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Users,
  Network,
  List,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Loader2,
  UserCheck,
  Layers,
  Award,
  ArrowUpDown,
} from 'lucide-react';
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  ErrorState,
  Pagination,
  SearchBar,
  Select,
  Skeleton,
  StatCard,
  StatusPill,
  Table,
  Tabs,
  Tooltip,
  type TableColumn,
} from '@/components/ui';
import { PageTransition } from '@/components/motion';
import { getNetworkChildren, getNetworkOverview } from '@/lib/fakeApi';
import { formatINR } from '@/lib/format';
import type { NetworkNode } from '@/types';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 8;

function InteractiveOrgTree({
  root,
  initialL1,
}: {
  root: NetworkNode;
  initialL1: NetworkNode[];
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    [root.id]: true,
  });
  const [loadedChildren, setLoadedChildren] = useState<
    Record<string, NetworkNode[]>
  >({
    [root.id]: initialL1,
  });
  const [loadingNodes, setLoadingNodes] = useState<Record<string, boolean>>({});

  const toggleNode = async (node: NetworkNode) => {
    const isOpen = !!expanded[node.id];
    if (isOpen) {
      setExpanded((prev) => ({ ...prev, [node.id]: false }));
      return;
    }
    if (!loadedChildren[node.id] && node.hasChildren) {
      setLoadingNodes((prev) => ({ ...prev, [node.id]: true }));
      const kids = await getNetworkChildren(node.id);
      setLoadedChildren((prev) => ({ ...prev, [node.id]: kids }));
      setLoadingNodes((prev) => ({ ...prev, [node.id]: false }));
    }
    setExpanded((prev) => ({ ...prev, [node.id]: true }));
  };

  const renderBranch = (node: NetworkNode) => {
    const isOpen = !!expanded[node.id];
    const isLoading = !!loadingNodes[node.id];
    const children = loadedChildren[node.id] ?? [];

    return (
      <div key={node.id} className="flex flex-col items-center">
        <Tooltip
          content={
            <div className="space-y-0.5 text-left">
              <p className="font-bold">{node.name}</p>
              <p className="text-[11px] text-gray-300">
                {node.city} • Joined {node.joinedDate}
              </p>
              <p className="text-[11px] text-gray-300">
                Status: {node.status} • Orders: {node.personalOrders}
              </p>
              <p className="text-[11px] text-primary-300 font-semibold">
                Earnings for you: {formatINR(node.earningsForYou)}
              </p>
            </div>
          }
        >
          <motion.div
            layout
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
              'rounded-2xl border p-3 w-44 text-center shadow-soft transition-all bg-white',
              node.level === 0
                ? 'border-primary-600 bg-primary-50/70'
                : 'border-border hover:border-primary-300'
            )}
          >
            <div className="flex items-center justify-center gap-2">
              <Avatar
                name={node.name}
                size="sm"
                className={
                  node.level === 0
                    ? '!bg-primary-700 !text-white !border-primary-700'
                    : ''
                }
              />
              <div className="text-left min-w-0">
                <p className="text-xs font-bold text-ink-900 truncate">
                  {node.level === 0 ? 'You' : node.name}
                </p>
                <p className="text-[10px] text-ink-400 truncate">
                  {node.personalOrders} orders
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-1 mt-2.5 pt-2 border-t border-border/70">
              <Badge
                variant={node.level === 0 ? 'solid' : 'green'}
                className="text-[10px] px-2 py-0"
              >
                {node.level === 0 ? 'Root' : `Level ${node.level}`}
              </Badge>
              {node.hasChildren ? (
                <button
                  type="button"
                  onClick={() => toggleNode(node)}
                  className="inline-flex items-center gap-0.5 text-[11px] font-bold text-primary-700 hover:text-primary-800"
                >
                  {isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : isOpen ? (
                    <>
                      Hide <ChevronDown className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      Expand <ChevronRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              ) : (
                <span className="text-[10px] text-ink-400">Leaf</span>
              )}
            </div>
          </motion.div>
        </Tooltip>

        <AnimatePresence initial={false}>
          {isOpen && children.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-col items-center overflow-visible"
            >
              <div className="w-px h-6 bg-primary-300" />
              <div className="relative flex items-start gap-4 pt-4">
                {children.length > 1 && (
                  <div className="absolute top-0 left-20 right-20 h-px bg-primary-300" />
                )}
                {children.map((child) => (
                  <div
                    key={child.id}
                    className="flex flex-col items-center relative"
                  >
                    <div className="w-px h-4 bg-primary-300 -mt-4" />
                    {renderBranch(child)}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <Card padding="none" className="overflow-hidden">
      {/* Zoom / Pan Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-border bg-canvas/70">
        <p className="text-xs text-ink-600">
          Click <strong>Expand</strong> on any node to lazy-load downlines •
          Drag canvas to pan
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(2)))}
            className="w-8 h-8 rounded-lg border border-border bg-white flex items-center justify-center hover:bg-primary-50"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-ink-900 min-w-[44px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(1.3, +(z + 0.1).toFixed(2)))}
            className="w-8 h-8 rounded-lg border border-border bg-white flex items-center justify-center hover:bg-primary-50"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Reset view"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            className="h-8 px-2.5 rounded-lg border border-border bg-white text-xs font-semibold flex items-center gap-1 hover:bg-primary-50"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Interactive Pan/Zoom Canvas */}
      <div
        onMouseDown={(e) => {
          dragging.current = true;
          dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
        }}
        onMouseMove={(e) => {
          if (!dragging.current) return;
          setPan({
            x: e.clientX - dragStart.current.x,
            y: e.clientY - dragStart.current.y,
          });
        }}
        onMouseUp={() => {
          dragging.current = false;
        }}
        onMouseLeave={() => {
          dragging.current = false;
        }}
        className="overflow-x-auto min-h-[420px] p-8 cursor-grab active:cursor-grabbing bg-[radial-gradient(#DDF1E0_1px,transparent_1px)] [background-size:18px_18px]"
      >
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'top center',
          }}
          className="inline-flex min-w-full justify-center transition-transform duration-75"
        >
          {renderBranch(root)}
        </div>
      </div>
    </Card>
  );
}

export default function AgentNetworkPage() {
  const [viewMode, setViewMode] = useState<'tree' | 'list'>('tree');
  const [levelFilter, setLevelFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'earnings' | 'orders'>('earnings');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['agent-network'],
    queryFn: getNetworkOverview,
  });

  const filteredList = useMemo(() => {
    let nodes = data?.nodes ?? [];
    if (levelFilter !== 'all') {
      nodes = nodes.filter((n) => n.level === Number(levelFilter));
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      nodes = nodes.filter(
        (n) =>
          n.name.toLowerCase().includes(q) ||
          n.code.toLowerCase().includes(q) ||
          n.city.toLowerCase().includes(q)
      );
    }
    return [...nodes].sort((a, b) =>
      sortBy === 'earnings'
        ? b.earningsForYou - a.earningsForYou
        : b.personalOrders - a.personalOrders
    );
  }, [data, levelFilter, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredList.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filteredList.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const columns: TableColumn<NetworkNode>[] = [
    {
      key: 'agent',
      header: 'Agent',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.name} size="sm" />
          <div>
            <p className="font-bold text-ink-900">{row.name}</p>
            <p className="text-xs text-ink-400">
              {row.maskedMobile} • {row.city}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'level',
      header: 'Level',
      render: (row) => <Badge variant="green">Level {row.level}</Badge>,
    },
    {
      key: 'joined',
      header: 'Joined',
      render: (row) => <span className="text-ink-600">{row.joinedDate}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusPill status={row.status} />,
    },
    {
      key: 'orders',
      header: 'Orders',
      align: 'right',
      render: (row) => <span className="font-semibold">{row.personalOrders}</span>,
    },
    {
      key: 'earnings',
      header: 'Earnings For You',
      align: 'right',
      render: (row) => (
        <span className="font-extrabold text-primary-800">
          {formatINR(row.earningsForYou)}
        </span>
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
        {/* Header + Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-900">
              My Network
            </h1>
            <p className="text-sm text-ink-600 mt-0.5">
              Explore your referral downlines across up to 10 levels
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-36">
              <Select
                aria-label="Filter by level"
                value={levelFilter}
                onChange={(e) => {
                  setLevelFilter(e.target.value);
                  setPage(1);
                }}
                options={[
                  { label: 'All Levels', value: 'all' },
                  ...Array.from({ length: 10 }, (_, i) => ({
                    label: `Level ${i + 1}`,
                    value: String(i + 1),
                  })),
                ]}
              />
            </div>

            <Tabs
              layoutId="networkViewToggle"
              activeId={viewMode}
              onChange={(id) => setViewMode(id as 'tree' | 'list')}
              items={[
                {
                  id: 'tree',
                  label: 'Tree',
                  icon: <Network className="w-4 h-4" />,
                },
                {
                  id: 'list',
                  label: 'List',
                  icon: <List className="w-4 h-4" />,
                },
              ]}
            />
          </div>
        </div>

        {/* Summary Strip */}
        {isLoading || !data ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Downlines"
              value={data.stats.totalDownlines}
              icon={<Users className="w-5 h-5" />}
            />
            <StatCard
              label="Level 1 Direct"
              value={data.stats.level1Count}
              icon={<UserCheck className="w-5 h-5" />}
            />
            <StatCard
              label="Active This Month"
              value={data.stats.activeThisMonth}
              icon={<Award className="w-5 h-5" />}
            />
            <StatCard
              label="Deepest Level"
              value={data.stats.topLevel}
              icon={<Layers className="w-5 h-5" />}
            />
          </div>
        )}

        {/* Main Content: Tree or List */}
        {isLoading || !data ? (
          <Skeleton className="h-[420px] rounded-2xl" />
        ) : viewMode === 'tree' ? (
          <InteractiveOrgTree
            root={data.root}
            initialL1={data.nodes.filter((n) => n.level === 1).slice(0, 3)}
          />
        ) : (
          <Card padding="md" className="space-y-4">
            {/* Level Tabs L1–L10 */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => {
                  setLevelFilter('all');
                  setPage(1);
                }}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-bold shrink-0 border transition-colors',
                  levelFilter === 'all'
                    ? 'bg-primary-700 text-white border-primary-700'
                    : 'bg-white text-ink-600 border-border hover:bg-primary-50'
                )}
              >
                All ({data.nodes.length})
              </button>
              {Array.from({ length: 10 }, (_, i) => i + 1).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setLevelFilter(String(lvl));
                    setPage(1);
                  }}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-bold shrink-0 border transition-colors',
                    levelFilter === String(lvl)
                      ? 'bg-primary-700 text-white border-primary-700'
                      : 'bg-white text-ink-600 border-border hover:bg-primary-50'
                  )}
                >
                  L{lvl} ({data.levelCounts[lvl] ?? 0})
                </button>
              ))}
            </div>

            {/* Search & Sort */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <SearchBar
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                placeholder="Search agent name, city, or code..."
                className="w-full sm:w-80"
              />
              <button
                type="button"
                onClick={() =>
                  setSortBy((s) => (s === 'earnings' ? 'orders' : 'earnings'))
                }
                className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl border border-border bg-white text-xs font-bold text-ink-900 hover:bg-primary-50 self-start sm:self-auto"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-primary-700" />
                Sort by: {sortBy === 'earnings' ? 'Highest Earnings' : 'Most Orders'}
              </button>
            </div>

            {paginated.length === 0 ? (
              <EmptyState
                title="No downlines at this level yet"
                description="Share your referral code to invite farmers and unlock deeper commission tiers."
                actionLabel="Show All Levels"
                onAction={() => {
                  setLevelFilter('all');
                  setSearch('');
                }}
              />
            ) : (
              <>
                <Table columns={columns} data={paginated} />
                <Pagination
                  page={currentPage}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </>
            )}
          </Card>
        )}
      </div>
    </PageTransition>
  );
}
