// Database types
export interface Trade {
    trade_id: string;
    order_id: string;
    symbol: string;
    segment: 'NSE' | 'BSE' | 'NFO' | 'MCX' | 'CDS';
    side: 'BUY' | 'SELL';
    quantity: number;
    price: number;
    executed_at: string; // ISO timestamp
    charges: number;
    source: 'csv' | 'api';
    created_at?: string;
}

export interface TradingDay {
    date: string; // YYYY-MM-DD
    gross_pnl: number;
    net_pnl: number;
    total_trades: number;
    total_charges: number;
    updated_at?: string;
}

export interface TradeNote {
    trade_id: string;
    reason?: string;
    setup?: string;
    emotion?: string;
    updated_at?: string;
}

// Zerodha CSV row format
export interface ZerodhaCSVRow {
    'trade_date': string;
    'trade_id': string;
    'order_id': string;
    'symbol': string;
    'exchange': string;
    'segment': string;
    'trade_type': string;
    'quantity': string;
    'price': string;
    'brokerage': string;
    'stt': string;
    'transaction_charges': string;
    'gst': string;
    'stamp_duty': string;
}

// Upload result
export interface UploadResult {
    inserted: number;
    skipped: number;
    errors: string[];
}
