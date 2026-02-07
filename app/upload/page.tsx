'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function UploadPage() {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [dragActive, setDragActive] = useState(false);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const droppedFile = e.dataTransfer.files[0];
            if (droppedFile.name.endsWith('.csv')) {
                setFile(droppedFile);
                setResult(null);
            } else {
                alert('Please upload a CSV file');
            }
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setResult(null);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        setResult(null);

        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                setResult({
                    success: false,
                    error: data.error || 'Upload failed',
                    details: data.details || [],
                });
            } else {
                setResult({
                    success: true,
                    inserted: data.inserted,
                    skipped: data.skipped,
                    total: data.total,
                    errors: data.errors || [],
                });
            }
        } catch (error) {
            setResult({
                success: false,
                error: 'Network error. Please try again.',
            });
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
            {/* Header */}
            <nav className="border-b border-slate-700 bg-slate-900/50 backdrop-blur">
                <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                    <Link href="/" className="text-2xl font-bold text-white">
                        Trade Analytics
                    </Link>
                    <div className="flex gap-4">
                        <Link
                            href="/dashboard"
                            className="px-4 py-2 text-slate-300 hover:text-white transition-colors"
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/upload"
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Upload
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-12">
                <div className="max-w-3xl mx-auto">
                    <h1 className="text-4xl font-bold text-white mb-2">Upload Tradebook</h1>
                    <p className="text-slate-400 mb-8">
                        Import your Zerodha tradebook CSV to analyze your trades
                    </p>

                    {/* Upload Card */}
                    <div className="bg-slate-800 rounded-lg p-8 shadow-xl border border-slate-700">
                        {/* Drag & Drop Zone */}
                        <div
                            className={`border-2 border-dashed rounded-lg p-12 text-center transition-all ${dragActive
                                    ? 'border-blue-500 bg-blue-500/10'
                                    : 'border-slate-600 hover:border-slate-500'
                                }`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                            <div className="text-6xl mb-4">📁</div>
                            <p className="text-lg text-white mb-2">
                                {file ? file.name : 'Drag & drop your CSV file here'}
                            </p>
                            <p className="text-sm text-slate-400 mb-4">or</p>
                            <label className="cursor-pointer">
                                <span className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg inline-block transition-colors">
                                    Browse Files
                                </span>
                                <input
                                    type="file"
                                    accept=".csv"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                            </label>
                        </div>

                        {/* Upload Button */}
                        {file && (
                            <div className="mt-6">
                                <button
                                    onClick={handleUpload}
                                    disabled={uploading}
                                    className={`w-full py-3 rounded-lg font-semibold transition-all ${uploading
                                            ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
                                            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/50'
                                        }`}
                                >
                                    {uploading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                                            Uploading...
                                        </span>
                                    ) : (
                                        'Upload & Import Trades'
                                    )}
                                </button>
                            </div>
                        )}

                        {/* Results */}
                        {result && (
                            <div className="mt-6">
                                {result.success ? (
                                    <div className="bg-green-500/10 border border-green-500 rounded-lg p-6">
                                        <h3 className="text-lg font-semibold text-green-400 mb-3">
                                            ✓ Upload Successful
                                        </h3>
                                        <div className="space-y-2 text-sm">
                                            <p className="text-slate-300">
                                                <span className="font-semibold text-green-400">{result.inserted}</span> new
                                                trades imported
                                            </p>
                                            {result.skipped > 0 && (
                                                <p className="text-slate-300">
                                                    <span className="font-semibold text-yellow-400">{result.skipped}</span>{' '}
                                                    duplicates skipped
                                                </p>
                                            )}
                                            <p className="text-slate-400">
                                                Total processed: {result.total} trades
                                            </p>
                                        </div>
                                        {result.errors && result.errors.length > 0 && (
                                            <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500 rounded">
                                                <p className="text-yellow-400 text-sm font-semibold mb-2">
                                                    Warnings ({result.errors.length}):
                                                </p>
                                                <div className="max-h-32 overflow-y-auto text-xs text-slate-300 space-y-1">
                                                    {result.errors.slice(0, 10).map((error: string, i: number) => (
                                                        <p key={i}>• {error}</p>
                                                    ))}
                                                    {result.errors.length > 10 && (
                                                        <p className="text-yellow-400">
                                                            ... and {result.errors.length - 10} more
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                        <Link
                                            href="/dashboard"
                                            className="mt-4 block w-full py-2 bg-green-600 hover:bg-green-700 text-white text-center rounded-lg transition-colors"
                                        >
                                            View Dashboard →
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="bg-red-500/10 border border-red-500 rounded-lg p-6">
                                        <h3 className="text-lg font-semibold text-red-400 mb-3">✗ Upload Failed</h3>
                                        <p className="text-slate-300 mb-3">{result.error}</p>
                                        {result.details && result.details.length > 0 && (
                                            <div className="max-h-48 overflow-y-auto text-sm text-slate-400 space-y-1">
                                                {result.details.map((detail: string, i: number) => (
                                                    <p key={i}>• {detail}</p>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Instructions */}
                    <div className="mt-8 p-6 bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg">
                        <h3 className="text-lg font-semibold text-white mb-3">
                            How to download your tradebook from Zerodha
                        </h3>
                        <ol className="text-sm text-slate-300 space-y-2 list-decimal list-inside">
                            <li>Log in to <a href="https://console.zerodha.com" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Zerodha Console</a></li>
                            <li>Navigate to <strong>Reports → Tradebook</strong></li>
                            <li>Select your date range and segment (Equity, F&O, etc.)</li>
                            <li>Click <strong>Download CSV</strong></li>
                            <li>Upload the downloaded CSV file here</li>
                        </ol>
                    </div>
                </div>
            </main>
        </div>
    );
}
