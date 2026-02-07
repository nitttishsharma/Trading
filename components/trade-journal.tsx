'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Trade, TradeNote } from '@/lib/types';

interface TradeJournalProps {
    trade: Trade;
    onUpdate?: () => void;
}

export function TradeJournal({ trade, onUpdate }: TradeJournalProps) {
    const [note, setNote] = useState<Partial<TradeNote>>({
        reason: '',
        setup: '',
        emotion: 'Neutral'
    });
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const supabase = createClient();

    useEffect(() => {
        fetchNote();
    }, [trade.trade_id]);

    const fetchNote = async () => {
        const { data } = await supabase
            .from('trade_notes')
            .select('*')
            .eq('trade_id', trade.trade_id)
            .single();

        if (data) setNote(data);
        else setNote({ reason: '', setup: '', emotion: 'Neutral' });
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage('');

        const { error } = await supabase
            .from('trade_notes')
            .upsert({
                trade_id: trade.trade_id,
                user_id: (await supabase.auth.getUser()).data.user?.id,
                ...note,
                updated_at: new Date().toISOString()
            });

        if (error) setMessage('Failed to save journal');
        else {
            setMessage('Journal updated!');
            if (onUpdate) onUpdate();
        }
        setSaving(false);
    };

    return (
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-white">Trade Journal</h3>
                <p className="text-xs text-slate-500">ID: {trade.trade_id}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-800/50 rounded-lg">
                    <p className="text-xs text-slate-500 mb-1">Symbol</p>
                    <p className="text-sm font-bold text-white">{trade.symbol}</p>
                </div>
                <div className="p-3 bg-slate-800/50 rounded-lg">
                    <p className="text-xs text-slate-500 mb-1">Net P&L</p>
                    <p className={`text-sm font-bold ${trade.side === 'SELL' ? 'text-green-500' : 'text-blue-500'}`}>
                        {trade.side} {trade.quantity} @ {trade.price}
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="block text-xs font-medium text-slate-500 uppercase mb-2">Setup / Pattern</label>
                    <select
                        value={note.setup}
                        onChange={e => setNote({ ...note, setup: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white text-sm focus:ring-1 focus:ring-orange-500"
                    >
                        <option value="">Select Setup</option>
                        <option value="Breakout">Breakout</option>
                        <option value="Mean Reversion">Mean Reversion</option>
                        <option value="Trend Following">Trend Following</option>
                        <option value="Scalp">Scalp</option>
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-500 uppercase mb-2">Reason for Entry</label>
                    <textarea
                        value={note.reason}
                        onChange={e => setNote({ ...note, reason: e.target.value })}
                        placeholder="Why did you take this trade?"
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white text-sm h-24 focus:ring-1 focus:ring-orange-500"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-500 uppercase mb-2">Emotional State</label>
                    <div className="flex gap-2">
                        {['Fear', 'Greed', 'Neutral', 'Confident'].map(em => (
                            <button
                                key={em}
                                onClick={() => setNote({ ...note, emotion: em })}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${note.emotion === em ? 'bg-orange-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                                    }`}
                            >
                                {em}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
                <p className="text-xs text-green-400">{message}</p>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50"
                >
                    {saving ? 'Saving...' : 'Save Journal Entry'}
                </button>
            </div>
        </div>
    );
}
