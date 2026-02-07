# Setup Guide - Trade Analytics System

## Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Fill in:
   - **Name**: trade-analytics
   - **Database Password**: (create a strong password and save it)
   - **Region**: Choose closest to you
4. Click "Create new project" and wait for setup to complete (~2 minutes)

## Step 2: Get Supabase Credentials

1. In your Supabase project dashboard, click the ⚙️ Settings icon
2. Go to **API** section
3. Copy the following:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **anon public** key (long string starting with `eyJ...`)

## Step 3: Configure Environment Variables

1. Open the `.env.local` file in your project root
2. Replace the placeholder values:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
   ```

## Step 4: Run Database Migrations

1. In Supabase dashboard, click the 🗄️ SQL Editor icon
2. Run each file in `supabase/migrations/` in numerical order:
   - `001_create_trades_table.sql`
   - `002_create_trading_days_table.sql`
   - `003_create_trade_notes_table.sql`
   - `004_add_user_id.sql` (Enables Multi-User & Security)

## Step 5: Configure Supabase Authentication

1. In Supabase dashboard, go to **Authentication → Providers**
2. Ensure **Email** is enabled.
3. (Optional) Disable "Confirm email" for faster local testing, but keep it on for production.
4. Go to **Authentication → URL Configuration**
5. Set **Site URL** to `http://localhost:3000`
6. Add `http://localhost:3000/**` to **Redirect URLs**.

## Step 6: Create Zerodha App (Optional for API Sync)

1. Register at [kite.trade](https://kite.trade)
2. Create app with redirect: `http://localhost:3000/api/auth/zerodha/callback`
3. Add keys to `.env.local`

## Step 6: Test CSV Upload

1. Download a sample tradebook CSV from Zerodha Console:
   - Login to [console.zerodha.com](https://console.zerodha.com)
   - Go to **Reports → Tradebook**
   - Select date range
   - Click **Download CSV**

2. In your app, go to the Upload page
3. Drag and drop the CSV file or click "Browse Files"
4. Click "Upload & Import Trades"
5. You should see a success message with the number of trades imported

## Step 7: View Dashboard

1. Click "View Dashboard" or navigate to `/dashboard`
2. You should see:
   - Total P&L stats
   - Winning/Losing days count
   - Table of recent trading days

## Troubleshooting

### "Failed to fetch" error
- Check that your Supabase URL and API key are correct in `.env.local`
- Restart the dev server after changing environment variables

### "Insert error" when uploading
- Verify all three database migrations ran successfully
- Check the Supabase logs in the dashboard

### CSV parsing errors
- Ensure you're uploading a Zerodha tradebook CSV (not P&L report or other format)
- Check that the CSV has the required columns

## Next Steps

Once everything is working:
1. Upload more historical trade data
2. Explore the analytics dashboard
3. (Future) Add trade notes for journaling
4. (Future) Set up Zerodha API integration for automatic sync

## Support

If you encounter issues:
1. Check the browser console for errors (F12)
2. Check Supabase logs in the dashboard
3. Verify database schema matches the migration files
