'use client';

import { useMemo } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from 'recharts';
import { TradingDay } from '@/lib/types';

interface BehavioralChartsProps {
    days: TradingDay[];
}

export function BehavioralCharts({ days }: BehavioralChartsProps) {
    const dayOfWeekData = useMemo(() => {
        const daysMap: Record<string, { name: string; pnl: number; count: number }> = {
            '1': { name: 'Mon', pnl: 0, count: 0 },
            '2': { name: 'Tue', pnl: 0, count: 0 },
            '3': { name: 'Wed', pnl: 0, count: 0 },
            '4': { name: 'Thu', pnl: 0, count: 0 },
            '5': { name: 'Fri', pnl: 0, count: 0 },
        };

        days.forEach(day => {
            const date = new Date(day.date);
            const dayNum = date.getDay().toString();
            if (daysMap[dayNum]) {
                daysMap[dayNum].pnl += Number(day.net_pnl || 0);
                daysMap[dayNum].count += 1;
            }
        });

        return Object.values(daysMap);
    }, [days]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Day of Week Performance */}
            <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 h-[400px]">
                <h3 className="text-lg font-semibold text-white mb-6">Performance by Day</h3>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dayOfWeekData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} axisLine={false} tickLine={false} />
                        <YAxis
                            stroke="#94a3b8"
                            fontSize={12}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(val) => `₹${val / 1000}k`}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                            itemStyle={{ color: '#fff' }}
                            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        />
                        <Bar dataKey="pnl">
                            {dayOfWeekData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? '#22c55e' : '#ef4444'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Behavioral Summary */}
            <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-6">Execution Quality</h3>
                <div className="space-y-6">
                    <BehavioralMetric
                        label="Most Profitable Day"
                        value={dayOfWeekData.reduce((a, b) => a.pnl > b.pnl ? a : b).name}
                        subValue={new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(dayOfWeekData.reduce((a, b) => a.pnl > b.pnl ? a : b).pnl)}
                    />
                    <BehavioralMetric
                        label="Most Traded Day"
                        value={dayOfWeekData.reduce((a, b) => a.count > b.count ? a : b).name}
                        subValue={`${dayOfWeekData.reduce((a, b) => a.count > b.count ? a : b).count} sessions`}
                    />
                    <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                        <p className="text-sm text-orange-400 font-medium mb-1">💡 Behavioral Insight</p>
                        <p className="text-xs text-slate-400 leading-relaxed">
                            Your best performance is on {dayOfWeekData.reduce((a, b) => a.pnl > b.pnl ? a : b).name}. Consider increasing position size on these days while being cautious on {dayOfWeekData.reduce((a, b) => a.pnl < b.pnl ? a : b).name}.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function BehavioralMetric({ label, value, subValue }: { label: string; value: string; subValue: string }) {
    return (
        <div className="flex justify-between items-end border-b border-slate-800 pb-4">
            <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</p>
                <p className="text-xl font-bold text-white">{value}</p>
            </div>
            <p className="text-sm text-slate-400 font-medium">{subValue}</p>
        </div>
    );
}
