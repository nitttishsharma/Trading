'use client';

import { useMemo } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';
import { TradingDay } from '@/lib/types';

interface PnLChartProps {
    data: TradingDay[];
}

export function PnLChart({ data }: PnLChartProps) {
    const chartData = useMemo(() => {
        let cumulative = 0;
        return [...data].reverse().map(day => {
            cumulative += (day.net_pnl || 0);
            return {
                date: new Date(day.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
                pnl: day.net_pnl,
                cumulative: cumulative
            };
        });
    }, [data]);

    return (
        <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 h-[400px]">
            <h3 className="text-lg font-semibold text-white mb-6">Equity Curve</h3>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                    <defs>
                        <linearGradient id="colorPnL" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis
                        dataKey="date"
                        stroke="#94a3b8"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        stroke="#94a3b8"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `₹${value / 1000}k`}
                    />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                        itemStyle={{ color: '#fff' }}
                    />
                    <Area
                        type="monotone"
                        dataKey="cumulative"
                        stroke="#3b82f6"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorPnL)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
