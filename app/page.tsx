import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          {/* Hero Section */}
          <div className="mb-12">
            <h1 className="text-6xl font-bold text-white mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600">
              Trade Analytics
            </h1>
            <p className="text-xl text-slate-300 mb-2">
              Your Personal Trading Operating System
            </p>
            <p className="text-sm text-slate-400">
              Built with engineering discipline for Zerodha traders
            </p>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6 hover:border-blue-500 transition-all">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="text-lg font-semibold text-white mb-2">Immutable Data</h3>
              <p className="text-sm text-slate-400">
                Single source of truth with append-only trade records
              </p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6 hover:border-purple-500 transition-all">
              <div className="text-3xl mb-3">📈</div>
              <h3 className="text-lg font-semibold text-white mb-2">P&L Analytics</h3>
              <p className="text-sm text-slate-400">
                Daily & cumulative performance with heatmap visualization
              </p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-6 hover:border-green-500 transition-all">
              <div className="text-3xl mb-3">📝</div>
              <h3 className="text-lg font-semibold text-white mb-2">Trade Journal</h3>
              <p className="text-sm text-slate-400">
                Annotate trades with setups, reasons, and emotions
              </p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex gap-4 justify-center">
            <Link
              href="/dashboard"
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors shadow-lg shadow-blue-500/50"
            >
              Go to Dashboard
            </Link>
            <Link
              href="/upload"
              className="px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition-colors border border-slate-600"
            >
              Upload Trades
            </Link>
          </div>

          {/* Info Section */}
          <div className="mt-16 p-6 bg-slate-800/30 backdrop-blur border border-slate-700 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-3">How It Works</h3>
            <div className="text-left text-sm text-slate-300 space-y-2">
              <p>1. Download your tradebook CSV from Zerodha Console</p>
              <p>2. Upload the CSV to automatically import trades</p>
              <p>3. View analytics, P&L heatmaps, and performance metrics</p>
              <p>4. Add journal notes to review your trading behavior</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
