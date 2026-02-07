'use client';

import { useMemo } from 'react';
import { TradingDay } from '@/lib/types';

interface TradingHeatmapProps {
    data: TradingDay[];
}

export function TradingHeatmap({ data }: TradingHeatmapProps) {
    // Generate last 6 months of dates
    const heatmapData = useMemo(() => {
        const today = new Date();
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(today.getMonth() - 6);

        const dates: { date: string; value: number; intensity: number }[] = [];
        const curr = new Date(sixMonthsAgo);

        // Find the nearest Monday before 6 months ago to align grid
        const day = curr.getDay();
        const diff = curr.getDate() - day + (day === 0 ? -6 : 1);
        curr.setDate(diff);

        while (curr <= today) {
            const dateStr = curr.toISOString().split('T')[0];
            const dayData = data.find(d => d.date === dateStr);
            const pnl = dayData?.net_pnl || 0;

            // Calculate intensity (0 to 1) relative to a benchmark (e.g. 10k)
            const benchmark = 10000;
            const intensity = Math.min(Math.abs(pnl) / benchmark, 1);

            dates.push({
                date: dateStr,
                value: pnl,
                intensity: pnl === 0 ? 0 : intensity
            });
            curr.setDate(curr.getDate() + 1);
        }
        return dates;
    }, [data]);

    const getColor = (day: typeof heatmapData[0]) => {
        if (day.value > 0) return `rgba(34, 197, 94, ${0.2 + day.intensity * 0.8})`; // Green
        if (day.value < 0) return `rgba(239, 68, 68, ${0.2 + day.intensity * 0.8})`; // Red
        return 'rgba(30, 41, 59, 0.5)'; // Empty/Zero (slate-800)
    };

    return (
        <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 overflow-hidden">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-white">Performance Heatmap</h3>
                <div className="flex gap-4 text-xs">
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
                        <span className="text-slate-400">Profit</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 bg-red-500 rounded-sm"></div>
                        <span className="text-slate-400">Loss</span>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap gap-1">
                {heatmapData.map((day, i) => (
                    <div
                        key={i}
                        className="w-4 h-4 rounded-sm transition-all hover:scale-125 cursor-help"
                        style={{ backgroundColor: getColor(day) }}
                        title={`${day.date}: ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(day.value)}`}
                    />
                ))}
            </div>

            <p className="mt-4 text-xs text-slate-500">
                Showing last 180 days of activity. Intensity based on P&L magnitude.
            </p>
        </div>
    );
}
