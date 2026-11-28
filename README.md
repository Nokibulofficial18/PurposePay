# PurposePay — Financial Trust & Liquidity Layer for Bangladesh MFS

> **“Know where cash is available. Know where your money goes.”**  
> **Competition:** Aethermind 2026 National Innovation Challenge — Round 1 Preliminary Submission  
> **Submission Type:** 100% Static Client-Side Frontend Prototype & Architectural Documentation

---

## 1. Overview & Problem Statement in Bangladesh

Bangladesh’s Mobile Financial Services (MFS) ecosystem processes millions of daily cash-outs and peer-to-peer transfers, yet everyday users and community donors still face two structural trust gaps:

1. **Wasted Cash-Out Trips & Float Uncertainty:**  
   Customers needing to withdraw `৳10,000–৳25,000` frequently walk from shop to shop in neighborhoods like Mohakhali, Badda, or Dhanmondi only to hear *"ভাই, এখন এত ক্যাশ নেই"* ("Brother, I don't have enough cash float right now"). At the same time, exposing an agent's exact cash drawer balance online would create severe physical security and robbery risks for shopkeepers.
2. **Opaque Fundraising & Personal Wallet Mixing:**  
   Emergency medical appeals, flood relief drives, and student initiatives in Bangladesh rely on personal MFS numbers posted on social media. Once donations land in a personal wallet, they mix with everyday personal funds—giving donors zero visibility into total funds collected, how money is withdrawn, or whether disbursements actually paid hospital/supplier bills.

### Core Differentiators of PurposePay

PurposePay operates strictly as an **experience and transparency layer** designed to sit atop licensed MFS rails:

- **Privacy-Safe Cash-Out Liquidity Bands + 15-Minute Cash Reservations:**  
  Instead of exposing exact cash amounts, agents broadcast safe liquidity bands (**High:** `> ৳20,000`, **Medium:** `৳5,000 – ৳20,000`, **Low:** `< ৳5,000`) paired with live freshness stamps (`Updated 2 mins ago`). Users filter by minimum required payout (`"Can pay me at least ৳10,000"`) and lock a **15-minute cash reservation** with a counter verification code and QR visual before walking over.
- **Dual-Wallet Send-Time Routing (Personal vs. Purpose Wallet):**  
  When sending money to a recipient with an active verified cause, senders explicitly choose between a private **Personal Wallet** transfer or a segregated **Purpose Wallet** contribution.
- **Append-Only Public Campaign Ledger & Guardian Co-Sign:**  
  Every Purpose Wallet inflow and disbursement is published on a public, append-only ledger where `Held Balance = Total Inflow − Total Outflow`. Organizers must attach a stated withdrawal reason, payout channel, supporting voucher reference, and simulated `2-of-3` guardian co-approval.
- **Rich Send Anti-Spoofing Receipts:**  
  Combats fake SMS screenshot scams by anchoring verification exclusively to in-app cryptographic-style receipts.

---

## 2. Two-Minute Judge Walkthrough Guide

Follow this 2-minute interactive path to experience how unified state connects every screen live:

1. **Inspect Dual Wallets & Rich Send Security (`/`):**
   - Review **Tanvir Ahmed’s** Personal Wallet (`৳18,450`) alongside the segregated Purpose Wallet (`৳64,500 / ৳1,00,000`).
   - Click **EN | বাং** in the top bar to verify instant bilingual English / বাংলা switching.
   - Click **Preview Rich Send Alert** (or the notification bell) to inspect the authenticated Rich Send notification drawer and anti-spoofing warning.
2. **Reserve Physical Cash at a Nearby Agent (`/agents`):**
   - Enter `10000` in the **"Can pay me at least ৳"** smart filter (or click `≥ ৳10,000`). Low-liquidity (`< ৳5,000`) agents automatically filter out on both the list and the custom Dhaka vector map.
   - Click **Reserve Cash** on **Bismillah Telecom & MFS Point**, lock `৳10,000`, and observe the **6-digit counter code**, **stylized QR**, and live ticking **15:00 countdown banner** across `/agents` and `/`.
   - Click **Simulate Payout** on the reservation banner (or modal) to complete the payout loop, debit your Personal Wallet, and open the official receipt.
3. **Execute a Dual-Wallet Purpose Transfer (`/send`):**
   - Click the quick-select chip **"Nadia Islam — Has Active Purpose Campaign"** (or test **"Karim Uddin — Personal Only"** to compare).
   - Confirm Nadia’s verified KYC profile (Step 2) and choose **Purpose Wallet: "Medical Support for Rahim"** (Step 3).
   - Enter `৳2,000` (Step 4), enter demo PIN `1234` (Step 5), and inspect the generated receipt (Step 6).
4. **Verify Live Campaign & Public Ledger Sync (`/campaigns` & `/ledger`):**
   - Navigate to `/campaigns` or click **Inspect Live on Public Ledger** from the receipt.
   - Confirm **"Medical Support for Rahim"** immediately increased by `+৳2,000` (from `৳64,500` to `৳66,500`), donor count incremented, and your new `DONATION IN` row sits at the top of `/ledger`.
   - Click **Simulate Withdrawal** on `/campaigns` or `/ledger` to publish a reason-documented, `2/3 Guardians Approved` disbursement and watch `Held Purpose Balance` recalculate instantaneously.

---

## 3. Tech Stack & Folder Architecture

- **Framework:** React 18 + Vite 6 (ES Modules, JavaScript)
- **Styling:** Tailwind CSS 3 with custom institutional dark-fintech design tokens
- **Routing:** `react-router-dom` v6 (`vercel.json` + `public/_redirects` included for zero-404 SPA routing)
- **Icons:** `lucide-react`
- **Data Visualization:** `recharts` (7-day Personal vs. Purpose flow & Ledger Inflow vs. Outflow charts)

