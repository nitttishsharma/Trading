'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Trade } from '@/lib/types';
import { TradeJournal } from '@/components/trade-journal';

export default function HistoryPage() {
    const [trades, setTrades] = useState<Trade[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
    const supabase = createClient();

    useEffect(() => {
        fetchTrades();
    }, []);

    const fetchTrades = async () => {
        const { data } = await supabase
            .from('trades')
            .select('*')
            .order('executed_at', { ascending: false })
            .limit(100);

        setTrades(data || []);
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <nav className="border-b border-slate-800 bg-slate-900/50 p-4">
                <div className="container mx-auto flex justify-between items-center">
                    <Link href="/dashboard" className="text-xl font-bold">← Back to Dashboard</Link>
                    <h1 className="text-lg font-medium">Execution Ledger</h1>
                </div>
            </nav>

            <main className="container mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-slate-950/50 text-xs text-slate-500 uppercase">
                                <tr>
                                    <th className="px-6 py-4">Time</th>
                                    <th className="px-6 py-4">Symbol</th>
                                    <th className="px-6 py-4">Type</th>
                                    <th className="px-6 py-4 text-right">Qty</th>
                                    <th className="px-6 py-4 text-right">Price</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {trades.map(trade => (
                                    <tr
                                        key={trade.trade_id}
                                        onClick={() => setSelectedTrade(trade)}
                                        className={`cursor-pointer hover:bg-slate-800/50 transition-colors ${selectedTrade?.trade_id === trade.trade_id ? 'bg-orange-500/10' : ''}`}
                                    >
                                        <td className="px-6 py-4 text-xs text-slate-400">
                                            {new Date(trade.executed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="px-6 py-4 font-medium">{trade.symbol}</td>
                                        <td className={`px-6 py-4 text-xs font-bold ${trade.side === 'BUY' ? 'text-blue-400' : 'text-green-400'}`}>
                                            {trade.side}
                                        </td>
                                        <td className="px-6 py-4 text-right">{trade.quantity}</td>
                                        <td className="px-6 py-4 text-right font-mono">₹{trade.price}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="lg:col-span-1">
                    {selectedTrade ? (
                        <TradeJournal trade={selectedTrade} />
                    ) : (
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-500 italic">
                            Select a trade from the ledger to begin journaling...
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
