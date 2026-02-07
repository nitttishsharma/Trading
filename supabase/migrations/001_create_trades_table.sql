-- Create trades table (immutable execution data)
CREATE TABLE IF NOT EXISTS trades (
  trade_id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  symbol TEXT NOT NULL,
  segment TEXT NOT NULL CHECK (segment IN ('NSE', 'BSE', 'NFO', 'MCX', 'CDS')),
  side TEXT NOT NULL CHECK (side IN ('BUY', 'SELL')),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price NUMERIC(12, 2) NOT NULL CHECK (price > 0),
  executed_at TIMESTAMP NOT NULL,
  charges NUMERIC(10, 2) DEFAULT 0,
  source TEXT DEFAULT 'csv' CHECK (source IN ('csv', 'api')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_trades_executed_at ON trades(executed_at DESC);
CREATE INDEX IF NOT EXISTS idx_trades_symbol ON trades(symbol);
CREATE INDEX IF NOT EXISTS idx_trades_segment ON trades(segment);
CREATE INDEX IF NOT EXISTS idx_trades_order_id ON trades(order_id);

-- Add comment for documentation
COMMENT ON TABLE trades IS 'Immutable trade execution records from Zerodha';
COMMENT ON COLUMN trades.trade_id IS 'Unique trade identifier from Zerodha CSV or API';
COMMENT ON COLUMN trades.charges IS 'Total charges: brokerage + STT + transaction charges + GST + stamp duty';
COMMENT ON COLUMN trades.source IS 'Data source: csv (manual upload) or api (Kite Connect)';
