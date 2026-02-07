'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SettingsPage() {
    const [apiKey, setApiKey] = useState('');
    const [apiSecret, setApiSecret] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/login');
                return;
            }

            const { data, error } = await supabase
                .from('user_settings')
                .select('*')
                .single();

            if (data) {
                setApiKey(data.kite_api_key || '');
                setApiSecret(data.kite_api_secret || '');
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);

        const { data: { user } } = await supabase.auth.getUser();

        const { error } = await supabase
            .from('user_settings')
            .upsert({
                user_id: user?.id,
                kite_api_key: apiKey,
                kite_api_secret: apiSecret,
            });

        if (error) {
            setMessage({ type: 'error', text: 'Failed to save settings: ' + error.message });
        } else {
            setMessage({ type: 'success', text: 'Settings saved successfully!' });
        }
        setSaving(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="text-white animate-pulse text-lg font-medium">Loading settings...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <nav className="border-b border-slate-800 bg-slate-900/50 p-4 sticky top-0 z-50">
                <div className="container mx-auto flex justify-between items-center">
                    <Link href="/dashboard" className="text-xl font-bold flex items-center gap-2 hover:text-orange-500 transition-colors">
                        ← Back to Dashboard
                    </Link>
                    <h1 className="text-lg font-medium">Account Settings</h1>
                </div>
            </nav>

            <main className="container mx-auto px-4 py-12 max-w-2xl">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold mb-2">Broker Configuration</h2>
                        <p className="text-slate-400 text-sm">
                            Connect your Zerodha Kite Connect account. You can find these credentials in your
                            <a href="https://kite.trade" target="_blank" className="text-orange-500 ml-1 hover:underline">Kite Connect dashboard</a>.
                        </p>
                    </div>

                    <form onSubmit={handleSave} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">API Key</label>
                            <input
                                type="text"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                                placeholder="your_kite_api_key"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">API Secret</label>
                            <input
                                type="password"
                                value={apiSecret}
                                onChange={(e) => setApiSecret(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                                placeholder="••••••••••••••••"
                                required
                            />
                            <p className="mt-2 text-[10px] text-slate-500 italic">
                                Note: Your secret is stored securely and used only for trade synchronization.
                            </p>
                        </div>

                        {message && (
                            <div className={`p-4 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                                {message.text}
                            </div>
                        )}

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-lg transition-all shadow-lg shadow-orange-500/20 disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Save Configuration'}
                            </button>
                        </div>
                    </form>

                    <div className="mt-12 p-6 bg-slate-800/30 border border-slate-700 rounded-xl">
                        <h3 className="text-lg font-semibold text-white mb-3">Setup Tutorial</h3>
                        <ol className="text-sm text-slate-400 space-y-3 list-decimal ml-4">
                            <li>Log in to <a href="https://kite.trade" className="text-orange-500">kite.trade</a>.</li>
                            <li>Create a "Connect" app.</li>
                            <li>Set Redirect URL to: <code className="bg-slate-950 px-1 py-0.5 rounded text-slate-300">http://localhost:3000/api/auth/zerodha/callback</code>.</li>
                            <li>Copy the API Key and Secret into this form.</li>
                        </ol>
                    </div>
                </div>
            </main>
        </div>
    );
}
