import Papa from 'papaparse';
import { Trade, ZerodhaCSVRow } from './types';

/**
 * Parse Zerodha tradebook CSV and normalize to Trade format
 */
export function parseZerodhaCSV(csvContent: string): { trades: Trade[]; errors: string[] } {
    const trades: Trade[] = [];
    const errors: string[] = [];

    try {
        const parsed = Papa.parse<any>(csvContent, {
            header: true,
            skipEmptyLines: true,
            transformHeader: (header: string) => {
                const h = header.toLowerCase().trim().replace(/[\s._]+/g, '_');
                // Map custom headers to standard ZerodhaCSVRow keys
                if (h === 'time') return 'trade_date';
                if (h === 'type') return 'trade_type';
                if (h === 'instrument') return 'symbol';
                if (h === 'qty') return 'quantity';
                if (h === 'avg_price') return 'price';
                return h;
            },
        });

        if (parsed.errors.length > 0) {
            parsed.errors.forEach(error => {
                errors.push(`CSV Parse Error: ${error.message} at row ${error.row}`);
            });
        }

        parsed.data.forEach((row, index) => {
            try {
                const trade = normalizeCSVRow(row, index);
                const validationErrors = validateTrade(trade);

                if (validationErrors.length > 0) {
                    errors.push(`Row ${index + 2}: ${validationErrors.join(', ')}`);
                } else {
                    trades.push(trade);
                }
            } catch (error) {
                errors.push(`Row ${index + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
        });

        return { trades, errors };
    } catch (error) {
        errors.push(`Fatal parsing error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        return { trades: [], errors };
    }
}

/**
 * Normalize CSV row to Trade format
 */
function normalizeCSVRow(row: any, index: number): Trade {
    // Calculate total charges
    const brokerage = parseFloat(row.brokerage || '0');
    const stt = parseFloat(row.stt || '0');
    const transactionCharges = parseFloat(row.transaction_charges || '0');
    const gst = parseFloat(row.gst || '0');
    const stampDuty = parseFloat(row.stamp_duty || '0');
    const totalCharges = brokerage + stt + transactionCharges + gst + stampDuty;

    // Normalize exchange to segment
    const segment = normalizeExchange(row.exchange || row.segment || 'NSE');

    // Parse date (handle various formats)
    const executedAt = parseTradeDate(row.trade_date);

    // Handle quantity like "15/15" or Excel-autoformatted "05-May"
    const quantity = parseQuantity(row.quantity);

    return {
        trade_id: row.trade_id?.trim() || `GENERATED_${Date.now()}_${index}_${Math.random().toString(36).substr(2, 5)}`,
        order_id: row.order_id?.trim() || '',
        symbol: row.symbol?.trim().toUpperCase() || '',
        segment,
        side: row.trade_type?.trim().toUpperCase() === 'BUY' ? 'BUY' : 'SELL',
        quantity,
        price: parseFloat(row.price || '0'),
        executed_at: executedAt,
        charges: totalCharges,
        source: 'csv',
    };
}

/**
 * Parse quantity strings, handling "15/15" and Excel auto-formatted "05-May"
 */
function parseQuantity(qtyStr: any): number {
    if (!qtyStr) return 0;
    const s = String(qtyStr).trim();

    // Handle "15/15" format
    if (s.includes('/')) {
        return parseInt(s.split('/')[1]) || parseInt(s.split('/')[0]) || 0;
    }

    // Handle Excel auto-formatted dates (e.g., "05-May", "10-Oct")
    // This happens when Excel thinks "5/5" or "10/10" is a date
    const monthMap: Record<string, number> = {
        'jan': 1, 'feb': 2, 'mar': 3, 'apr': 4, 'may': 5, 'jun': 6,
        'jul': 7, 'aug': 8, 'sep': 9, 'oct': 10, 'nov': 11, 'dec': 12
    };

    const dateMatch = s.match(/^(\d{1,2})-(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i);
    if (dateMatch) {
        return parseInt(dateMatch[1]) || 0;
    }

    return parseInt(s) || 0;
}

/**
 * Normalize exchange name to standard segment
 */
function normalizeExchange(exchange: string): 'NSE' | 'BSE' | 'NFO' | 'MCX' | 'CDS' {
    const normalized = exchange?.trim().toUpperCase();

    if (normalized === 'NSE' || normalized === 'NSE_EQ') return 'NSE';
    if (normalized === 'BSE' || normalized === 'BSE_EQ') return 'BSE';
    if (normalized === 'NFO' || normalized === 'NSE_FO') return 'NFO';
    if (normalized === 'MCX') return 'MCX';
    if (normalized === 'CDS' || normalized === 'NSE_CD') return 'CDS';

    // Default to NSE if unknown
    return 'NSE';
}

/**
 * Parse trade date to ISO timestamp
 */
function parseTradeDate(dateStr: string): string {
    if (!dateStr) {
        throw new Error('Missing trade date');
    }

    const trimmedDate = dateStr.trim();

    // Try parsing common formats
    // Format 1: DD-MM-YYYY HH:mm
    // Format 2: YYYY-MM-DD
    // Format 3: DD-MM-YYYY
    // Format 4: DD/MM/YYYY

    // Handle DD-MM-YYYY HH:mm or DD-MM-YYYY
    const dmyMatch = trimmedDate.match(/^(\d{1,2})-(\d{1,2})-(\d{4})(?:\s+(\d{1,2}):(\d{1,2}))?/);
    if (dmyMatch) {
        const [_, day, month, year, hour = '00', minute = '00'] = dmyMatch;
        const parsedDate = new Date(`${year}-${month}-${day}T${hour.padStart(2, '0')}:${minute.padStart(2, '0')}:00.000Z`);
        if (!isNaN(parsedDate.getTime())) {
            return parsedDate.toISOString();
        }
    }

    const date = new Date(trimmedDate);

    if (isNaN(date.getTime())) {
        // Try DD/MM/YYYY format
        const parts = trimmedDate.split(/[/]/);
        if (parts.length === 3) {
            const [day, month, year] = parts;
            const parsedDate = new Date(`${year}-${month}-${day}`);
            if (!isNaN(parsedDate.getTime())) {
                return parsedDate.toISOString();
            }
        }
        throw new Error(`Invalid date format: ${dateStr}`);
    }

    return date.toISOString();
}

/**
 * Validate trade data
 */
function validateTrade(trade: Trade): string[] {
    const errors: string[] = [];

    if (!trade.trade_id) {
        errors.push('Missing trade_id');
    }

    if (!trade.symbol) {
        errors.push('Missing symbol');
    }

    if (trade.quantity <= 0) {
        errors.push('Invalid quantity (must be > 0)');
    }

    if (trade.price <= 0) {
        errors.push('Invalid price (must be > 0)');
    }

    if (!trade.executed_at) {
        errors.push('Missing execution date');
    }

    if (!['BUY', 'SELL'].includes(trade.side)) {
        errors.push('Invalid side (must be BUY or SELL)');
    }

    return errors;
}

/**
 * Deduplicate trades by trade_id
 */
export function deduplicateTrades(trades: Trade[]): Trade[] {
    const seen = new Set<string>();
    const unique: Trade[] = [];

    for (const trade of trades) {
        if (!seen.has(trade.trade_id)) {
            seen.add(trade.trade_id);
            unique.push(trade);
        }
    }

    return unique;
}
