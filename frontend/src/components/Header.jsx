import React from 'react';

const Header = ({ connectionStatus }) => {
    return (
        <header className="border-b border-slate-800 bg-slate-950 px-6 py-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-sky-400/80">Admin Dashboard</p>
                    <h1 className="mt-2 text-3xl font-semibold text-white">SentinelAI Command Center</h1>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="rounded-3xl bg-slate-900 px-4 py-3 text-sm text-slate-300 shadow-lg shadow-slate-950/20">
                        <div className="font-medium text-white">WebSocket Status</div>
                        <div className="mt-2 flex items-center gap-2">
                            <span className={`inline-block h-2.5 w-2.5 rounded-full animate-pulse ${connectionStatus ? 'bg-emerald-400' : 'bg-rose-500'}`}></span>
                            <span className="font-semibold">{connectionStatus ? '✅ CONNECTED' : '❌ DISCONNECTED'}</span>
                        </div>
                    </div>
                    <div className="rounded-3xl bg-slate-900 px-4 py-3 text-sm text-slate-300 shadow-lg shadow-slate-950/20">
                        <div className="font-medium text-white">Live Feed</div>
                        <p className="mt-2 text-slate-400">Real-time monitoring active</p>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
