const borderStyles = {
    HIGH: 'border-rose-500/70 bg-rose-500/5 text-rose-100',
    LOW: 'border-amber-400/70 bg-amber-400/10 text-amber-100',
    SAFE: 'border-emerald-400/70 bg-emerald-500/10 text-emerald-100',
}

const AlertCard = ({ alert }) => {
    const statusClass = borderStyles[alert.threat] || borderStyles.SAFE

    return (
        <div className={`rounded-3xl border-l-4 border-slate-800 p-5 shadow-lg shadow-slate-950/30 ${statusClass}`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-300">{alert.zone || 'Unknown Zone'}</div>
                    <p className="mt-2 text-lg font-semibold text-white">{alert.reason}</p>
                </div>
                <div className="text-right text-sm text-slate-400">
                    <div>{alert.time}</div>
                    <div className="mt-1 uppercase tracking-[0.2em] text-xs text-slate-500">{alert.status}</div>
                </div>
            </div>
        </div>
    )
}

export default AlertCard;
