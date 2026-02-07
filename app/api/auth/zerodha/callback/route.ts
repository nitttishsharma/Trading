import { NextRequest, NextResponse } from 'next/server';
import { ZerodhaClient } from '@/lib/kite-client';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const requestToken = searchParams.get('status') === 'success' ? searchParams.get('request_token') : null;

    if (!requestToken) {
        return NextResponse.redirect(new URL('/dashboard?error=token_missing', request.url));
    }

    const supabase = await createClient();

    // 1. Get logged in user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Fetch User's Zerodha Settings
    const { data: settings, error: settingsError } = await supabase
        .from('user_settings')
        .select('kite_api_key, kite_api_secret')
        .single();

    if (settingsError || !settings) {
        return NextResponse.redirect(new URL('/settings?error=settings_missing', request.url));
    }

    const apiKey = settings.kite_api_key!;
    const apiSecret = settings.kite_api_secret!;
    const client = new ZerodhaClient(apiKey);

    try {
        const session = await client.generateSession(requestToken, apiSecret);

        // Store access token in cookie (for frontend sync)
        const response = NextResponse.redirect(new URL('/dashboard?sync=ready', request.url));
        response.cookies.set('kite_access_token', session.access_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 // 24 hours
        });

        return response;
    } catch (error) {
        console.error('Zerodha session generation failed:', error);
        return NextResponse.redirect(new URL('/dashboard?error=auth_failed', request.url));
    }
}
