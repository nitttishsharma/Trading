-- Migration to add user_id and enable RLS

-- 1. Modify trades table
ALTER TABLE trades ADD COLUMN user_id UUID REFERENCES auth.users DEFAULT auth.uid();
ALTER TABLE trades ALTER COLUMN user_id SET NOT NULL;

-- 2. Modify trading_days table
-- We need to change the primary key or add user_id to it if we want users to have their own day aggregations
ALTER TABLE trading_days ADD COLUMN user_id UUID REFERENCES auth.users DEFAULT auth.uid();
ALTER TABLE trading_days ALTER COLUMN user_id SET NOT NULL;

-- IMPORTANT: Update PK for trading_days to be (user_id, date)
ALTER TABLE trading_days DROP CONSTRAINT trading_days_pkey;
ALTER TABLE trading_days ADD PRIMARY KEY (user_id, date);

-- 3. Modify trade_notes table
ALTER TABLE trade_notes ADD COLUMN user_id UUID REFERENCES auth.users DEFAULT auth.uid();
-- No need for user_id in PK here as trade_id is unique enough, but good for RLS

-- 4. Enable RLS on all tables
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE trading_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE trade_notes ENABLE ROW LEVEL SECURITY;

-- 5. Create Policies
CREATE POLICY "Users can only see their own trades" ON trades
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can only see their own trading days" ON trading_days
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can only see their own trade notes" ON trade_notes
    FOR ALL USING (auth.uid() = user_id);

-- 6. Update Trigger Function to respect user_id
CREATE OR REPLACE FUNCTION refresh_trading_days()
RETURNS TRIGGER AS $$
BEGIN
    -- This is a simplified version. For a production app with many users,
    -- you might want to only update for the specific user_id of the inserted trade.
    
    INSERT INTO trading_days (user_id, date, gross_pnl, total_trades, total_charges, net_pnl, updated_at)
    SELECT 
        user_id,
        date(executed_at) as trade_date,
        SUM(CASE WHEN side = 'SELL' THEN quantity * price ELSE -quantity * price END) as gross_pnl,
        COUNT(*) as total_trades,
        SUM(charges) as total_charges,
        SUM(CASE WHEN side = 'SELL' THEN quantity * price ELSE -quantity * price END) - SUM(charges) as net_pnl,
        NOW() as updated_at
    FROM trades
    WHERE user_id = NEW.user_id AND date(executed_at) = date(NEW.executed_at)
    GROUP BY user_id, date(executed_at)
    ON CONFLICT (user_id, date) 
    DO UPDATE SET 
        gross_pnl = EXCLUDED.gross_pnl,
        total_trades = EXCLUDED.total_trades,
        total_charges = EXCLUDED.total_charges,
        net_pnl = EXCLUDED.net_pnl,
        updated_at = EXCLUDED.updated_at;
        
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- The trigger itself remains the same as it calls the updated function
