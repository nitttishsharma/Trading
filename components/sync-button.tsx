'use client';

import { useState } from 'react';

export function SyncButton() {
    const [syncing, setSyncing] = useState(false);
    const [result, setResult] = useState<any>(null);

    const handleSync = async () => {
        setSyncing(true);
        setResult(null);
        try {
            const response = await fetch('/api/sync', { method: 'POST' });
            const data = await response.json();

            if (response.status === 401) {
                // Not authenticated with Zerodha
                window.location.href = '/api/auth/zerodha/login';
                return;
            }

            if (response.status === 400 && data.error?.includes('settings')) {
                // Settings missing
                window.location.href = '/settings';
                return;
            }

            setResult(data);
        } catch (error) {
            setResult({ error: 'Sync failed' });
        } finally {
            setSyncing(false);
        }
    };

    return (
        <div className="flex flex-col items-end gap-2 text-right">
            <button
                onClick={handleSync}
                disabled={syncing}
                className={`px-6 py-2 rounded-lg font-semibold transition-all ${syncing
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    : 'bg-orange-600 hover:bg-orange-700 text-white shadow-lg shadow-orange-500/30'
                    }`}
            >
                {syncing ? 'Syncing...' : 'Sync Zerodha API'}
            </button>
            {result && (
                <p className={`text-xs ${result.error ? 'text-red-400' : 'text-green-400'}`}>
                    {result.error || `${result.inserted} new trades synced`}
                </p>
            )}
        </div>
    );
}
