import React from 'react';

const Sidebar = ({ stats }) => {
    return (
        <aside className="w-72 bg-slate-950 border-r border-slate-800 text-slate-100">
            <div className="p-8 border-b border-slate-800">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-400">
                        🛡️
                    </div>
                    <div>
                        <h1 className="text-xl font-semibold">SentinelAI</h1>
                        <p className="text-sm text-slate-400">Zone-based surveillance</p>
                    </div>
                </div>
            </div>

            <div className="p-6 space-y-5 border-b border-slate-800">
                <div className="text-xs uppercase tracking-[0.3em] text-slate-500">Quick Stats</div>
                <div className="grid gap-3">
                    <div className="rounded-3xl bg-slate-900 px-4 py-3 text-sm">
                        <div className="text-slate-400">Total Alerts</div>
                        <div className="mt-2 text-2xl font-semibold text-white">{stats?.total_alerts ?? 0}</div>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                        <div className="rounded-3xl bg-slate-900 px-4 py-3 text-sm">
                            <div className="text-slate-400">High</div>
                            <div className="mt-2 text-xl font-semibold text-rose-300">{stats?.by_level?.HIGH ?? 0}</div>
                        </div>
                        <div className="rounded-3xl bg-slate-900 px-4 py-3 text-sm">
                            <div className="text-slate-400">Low</div>
                            <div className="mt-2 text-xl font-semibold text-amber-300">{stats?.by_level?.LOW ?? 0}</div>
                        </div>
                    </div>
                </div>
            </div>

            <nav className="p-6 space-y-2">
                <div className="text-xs uppercase tracking-[0.3em] text-slate-500">Navigation</div>
                <a href="#" className="block rounded-3xl px-4 py-3 bg-slate-900 text-white hover:bg-slate-800 transition-colors">
                    📊 Dashboard
                </a>
                <a href="#" className="block rounded-3xl px-4 py-3 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                    🔔 Alerts
                </a>
                <a href="#" className="block rounded-3xl px-4 py-3 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                    📈 Analytics
                </a>
                <a href="#" className="block rounded-3xl px-4 py-3 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                    ⚙️ Settings
                </a>
            </nav>

            <div className="mt-auto p-6 text-xs text-slate-500">
                <div>Ready for deployment</div>
                <div className="mt-2">v1.0.0</div>
            </div>
        </aside>
    );
};

export default Sidebar;
