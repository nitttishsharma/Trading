'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { TradingDay } from '@/lib/types';
import { SyncButton } from '@/components/sync-button';
import { TradingHeatmap } from '@/components/heatmap';
import { PnLChart } from '@/components/pnl-chart';
import { BehavioralCharts } from '@/components/behavioral-charts';
import { SymbolBreakdown } from '@/components/symbol-breakdown';

export default function DashboardPage() {
    const [tradingDays, setTradingDays] = useState<TradingDay[]>([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<any>(null);
    const [stats, setStats] = useState({
        totalPnL: 0,
        totalTrades: 0,
        winningDays: 0,
        losingDays: 0,
        totalCharges: 0,
        winRate: 0,
        avgProfit: 0,
    });

    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        fetchData();
        getUser();
    }, []);

    const getUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    const fetchData = async () => {
        try {
            const { data: days, error } = await supabase
                .from('trading_days')
                .select('*')
                .order('date', { ascending: false });

            if (error) throw error;

            setTradingDays(days || []);

            if (days && days.length > 0) {
                const totalPnL = days.reduce((sum, day) => sum + Number(day.net_pnl || 0), 0);
                const totalTrades = days.reduce((sum, day) => sum + Number(day.total_trades || 0), 0);
                const winningDays = days.filter(day => Number(day.net_pnl || 0) > 0).length;
                const losingDays = days.filter(day => Number(day.net_pnl || 0) < 0).length;
                const totalCharges = days.reduce((sum, day) => sum + Number(day.total_charges || 0), 0);
                const winRate = (winningDays / days.length) * 100;
                const avgProfit = totalPnL / days.length;

                setStats({
                    totalPnL,
                    totalTrades,
                    winningDays,
                    losingDays,
                    totalCharges,
                    winRate,
                    avgProfit,
                });
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
            {/* Header */}
            <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
                <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                    <Link href="/" className="text-2xl font-bold text-white flex items-center gap-2">
                        <span className="text-orange-500">◈</span> Trade Analytics
                    </Link>
                    <div className="flex gap-4 items-center">
                        <Link
                            href="/dashboard"
                            className="px-4 py-2 text-white font-medium bg-slate-800/50 rounded-lg"
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/upload"
                            className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
                        >
                            Upload
                        </Link>
                        <Link
                            href="/settings"
                            className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
                        >
                            Settings
                        </Link>
                        <div className="h-6 w-[1px] bg-slate-700 mx-2"></div>
                        <div className="flex items-center gap-4">
                            <div className="hidden md:block text-right">
                                <p className="text-xs text-slate-500">Logged in as</p>
                                <p className="text-xs text-white font-medium">{user?.email}</p>
                            </div>
                            <button
                                onClick={handleSignOut}
                                className="p-2 text-slate-400 hover:text-white transition-colors"
                                title="Sign Out"
                            >
                                <span className="text-lg">Logout</span>
                            </button>
                            <SyncButton />
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-white mb-2">Portfolio Overview</h1>
                        <p className="text-slate-400">Analysis of your trading performance and behavior</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-slate-500 uppercase tracking-wider mb-1">Account Balance (Estimated)</p>
                        <p className="text-3xl font-bold text-white">{formatCurrency(stats.totalPnL)}</p>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-40 gap-4">
                        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
                        <p className="text-slate-400 animate-pulse">Analyzing your execution records...</p>
                    </div>
                ) : tradingDays.length === 0 ? (
                    <div className="text-center py-20 bg-slate-900/50 border border-slate-800 rounded-2xl">
                        <div className="text-6xl mb-4">📈</div>
                        <h2 className="text-2xl font-semibold text-white mb-2">Initialize Your Ledger</h2>
                        <p className="text-slate-400 mb-8 max-w-sm mx-auto">Sync your Zerodha account or upload a CSV to begin your journaling journey.</p>
                        <div className="flex justify-center gap-4">
                            <SyncButton />
                            <Link
                                href="/upload"
                                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors border border-slate-700"
                            >
                                Upload CSV
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <StatCard
                                label="Net P&L"
                                value={formatCurrency(stats.totalPnL)}
                                trend={stats.totalPnL >= 0 ? 'up' : 'down'}
                            />
                            <StatCard
                                label="Win Rate (Days)"
                                value={`${stats.winRate.toFixed(1)}%`}
                                subValue={`${stats.winningDays}W - ${stats.losingDays}L`}
                            />
                            <StatCard
                                label="Avg Daily Profit"
                                value={formatCurrency(stats.avgProfit)}
                                trend={stats.avgProfit >= 0 ? 'up' : 'down'}
                            />
                            <StatCard
                                label="Total Frictional Cost"
                                value={formatCurrency(stats.totalCharges)}
                                subValue="Brokerage & Taxes"
                            />
                        </div>

                        {/* Charts Section */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2">
                                <PnLChart data={tradingDays} />
                            </div>
                            <div>
                                <TradingHeatmap data={tradingDays} />
                            </div>
                        </div>

                        {/* Behavioral & Symbol Analysis */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2">
                                <BehavioralCharts days={tradingDays} />
                            </div>
                            <div>
                                <SymbolBreakdown days={tradingDays} />
                            </div>
                        </div>

                        {/* Detailed History */}
                        <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
                            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                                <h2 className="text-xl font-semibold text-white">Execution History</h2>
                                <div className="flex gap-2">
                                    <button className="px-3 py-1 text-xs bg-slate-800 text-slate-400 rounded hover:text-white transition-colors">Export PDF</button>
                                    <button className="px-3 py-1 text-xs bg-slate-800 text-slate-400 rounded hover:text-white transition-colors">Filter</button>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-slate-950/50">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                                            <th className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">Trades</th>
                                            <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Gross P&L</th>
                                            <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Charges</th>
                                            <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Net P&L</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800">
                                        {tradingDays.slice(0, 10).map((day) => (
                                            <tr key={day.date} className="hover:bg-slate-800/30 transition-colors group">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-300">
                                                    {formatDate(day.date)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-center text-slate-500">
                                                    {day.total_trades}
                                                </td>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-medium ${Number(day.gross_pnl || 0) >= 0 ? 'text-green-500' : 'text-red-500'
                                                    }`}>
                                                    {formatCurrency(Number(day.gross_pnl || 0))}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-slate-500">
                                                    {formatCurrency(Number(day.total_charges || 0))}
                                                </td>
                                                <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-bold ${Number(day.net_pnl || 0) >= 0 ? 'text-green-400' : 'text-red-400'
                                                    }`}>
                                                    {formatCurrency(Number(day.net_pnl || 0))}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="p-4 bg-slate-950/30 text-center border-t border-slate-800">
                                <Link href="/history" className="text-sm text-slate-400 hover:text-white transition-colors">See all execution records →</Link>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

function StatCard({ label, value, subValue, trend }: { label: string; value: string; subValue?: string; trend?: 'up' | 'down' }) {
    return (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-600 transition-colors">
            <p className="text-slate-500 text-sm font-medium mb-1 uppercase tracking-tighter">{label}</p>
            <div className="flex items-baseline gap-2">
                <h4 className={`text-2xl font-bold ${trend === 'up' ? 'text-green-400' : trend === 'down' ? 'text-red-400' : 'text-white'}`}>
                    {value}
                </h4>
                {trend && (
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${trend === 'up' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                        {trend === 'up' ? '↑' : '↓'}
                    </span>
                )}
            </div>
            {subValue && <p className="text-xs text-slate-500 mt-1">{subValue}</p>}
            <div className={`absolute bottom-0 left-0 w-full h-[2px] ${trend === 'up' ? 'bg-green-500/30' : trend === 'down' ? 'bg-red-500/30' : 'bg-blue-500/10'}`}></div>
        </div>
    );
}