```text
src/
├── assets/
│   └── BrandAssets.jsx            # Custom PurposePay SVG mark, KYC avatars, deterministic offline SVG QR
├── components/
│   ├── common/                    # Button, Badge, Card, Modal, Toast, EmptyState, DemoBanner
│   ├── layout/                    # AppShell, DesktopSidebar, MobileBottomNav, TopHeader, NotificationDrawer
│   ├── wallet/                    # WalletBalanceCard, TransactionRow, ReceiptModal
│   ├── agents/                    # InteractiveMapCanvas, AgentCard, LiquidityBadge, ReservationModal, ActiveReservationBanner
│   └── campaigns/                 # CampaignProgressCard, LedgerRow, WithdrawalRequestModal
├── context/
│   └── PurposePayContext.jsx      # Unified client-side React Context powering wallets, reservations, campaigns & ledger
├── data/
│   └── mockData.js                # Fictional Bangladesh-contextualized seed data (BDT ৳, Dhaka corridor, EN/বাংলা strings)
├── hooks/
│   └── useCountdown.js            # Live 15:00 second-by-second countdown hook for cash reservations
├── pages/
│   ├── HomeDashboard.jsx          # /          — Dual wallets, 7-day flow chart, quick dock & recent activity
│   ├── AgentFinder.jsx            # /agents    — Liquidity-band filter & custom offline Dhaka dark vector map
│   ├── SendMoney.jsx              # /send      — 6-step validated Dual-Wallet transfer wizard
│   ├── PurposeCampaigns.jsx       # /campaigns — Flagship + secondary campaigns, proofs & withdrawal simulator
│   ├── TransparentLedger.jsx      # /ledger    — Public audit totals, inflow/outflow chart & append-only rows
│   └── ProfileSettings.jsx        # /profile   — Identity card, EN/বাং switch, privacy toggles & full history
├── utils/
│   └── formatters.js              # South Asian lakh/thousand BDT formatter (৳1,00,000), IDs & band validators
├── App.jsx
├── main.jsx
└── index.css
```

---

## 4. Local Setup Instructions

**Prerequisites:** Node.js `v18+` and `npm`.

```bash
# 1. Install dependencies
npm install

# 2. Start local development server (http://localhost:5173)
npm run dev

# 3. Run ESLint static code checks
npm run lint

# 4. Build static production bundle into dist/
npm run build

# 5. Preview production build locally
npm run preview
```

---

## 5. Static Deployment Guide (Vercel & Netlify)

Because PurposePay is a pure static Single-Page Application (SPA), both `vercel.json` and `public/_redirects` are pre-configured so direct refreshes on `/agents`, `/send`, `/campaigns`, `/ledger`, or `/profile` never return `404`.

### Deploy on Vercel (Zero-Config)
1. Push this repository to GitHub / GitLab / Bitbucket.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Vercel automatically detects **Vite**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy** — `vercel.json` handles SPA route rewrites out of the box.

### Deploy on Netlify
1. Push this repository to your Git provider or run `npm run build` locally.
2. In Netlify, choose **Add new site → Import an existing project** (or drag-and-drop the `dist/` folder).
3. Verify build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click **Deploy site** — `public/_redirects` is automatically copied into `dist/_redirects` by Vite.

---

## 6. Aethermind 2026 Round 1 Compliance Statement

This repository strictly complies with all **Aethermind 2026 National Innovation Challenge (Round 1 Preliminary Submission)** rules:

- **100% Static Frontend Prototype:** Zero backend servers (no Express, FastAPI, Node servers, serverless functions, or mock servers).
- **Zero Databases or Schemas:** No SQL, Prisma, Mongoose, Firebase, or Supabase SDKs.
- **Zero External API / Network Calls:** No `fetch()` or `axios` requests, and zero third-party map API keys (uses a bespoke interactive offline SVG/CSS vector map of Dhaka).
- **Zero Payment Gateways, Real KYC, or AI/ML Inference:** Every balance, transfer, 15-minute reservation, KYC badge, and ledger entry is simulated entirely in client-side React state (`Context` + `useState`) using fictional demonstration personas (`Tanvir Ahmed`, `Nadia Islam`, `"Medical Support for Rahim"`).
- **Explicit Simulation Labelling:** Prominent `"Simulated Demo Data — Round 1 Prototype"` badges appear across the Dashboard, Wallet Cards, Agent Map, and Public Campaign Ledger.

---

## 7. Disclosure of AI Tools & Open-Source Libraries

In full transparency under competition guidelines:

- **AI Engineering & Design Assistance:** Scaffolded, architected, and verified using **Google Antigravity** (powered by LLM coding assistance) for UI component implementation, fictional Dhaka dataset generation, SVG vector map authoring, and documentation structuring.
- **Open-Source Libraries Used:**
  - [`react`](https://react.dev/) & [`react-dom`](https://react.dev/) (MIT) — Component architecture and state management
  - [`vite`](https://vite.dev/) & [`@vitejs/plugin-react`](https://github.com/vitejs/vite-plugin-react) (MIT) — Static frontend bundler and dev server
  - [`react-router-dom`](https://reactrouter.com/) (MIT) — Client-side SPA routing
  - [`tailwindcss`](https://tailwindcss.com/), [`postcss`](https://postcss.org/), [`autoprefixer`](https://github.com/postcss/autoprefixer) (MIT) — Utility-first styling and custom fintech design tokens
  - [`lucide-react`](https://lucide.dev/) (ISC) — Clean UI iconography
  - [`recharts`](https://recharts.org/) (MIT) — Cashflow and public ledger data visualizations
