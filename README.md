# Agronexa — Shop • Share • Earn (Frontend)

Complete **frontend-only** Next.js 14 (App Router) application for **Agronexa**, a mobile-first customer-to-agent referral commerce platform for certified Indian agricultural products.

## Tech Stack
- **Next.js 14** (App Router) + **React 18** + **TypeScript (strict)**
- **Tailwind CSS** (custom green agricultural palette, soft shadows, rounded-2xl cards)
- **Framer Motion** (page transitions, staggered cards, count-up numbers, animated tabs, drag-to-dismiss bottom sheets, flying-dot cart feedback, `prefers-reduced-motion` support)
- **TanStack Query** against a typed mock API layer (`lib/fakeApi.ts`) with realistic 400–720ms latency and toggleable error simulation
- **React Hook Form + Zod** validation on all forms
- **Recharts** (lazy-loaded via `next/dynamic`)
- **Zustand** (cart state, role preview switcher, UI animations)
- **lucide-react** icons & **sonner** toasts

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Use the **Dev Preview Role Switcher** pill (bottom-left) to jump instantly between `Visitor`, `Customer`, `Agent`, and `Admin` views, or toggle **Simulate API Error** to inspect error states and retry flows.

## Route Map

### Storefront (`app/(store)/`)
- `/` — Home (Hero, Shop by Category, Popular Products, animated How It Works, Become an Agent stats banner, Testimonials carousel, FAQ accordion)
- `/products` — Product Catalog (search, category chips, desktop filter sidebar / mobile bottom sheet, sort, grid/list toggle, pagination)
- `/products/[slug]` — Product Detail (e.g. `/products/organic-fertilizer`) with gallery zoom/lightbox, Share & Earn bottom sheet (or Become an Agent modal for customers), Add to Cart, specs & reviews tabs
- `/cart` — Single-page two-column Cart & Checkout with address modal, delivery & payment options, coupons (`KISAN10`, `AGRI100`), live total, and leaf-confetti confirmation
- `/orders` — My Orders with status filter tabs
- `/orders/[orderNo]` — Order Detail (e.g. `/orders/ANX1024`) with vertical animated delivery timeline
- `/about` & `/contact` — Brand story & Kisan Helpdesk

### Authentication (`app/(auth)/`)
- `/login` — Mobile/email + password login
- `/register` — Registration with password strength meter and locked referral banner (`/register?ref=DIVYA1023`)
- `/otp` — 6-digit OTP verification with auto-advance, paste support, and 30s resend timer
- `/forgot-password` — Password reset flow
- `/join` — Referral marketing landing page (`/join?ref=DIVYA1023`)

### Agent Portal (`app/agent/`)
- `/agent/dashboard` — Hero Agent Dashboard (4 stat cards, Earnings Overview chart with timeframe switcher, interactive mini Referral Tree, Store Link copy, Invite Agents modal, milestone progress, click sparkline, recent activity)
- `/agent/network` — My Network (interactive zoomable/pannable Tree with lazy-loaded children + searchable/paginated L1–L10 List view)
- `/agent/earnings` — Order & Registration Commission tabs, Level Breakdown bars, filterable transaction ledger + detail drawer + CSV export
- `/agent/withdrawals` — Wallet balance, live fee/net calculator, quick-amount chips, confirmation modal, withdrawal history + detail drawer
- `/agent/profile` — Personal details, verified UPI/Bank payout methods, address book CRUD, QR referral card, security settings
- `/agent/invite` — Store & recruitment share links, printable QR code, top products to share
- `/agent/settings` — Channel alerts, regional language preview, privacy masking

### Admin Panel (`app/admin/`)
- `/admin/dashboard` — KPI overview, Quick Actions grid, Weekly New Agents & Orders vs Commission charts, Top Agents leaderboard, inline Approve/Reject withdrawal queue
- `/admin/agents` & `/admin/agents/[id]` — Agent directory, Suspend/Activate, full profile with Downlines, Commissions, Withdrawals, Activity Log & audited Referrer Reassignment
- `/admin/commissions` — 10-level Order & Registration rules, 15% margin ceiling warning meter, trigger statuses, hold days, live ₹10,000 Payout Simulator, sticky unsaved-changes bar
- `/admin/withdrawals` — Status queue with counts, bulk selection, CSV batch export, Mark Paid (UTR required) / Reject (reason required), limits configuration
- `/admin/products` — Product table + Add/Edit drawer with image preview & commission override
- `/admin/orders` — Orders table with inline status dropdown editing & order drawer
- `/admin/reports` — Commission, Agent Performance & Payouts reports with CSV export
- `/admin/settings` — General config, RBAC Admin Users & Permissions Matrix, Audit Log with Before/After JSON diff viewer
