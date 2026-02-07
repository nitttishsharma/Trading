import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { parseZerodhaCSV, deduplicateTrades } from '@/lib/csv-parser';
import { Trade, UploadResult } from '@/lib/types';

export async function POST(request: NextRequest) {
    try {
        // Get uploaded file
        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json(
                { error: 'No file provided' },
                { status: 400 }
            );
        }

        // Validate file type
        if (!file.name.endsWith('.csv')) {
            return NextResponse.json(
                { error: 'Invalid file type. Please upload a CSV file.' },
                { status: 400 }
            );
        }

        // Read file content
        const csvContent = await file.text();

        // Parse CSV
        const { trades, errors: parseErrors } = parseZerodhaCSV(csvContent);

        if (parseErrors.length > 0 && trades.length === 0) {
            return NextResponse.json(
                { error: 'Failed to parse CSV', details: parseErrors },
                { status: 400 }
            );
        }

        // Deduplicate within the CSV itself
        const uniqueTrades = deduplicateTrades(trades);

        // Insert trades with deduplication
        const supabase = await createClient();
        const result = await insertTradesWithDedup(uniqueTrades, supabase);

        // Combine parse errors with insert errors
        const allErrors = [...parseErrors, ...result.errors];

        return NextResponse.json({
            inserted: result.inserted,
            skipped: result.skipped,
            errors: allErrors,
            total: uniqueTrades.length,
        });
    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json(
            { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        );
    }
}

/**
 * Insert trades with deduplication against existing database records
 */
async function insertTradesWithDedup(
    trades: Trade[],
    supabase: any
): Promise<UploadResult> {
    if (trades.length === 0) {
        return { inserted: 0, skipped: 0, errors: [] };
    }

    try {
        // Fetch existing trade_ids to check for duplicates
        const tradeIds = trades.map(t => t.trade_id);
        const { data: existingTrades, error: fetchError } = await supabase
            .from('trades')
            .select('trade_id')
            .in('trade_id', tradeIds);

        if (fetchError) {
            return {
                inserted: 0,
                skipped: 0,
                errors: [`Database error: ${fetchError.message}`],
            };
        }

        // Filter out duplicates
        const existingIds = new Set(existingTrades?.map((t: any) => t.trade_id) || []);
        const newTrades = trades.filter(t => !existingIds.has(t.trade_id));
        const skippedCount = trades.length - newTrades.length;

        if (newTrades.length === 0) {
            return {
                inserted: 0,
                skipped: skippedCount,
                errors: [],
            };
        }

        // Batch insert new trades
        const { data, error: insertError } = await supabase
            .from('trades')
            .insert(newTrades)
            .select();

        if (insertError) {
            return {
                inserted: 0,
                skipped: skippedCount,
                errors: [`Insert error: ${insertError.message}`],
            };
        }

        return {
            inserted: data?.length || 0,
            skipped: skippedCount,
            errors: [],
        };
    } catch (error) {
        return {
            inserted: 0,
            skipped: 0,
            errors: [`Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`],
        };
    }
}
