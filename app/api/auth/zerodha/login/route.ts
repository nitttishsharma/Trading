import { NextRequest, NextResponse } from 'next/server';
import { ZerodhaClient } from '@/lib/kite-client';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
    const supabase = await createClient();

    // 1. Get logged in user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Fetch User's Zerodha Settings
    const { data: settings, error: settingsError } = await supabase
        .from('user_settings')
        .select('kite_api_key')
        .single();

    if (settingsError || !settings?.kite_api_key) {
        return NextResponse.redirect(new URL('/settings?error=key_missing', request.url));
    }

    const apiKey = settings.kite_api_key;
    const client = new ZerodhaClient(apiKey);
    const loginURL = client.getLoginURL();

    return NextResponse.redirect(loginURL);
}
