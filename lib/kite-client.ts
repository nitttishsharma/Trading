import { KiteConnect } from 'kiteconnect';
import { Trade } from './types';

export class ZerodhaClient {
    private kite: any; // Type 'any' to bypass problematic kiteconnect type definitions
    private apiKey: string;

    constructor(apiKey: string, accessToken?: string) {
        this.apiKey = apiKey;
        this.kite = new (KiteConnect as any)({
            api_key: apiKey,
        });
        if (accessToken) {
            this.kite.setAccessToken(accessToken);
        }
    }

    public getLoginURL(): string {
        return this.kite.getLoginURL();
    }

    public async generateSession(requestToken: string, apiSecret: string) {
        return await this.kite.generateSession(requestToken, apiSecret);
    }

    /**
     * Fetch trades and normalize them
     */
    public async fetchTrades(fromDate?: Date, toDate?: Date): Promise<Trade[]> {
        // Kite API order history
        const trades = await this.kite.getTrades();

        return trades.map((t: any) => {
            const quantity = t.quantity;
            const price = t.average_price;
            const side = t.transaction_type as 'BUY' | 'SELL';
            const segment = this.normalizeExchange(t.exchange);

            const charges = this.calculateCharges({
                quantity,
                price,
                side,
                segment,
                product: t.product // e.g. MIS, CNC
            });

            return {
                trade_id: t.trade_id,
                order_id: t.order_id,
                symbol: t.tradingsymbol,
                segment,
                side,
                quantity,
                price,
                executed_at: t.exchange_timestamp ? new Date(t.exchange_timestamp).toISOString() : new Date().toISOString(),
                charges,
                source: 'api'
            };
        });
    }

    private normalizeExchange(exchange: string): 'NSE' | 'BSE' | 'NFO' | 'MCX' | 'CDS' {
        const normalized = exchange?.toUpperCase();
        if (normalized === 'NFO') return 'NFO';
        if (normalized === 'BSE') return 'BSE';
        if (normalized === 'MCX') return 'MCX';
        if (normalized === 'CDS') return 'CDS';
        return 'NSE';
    }

    /**
     * Basic Zerodha charges calculation
     */
    private calculateCharges(params: {
        quantity: number,
        price: number,
        side: 'BUY' | 'SELL',
        segment: string,
        product: string
    }): number {
        const turnover = params.quantity * params.price;
        let brokerage = 0;
        let stt = 0;
        let transCharges = 0;

        // 1. Brokerage
        if (params.product === 'CNC') {
            brokerage = 0; // Equity delivery
        } else {
            brokerage = Math.min(turnover * 0.0003, 20);
        }

        // 2. STT/CTT
        if (params.segment === 'NSE' || params.segment === 'BSE') {
            if (params.product === 'CNC' && params.side === 'SELL') {
                stt = turnover * 0.001;
            } else if (params.product === 'MIS' && params.side === 'SELL') {
                stt = turnover * 0.00025;
            }
        } else if (params.segment === 'NFO') {
            if (params.side === 'SELL') {
                stt = turnover * 0.000625;
            }
        }

        // 3. Transaction Charges
        if (params.segment === 'NSE') transCharges = turnover * 0.0000345;

        const gst = (brokerage + transCharges) * 0.18;

        return brokerage + stt + transCharges + gst;
    }
}
