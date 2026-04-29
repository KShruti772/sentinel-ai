import React from 'react';

const threatStyles = {
    SAFE: 'border-l-4 border-emerald-400 bg-emerald-400/10',
    LOW: 'border-l-4 border-amber-400 bg-amber-400/10',
    HIGH: 'border-l-4 border-rose-400 bg-rose-400/10',
};

const badgeStyles = {
    SAFE: 'bg-emerald-400/10 text-emerald-300',
    LOW: 'bg-amber-400/10 text-amber-300',
    HIGH: 'bg-rose-400/10 text-rose-300',
};

const AlertCard = ({ alert }) => {
    const imgSrc = alert.snapshot_path
        ? `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'}${alert.snapshot_path}`
        : null;

    return (
        <div className={`rounded-3xl p-4 ${threatStyles[alert.threat_level] || 'border-l-4 border-slate-600'} shadow-lg shadow-slate-950/10`}>
            <div className="flex items-start justify-between gap-4">
                <div>
                    <div className="flex flex-wrap gap-2 items-center">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${badgeStyles[alert.threat_level] || 'bg-slate-700 text-slate-300'}`}>
                            {alert.threat_level}
                        </span>
                        <span className="text-xs text-slate-400">{alert.zone || 'Zone Unknown'}</span>
                    </div>
                    <div className="mt-3 text-sm font-semibold text-white">{alert.description}</div>
                </div>
                <div className="text-xs text-slate-400">{new Date(alert.timestamp).toLocaleTimeString()}</div>
            </div>

            {imgSrc ? (
                <div className="mt-4 overflow-hidden rounded-3xl border border-slate-800 bg-slate-950">
                    <img src={imgSrc} alt="Alert snapshot" className="h-40 w-full object-cover" />
                </div>
            ) : (
                <div className="mt-4 rounded-3xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-400">
                    Snapshot unavailable
                </div>
            )}
        </div>
    );
};

export default AlertCard;
