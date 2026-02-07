import { NextRequest, NextResponse } from 'next/server';
import { ZerodhaClient } from '@/lib/kite-client';
import { createClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();

        // Check if user is authenticated
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const cookieStore = await cookies();
        const accessToken = cookieStore.get('kite_access_token')?.value;

        if (!accessToken) {
            return NextResponse.json({ error: 'Not authenticated with Zerodha' }, { status: 401 });
        }

        // Fetch User's Zerodha Settings
        const { data: settings, error: settingsError } = await supabase
            .from('user_settings')
            .select('kite_api_key')
            .single();

        if (settingsError || !settings?.kite_api_key) {
            return NextResponse.json({ error: 'API credentials not found. Please go to Settings.' }, { status: 400 });
        }

        const apiKey = settings.kite_api_key;
        const client = new ZerodhaClient(apiKey, accessToken);

        // Fetch trades from Zerodha
        const apiTrades = await client.fetchTrades();

        if (apiTrades.length === 0) {
            return NextResponse.json({ message: 'No trades found to sync', inserted: 0 });
        }

        // Deduplicate and insert (reusing logic or implementing similar)
        const tradeIds = apiTrades.map(t => t.trade_id);
        const { data: existingTrades } = await supabase
            .from('trades')
            .select('trade_id')
            .in('trade_id', tradeIds);

        const existingIds = new Set(existingTrades?.map((t: any) => t.trade_id) || []);

        // Filter and add user_id
        const newTrades = apiTrades
            .filter(t => !existingIds.has(t.trade_id))
            .map(t => ({ ...t, user_id: user.id }));

        if (newTrades.length === 0) {
            return NextResponse.json({ message: 'All trades already synced', inserted: 0 });
        }

        const { data, error } = await supabase
            .from('trades')
            .insert(newTrades)
            .select();

        if (error) throw error;

        return NextResponse.json({
            message: 'Sync complete',
            inserted: data?.length || 0,
            total: apiTrades.length
        });
    } catch (error) {
        console.error('Sync error:', error);
        return NextResponse.json({
            error: 'Failed to sync with Zerodha',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
