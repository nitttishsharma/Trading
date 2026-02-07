# Trade Analytics & Journaling System

A professional-grade personal trading operating system built with engineering discipline for analyzing Zerodha trades. Now a full multi-user platform with automated API synchronization and behavioral insights.

## 🚀 Key Features

- � **Multi-User Platform** - Secure login/signup powered by Supabase Auth with RLS data isolation.
- 🔌 **Zerodha API Sync** - One-click trade fetching via Kite Connect (no more CSV downloads).
- ⚙️ **Personal Broker Config** - Manage your own API Keys and Secrets in your account settings.
- 📈 **Advanced Analytics** - Interactive Equity Curve (PnL growth) and activity Heatmap.
- 🧠 **Behavioral Insights** - Performance breakdown by day of week and symbol volume.
- � **Trade Journaling** - Detailed execution ledger to log setups, reasons, and emotions.
- 🔄 **CSV Import** - Legacy support for uploading Zerodha tradebook CSV files.
- 🎯 **Smart Deduplication** - Seamlessly merge data from both CSV and API sources.

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Visualization**: Recharts (High-performance trading charts)
- **Database/Auth**: Supabase (PostgreSQL + RLS + GoTrue)
- **Broker API**: Zerodha Kite Connect API
- **Utilities**: PapaParse, Lucide Icons

## 🏁 Roadmap

- [x] **Phase 1**: CSV Import & Basic Analytics
- [x] **Phase 2**: Zerodha API Integration & OAuth
- [x] **Phase 3**: Advanced Analytics & Heatmaps
- [x] **Phase 4**: Multi-user, Auth & Per-User Keys
- [x] **Phase 4.5**: Trade Journaling (Ledger + Notes)

## 🏗️ Getting Started

### Prerequisites

- Node.js 18+
- Supabase project
- Zerodha Kite Connect developer account (Optional: for API Sync)

### Installation & Setup

1. **Clone & Install**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   Create a `.env.local` file:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
   # Global keys are now optional as users provide their own in Settings
   ```

3. **Database Migrations**
   Run the SQL scripts in `supabase/migrations/` in numerical order:
   - `001_create_trades_table.sql`
   - `002_create_trading_days_table.sql`
   - `003_create_trade_notes_table.sql`
   - `004_add_user_id.sql`
   - `005_user_settings.sql`

4. **Run**
   ```bash
   npm run dev
   ```

## 📈 Usage

### 1. Manual Journaling
Go to the **History** page, select any trade from your ledger, and log your thoughts, set up used, and emotional state during execution.

### 2. API Synchronization
1. Go to **Settings** and enter your Kite API Key and Secret.
2. Click **Sync Zerodha API** on the dashboard.
3. Your performance charts and heatmap will update in real-time.

## 📂 Project Structure

```
trade-analytics/
├── app/
│   ├── api/sync/           # Zerodha data sync engine
│   ├── auth/callback/      # Supabase OAuth handler
│   ├── history/            # Execution ledger & journaling
│   ├── settings/           # User broker configuration
│   └── dashboard/          # Analytics command center
├── components/             # Reusable UI & Visualizations
├── lib/
│   ├── kite-client.ts      # Broker API wrapper
│   └── csv-parser.ts       # Legacy CSV engine
└── supabase/
    └── migrations/         # Secure database schema
```

## 📜 License

MIT - Built for disciplined traders who want to data-mine their own performance.
