export type UserRole = 'visitor' | 'customer' | 'agent' | 'admin';

export type CategorySlug = string;

export interface Category {
  id: string;
  slug: CategorySlug;
  name: string;
  description: string;
  productCount: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  categoryName: string;
  price: number;
  mrp: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  reviewLabel: string;
  stock: number;
  unit: string;
  shortDescription: string;
  description: string;
  highlights: string[];
  images: string[];
  popular?: boolean;
  isNew?: boolean;
  commissionOverridePercent?: number;
  specs: ProductSpec[];
  reviews: ProductReview[];
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  mrp: number;
  image: string;
  unit: string;
  quantity: number;
}

export interface Address {
  id: string;
  name: string;
  mobile: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export type OrderStatus =
  | 'Placed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'cod' | 'upi';

export interface OrderTimelineStep {
  label: string;
  date?: string;
  completed: boolean;
  current?: boolean;
}

export interface Order {
  id: string;
  orderNo: string;
  customerName: string;
  customerMobile: string;
  date: string;
  status: OrderStatus;
  items: {
    productId: string;
    slug: string;
    name: string;
    image: string;
    price: number;
    quantity: number;
  }[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  gst: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Paid' | 'Pending' | 'Refunded';
  shippingAddress: string;
  timeline: OrderTimelineStep[];
  agentCode?: string;
}

export type CommissionType = 'order' | 'registration';
export type CommissionStatus = 'Credited' | 'On Hold' | 'Reversed' | 'Pending';

export interface CommissionTransaction {
  id: string;
  date: string;
  type: CommissionType;
  typeLabel: 'Order Commission' | 'Registration Bonus';
  amount: number;
  status: CommissionStatus;
  level: number;
  orderNo?: string;
  sourceUser: string;
  baseAmount: number;
  rateUsed: string;
  note?: string;
}

export interface LevelBreakdown {
  level: number;
  amount: number;
  count: number;
  rate: string;
}

export type WithdrawalStatus = 'Pending' | 'Approved' | 'Paid' | 'Rejected';

export interface Withdrawal {
  id: string;
  agentId: string;
  agentName: string;
  agentCode: string;
  date: string;
  amount: number;
  fee: number;
  netAmount: number;
  status: WithdrawalStatus;
  payoutMethod: string;
  txnReference?: string;
  remarks?: string;
  processedAt?: string;
}

export type AgentStatus = 'Active' | 'Suspended';

export interface NetworkNode {
  id: string;
  name: string;
  code: string;
  maskedMobile: string;
  level: number;
  parentId: string | null;
  joinedDate: string;
  status: AgentStatus;
  personalOrders: number;
  earningsForYou: number;
  totalDownlines: number;
  city: string;
  hasChildren: boolean;
}

export interface EarningsChartPoint {
  label: string;
  earnings: number;
  orders: number;
  registrations: number;
}

export type EarningsRange = '30d' | '3m' | '6m' | '12m';

export interface AgentSummary {
  id: string;
  name: string;
  firstName: string;
  email: string;
  mobile: string;
  referralCode: string;
  referralLink: string;
  availableBalance: number;
  totalEarnings: number;
  thisMonthEarnings: number;
  monthGrowthPercent: number;
  activeDownlines: number;
  pendingWithdrawal: number;
  linkClicks: number;
  clickSparkline: number[];
  milestoneCurrent: number;
  milestoneTarget: number;
  milestoneBadge: string;
  payoutUpi: string;
  payoutBank?: {
    accountHolder: string;
    accountNumberMasked: string;
    ifsc: string;
    bankName: string;
  };
  minWithdrawal: number;
  maxWithdrawal: number;
  withdrawalFeePercent: number;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  type: 'commission' | 'network' | 'withdrawal' | 'order';
}

export interface AdminAgent {
  id: string;
  name: string;
  mobile: string;
  email: string;
  code: string;
  city: string;
  state: string;
  status: AgentStatus;
  referrerName: string;
  referrerCode: string;
  level1Count: number;
  totalDownlines: number;
  totalEarnings: number;
  availableBalance: number;
  personalOrders: number;
  joinedDate: string;
  payoutUpi: string;
}

export interface CommissionLevelRule {
  level: number;
  enabled: boolean;
  valueType: 'percent' | 'fixed';
  value: number;
}

export interface CommissionSettings {
  orderRules: CommissionLevelRule[];
  registrationRules: CommissionLevelRule[];
  triggerStatuses: OrderStatus[];
  holdPeriodDays: number;
  commissionableBasis: 'subtotal_excl_all' | 'subtotal_incl_tax' | 'grand_total';
  registrationAfterFirstOrder: boolean;
  rateCeilingPercent: number;
  skipSuspendedAgents: 'skip' | 'hold';
  version: number;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  before: Record<string, string | number | boolean>;
  after: Record<string, string | number | boolean>;
}

export interface AdminUserRole {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Admin' | 'Finance' | 'Support';
  status: 'Active' | 'Inactive';
  lastActive: string;
}
