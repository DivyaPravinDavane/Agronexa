import { INITIAL_ADDRESSES } from '@/data/orders';
import { useAppStore } from '@/stores/useAppStore';
import type {
  Address,
  AdminAgent,
  AdminUserRole,
  AgentStatus,
  AgentSummary,
  AppNotification,
  AuditLogEntry,
  Category,
  CommissionSettings,
  CommissionTransaction,
  CommissionType,
  EarningsChartPoint,
  EarningsRange,
  LevelBreakdown,
  NetworkNode,
  Order,
  OrderStatus,
  Product,
  Withdrawal,
  WithdrawalStatus,
} from '@/types';

let addressesDb: Address[] = [...INITIAL_ADDRESSES];

function checkSimulatedError(skipError = false) {
  if (
    !skipError &&
    typeof window !== 'undefined' &&
    useAppStore.getState().simulateError
  ) {
    throw new Error(
      'Unable to connect to Agronexa servers. Please check your connection and try again.'
    );
  }
}

async function apiFetch<T>(
  url: string,
  init?: RequestInit,
  skipError = false
): Promise<T> {
  checkSimulatedError(skipError);
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    const msg =
      errBody?.error?.message || `Request failed with status ${res.status}`;
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

// Storefront APIs
export async function getCategories(): Promise<Category[]> {
  return apiFetch<Category[]>('/api/categories');
}

export async function getProducts(params?: {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  sort?: 'popular' | 'price-asc' | 'price-desc' | 'newest';
}): Promise<Product[]> {
  const qs = new URLSearchParams();
  if (params?.search) qs.set('search', params.search);
  if (params?.category) qs.set('category', params.category);
  if (params?.sort) qs.set('sort', params.sort);
  const query = qs.toString();
  let list = await apiFetch<Product[]>(`/api/products${query ? `?${query}` : ''}`);
  if (params?.minPrice !== undefined) {
    list = list.filter((p) => p.price >= params.minPrice!);
  }
  if (params?.maxPrice !== undefined) {
    list = list.filter((p) => p.price <= params.maxPrice!);
  }
  if (params?.minRating !== undefined && params.minRating > 0) {
    list = list.filter((p) => p.rating >= params.minRating!);
  }
  if (params?.inStockOnly) {
    list = list.filter((p) => p.stock > 0);
  }
  return list;
}

export async function getProduct(slug: string): Promise<Product | null> {
  checkSimulatedError();
  const res = await fetch(`/api/products/${encodeURIComponent(slug)}`, {
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Failed to load product');
  return res.json();
}

export async function getOrders(status?: string): Promise<Order[]> {
  const qs = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
  return apiFetch<Order[]>(`/api/orders${qs}`);
}

export async function getOrderByNo(orderNo: string): Promise<Order | null> {
  checkSimulatedError();
  const res = await fetch(`/api/orders/${encodeURIComponent(orderNo)}`, {
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Failed to load order');
  return res.json();
}

export async function placeOrder(
  payload: Omit<Order, 'id' | 'orderNo' | 'date' | 'timeline'>
): Promise<Order> {
  return apiFetch<Order>(
    '/api/orders',
    { method: 'POST', body: JSON.stringify(payload) },
    true
  );
}

// Address book stored client-side (no separate Address table in DB)
export async function getAddresses(): Promise<Address[]> {
  return [...addressesDb];
}

export async function saveAddress(
  addr: Omit<Address, 'id'> & { id?: string }
): Promise<Address> {
  if (addr.isDefault) {
    addressesDb = addressesDb.map((a) => ({ ...a, isDefault: false }));
  }
  if (addr.id) {
    addressesDb = addressesDb.map((a) =>
      a.id === addr.id ? ({ ...a, ...addr } as Address) : a
    );
    return addressesDb.find((a) => a.id === addr.id)!;
  }
  const created: Address = { ...addr, id: `addr-${Date.now()}` };
  addressesDb = [created, ...addressesDb];
  return created;
}

export async function deleteAddress(id: string): Promise<boolean> {
  addressesDb = addressesDb.filter((a) => a.id !== id);
  return true;
}

// Agent APIs
export async function getAgentSummary(): Promise<{
  summary: AgentSummary;
  recentActivity: { id: string; text: string; time: string; badge: string }[];
}> {
  return apiFetch('/api/agent/summary');
}

export async function getEarningsChart(
  range: EarningsRange
): Promise<EarningsChartPoint[]> {
  const res = await apiFetch<{ chartSeries: EarningsChartPoint[] }>(
    `/api/agent/earnings?type=order&range=${encodeURIComponent(range)}`
  );
  return res.chartSeries ?? [];
}

export async function getEarnings(type: CommissionType): Promise<{
  totalEarnings: number;
  typeTotal: number;
  thisMonth: number;
  overallThisMonth: number;
  growthPercent: number;
  breakdown: LevelBreakdown[];
  transactions: CommissionTransaction[];
  allTransactions: CommissionTransaction[];
}> {
  return apiFetch(`/api/agent/earnings?type=${encodeURIComponent(type)}`);
}

export async function getNetworkOverview(): Promise<{
  root: NetworkNode;
  nodes: NetworkNode[];
  levelCounts: Record<number, number>;
  stats: {
    totalDownlines: number;
    level1Count: number;
    activeThisMonth: number;
    topLevel: number;
  };
}> {
  return apiFetch('/api/agent/network');
}

export async function getNetworkChildren(nodeId: string): Promise<NetworkNode[]> {
  return apiFetch<NetworkNode[]>(
    `/api/agent/network?parentId=${encodeURIComponent(nodeId)}`
  );
}

export async function getWithdrawals(): Promise<{
  summary: AgentSummary;
  withdrawals: Withdrawal[];
}> {
  const [summaryRes, wdRes] = await Promise.all([
    getAgentSummary(),
    apiFetch<{ withdrawals: Withdrawal[] }>('/api/agent/withdrawals'),
  ]);
  return {
    summary: summaryRes.summary,
    withdrawals: wdRes.withdrawals,
  };
}

export async function requestWithdrawal(amount: number): Promise<Withdrawal> {
  return apiFetch<Withdrawal>(
    '/api/agent/withdrawals',
    { method: 'POST', body: JSON.stringify({ amount }) },
    true
  );
}

export async function updateAgentProfile(payload: {
  name?: string;
  email?: string;
  mobile?: string;
  payoutUpi?: string;
  payoutBank?: AgentSummary['payoutBank'];
}): Promise<AgentSummary> {
  const res = await apiFetch<{ summary: AgentSummary }>(
    '/api/agent/summary',
    { method: 'PATCH', body: JSON.stringify(payload) },
    true
  );
  return res.summary;
}

export async function getNotifications(): Promise<AppNotification[]> {
  return apiFetch<AppNotification[]>('/api/notifications', undefined, true);
}

export async function markAllNotificationsRead(): Promise<AppNotification[]> {
  return apiFetch<AppNotification[]>(
    '/api/notifications',
    { method: 'PATCH' },
    true
  );
}

// Admin APIs
export async function getAdminDashboard(): Promise<{
  stats: {
    totalAgents: number;
    totalOrders: number;
    totalEarnings: number;
    commissionPayable: number;
    pendingWithdrawalsAmount: number;
    pendingWithdrawalsCount: number;
  };
  weeklyAgents: { week: string; agents: number }[];
  ordersVsCommission: { month: string; ordersValue: number; commission: number }[];
  topAgents: AdminAgent[];
  recentWithdrawals: Withdrawal[];
}> {
  return apiFetch('/api/admin/dashboard');
}

export async function getAdminAgents(): Promise<AdminAgent[]> {
  return apiFetch<AdminAgent[]>('/api/admin/agents');
}

export async function getAdminAgentById(id: string): Promise<{
  agent: AdminAgent;
  downlines: NetworkNode[];
  commissions: CommissionTransaction[];
  withdrawals: Withdrawal[];
  activity: AuditLogEntry[];
}> {
  return apiFetch(`/api/admin/agents/${encodeURIComponent(id)}`);
}

export async function updateAdminAgentStatus(
  id: string,
  status: AgentStatus
): Promise<AdminAgent> {
  return apiFetch<AdminAgent>(
    '/api/admin/agents',
    { method: 'PATCH', body: JSON.stringify({ id, status }) },
    true
  );
}

export async function reassignAgentReferrer(
  id: string,
  newReferrerCode: string,
  reason: string
): Promise<AdminAgent> {
  return apiFetch<AdminAgent>(
    '/api/admin/agents',
    {
      method: 'PATCH',
      body: JSON.stringify({ id, newReferrerCode, reason }),
    },
    true
  );
}

export async function getCommissionSettings(): Promise<CommissionSettings> {
  return apiFetch<CommissionSettings>('/api/admin/commissions');
}

export async function updateCommissionSettings(
  next: CommissionSettings
): Promise<CommissionSettings> {
  return apiFetch<CommissionSettings>(
    '/api/admin/commissions',
    { method: 'PUT', body: JSON.stringify(next) },
    true
  );
}

export async function getAdminWithdrawals(): Promise<{
  withdrawals: Withdrawal[];
  limits: { min: number; max: number; feePercent: number };
}> {
  return apiFetch('/api/admin/withdrawals');
}

export async function processAdminWithdrawal(
  id: string,
  status: WithdrawalStatus,
  meta?: { txnReference?: string; remarks?: string }
): Promise<Withdrawal> {
  return apiFetch<Withdrawal>(
    '/api/admin/withdrawals',
    {
      method: 'PATCH',
      body: JSON.stringify({ id, status, ...meta }),
    },
    true
  );
}

export async function updateWithdrawalLimits(limits: {
  min: number;
  max: number;
  feePercent: number;
}): Promise<{ min: number; max: number; feePercent: number }> {
  return apiFetch(
    '/api/admin/withdrawals',
    { method: 'PATCH', body: JSON.stringify({ limits }) },
    true
  );
}

export async function saveAdminProduct(
  product: Partial<Product> & { id?: string }
): Promise<Product> {
  return apiFetch<Product>(
    '/api/products',
    { method: 'POST', body: JSON.stringify(product) },
    true
  );
}

export async function updateAdminOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<Order> {
  return apiFetch<Order>(
    '/api/orders',
    { method: 'PATCH', body: JSON.stringify({ orderId, status }) },
    true
  );
}

export async function getAdminSettingsData(): Promise<{
  adminUsers: AdminUserRole[];
  auditLogs: AuditLogEntry[];
}> {
  return apiFetch('/api/admin/settings');
}
