const accentStyles = {
    sky: 'from-sky-500 to-cyan-500 shadow-sky-500/20',
    rose: 'from-rose-500 to-pink-500 shadow-rose-500/20',
    emerald: 'from-emerald-500 to-lime-500 shadow-emerald-500/20',
}

const StatsCard = ({ label, value, description, accent = 'sky' }) => {
    const accentClass = accentStyles[accent] ?? accentStyles.sky

    return (
        <div className="rounded-3xl border border-slate-800 bg-slate-950 p-6 shadow-glow backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <div className="text-xs uppercase tracking-[0.28em] text-slate-400">{label}</div>
                    <div className="mt-3 text-4xl font-semibold text-white">{value}</div>
                </div>
                <div className={`h-14 w-14 rounded-3xl bg-gradient-to-br ${accentClass}`} />
            </div>
            <p className="mt-4 text-sm text-slate-400">{description}</p>
        </div>
    )
}

export default StatsCard;
