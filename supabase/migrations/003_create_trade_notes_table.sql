-- Create trade_notes table for manual annotations
CREATE TABLE IF NOT EXISTS trade_notes (
  trade_id TEXT PRIMARY KEY REFERENCES trades(trade_id) ON DELETE CASCADE,
  reason TEXT,
  setup TEXT,
  emotion TEXT,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for recent notes
CREATE INDEX IF NOT EXISTS idx_trade_notes_updated_at ON trade_notes(updated_at DESC);

-- Trigger to update timestamp on modification
CREATE OR REPLACE FUNCTION update_trade_notes_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_trade_notes_timestamp
BEFORE UPDATE ON trade_notes
FOR EACH ROW
EXECUTE FUNCTION update_trade_notes_timestamp();

-- Add comments
COMMENT ON TABLE trade_notes IS 'Manual annotations for trade journaling';
COMMENT ON COLUMN trade_notes.reason IS 'Why the trade was taken';
COMMENT ON COLUMN trade_notes.setup IS 'Technical setup or pattern';
COMMENT ON COLUMN trade_notes.emotion IS 'Emotional state during trade';
