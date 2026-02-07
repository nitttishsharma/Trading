'use client';

import { useMemo } from 'react';
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
    Legend
} from 'recharts';
import { TradingDay } from '@/lib/types';

interface SymbolBreakdownProps {
    days: TradingDay[];
}

export function SymbolBreakdown({ days }: SymbolBreakdownProps) {
    // Mock data for symbols since trading_days doesn't have symbol breakdown yet
    // In Phase 4, we should fetch this from a specialized view or aggregate in memory from 'trades'
    const data = [
        { name: 'NIFTY', value: 45000 },
        { name: 'BANKNIFTY', value: 25000 },
        { name: 'FINNIFTY', value: 15000 },
        { name: 'RELIANCE', value: 5000 },
    ];

    const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'];

    return (
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 h-[400px]">
            <h3 className="text-lg font-semibold text-white mb-6">Symbol Distribution (Volume)</h3>
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                        itemStyle={{ color: '#fff' }}
                    />
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Legend verticalAlign="bottom" height={36} />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
