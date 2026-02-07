-- Create trading_days aggregated table
CREATE TABLE IF NOT EXISTS trading_days (
  date DATE PRIMARY KEY,
  gross_pnl NUMERIC(12, 2) DEFAULT 0,
  net_pnl NUMERIC(12, 2) DEFAULT 0,
  total_trades INTEGER DEFAULT 0,
  total_charges NUMERIC(10, 2) DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for date range queries
CREATE INDEX IF NOT EXISTS idx_trading_days_date ON trading_days(date DESC);

-- Function to refresh trading_days aggregation
CREATE OR REPLACE FUNCTION refresh_trading_days()
RETURNS TRIGGER AS $$
BEGIN
  -- Calculate daily aggregates for the trade's execution date
  INSERT INTO trading_days (date, gross_pnl, net_pnl, total_trades, total_charges)
  SELECT 
    DATE(executed_at) as date,
    -- Gross P&L: sum of (sell_value - buy_value) without charges
    SUM(CASE 
      WHEN side = 'SELL' THEN (price * quantity)
      WHEN side = 'BUY' THEN -(price * quantity)
      ELSE 0
    END) as gross_pnl,
    -- Net P&L: gross P&L minus total charges
    SUM(CASE 
      WHEN side = 'SELL' THEN (price * quantity)
      WHEN side = 'BUY' THEN -(price * quantity)
      ELSE 0
    END) - SUM(charges) as net_pnl,
    COUNT(*) as total_trades,
    SUM(charges) as total_charges
  FROM trades
  WHERE DATE(executed_at) = DATE(NEW.executed_at)
  GROUP BY DATE(executed_at)
  ON CONFLICT (date) 
  DO UPDATE SET
    gross_pnl = EXCLUDED.gross_pnl,
    net_pnl = EXCLUDED.net_pnl,
    total_trades = EXCLUDED.total_trades,
    total_charges = EXCLUDED.total_charges,
    updated_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update trading_days on new trade insert
CREATE TRIGGER trigger_refresh_trading_days
AFTER INSERT ON trades
FOR EACH ROW
EXECUTE FUNCTION refresh_trading_days();

-- Add comments
COMMENT ON TABLE trading_days IS 'Pre-aggregated daily trading statistics';
COMMENT ON COLUMN trading_days.gross_pnl IS 'Daily P&L before charges (sell_value - buy_value)';
COMMENT ON COLUMN trading_days.net_pnl IS 'Daily P&L after charges';
