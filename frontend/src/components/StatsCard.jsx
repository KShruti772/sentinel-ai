import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

const accentClasses = {
    cyan: {
        gradient: 'from-cyan-500 to-sky-500',
        shadow: 'shadow-cyan-500/30',
    },
    rose: {
        gradient: 'from-rose-500 to-pink-500',
        shadow: 'shadow-rose-500/30',
    },
    amber: {
        gradient: 'from-amber-500 to-orange-500',
        shadow: 'shadow-amber-500/30',
    },
};

const StatsCard = ({ label, value, description, accent = 'cyan' }) => {
    const accentStyle = accentClasses[accent] || accentClasses.cyan;
    const [displayValue, setDisplayValue] = useState(
        typeof value === 'number' ? 0 : value,
    );

    const formattedValue = useMemo(() => {
        if (typeof displayValue === 'number') {
            return displayValue.toLocaleString();
        }
        return displayValue;
    }, [displayValue]);

    useEffect(() => {
        if (typeof value !== 'number') {
            setDisplayValue(value);
            return;
        }

        let start = 0;
        const duration = 550;
        const step = Math.max(1, Math.round(value / (duration / 24)));
        const timer = window.setInterval(() => {
            start += step;
            if (start >= value) {
                setDisplayValue(value);
                window.clearInterval(timer);
            } else {
                setDisplayValue(start);
            }
        }, 24);

        return () => window.clearInterval(timer);
    }, [value]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-slate-950/20"
        >
            <div className="flex items-center justify-between gap-4">
                <div>
                    <div className="text-sm uppercase tracking-[0.3em] text-slate-400">{label}</div>
                    <div className="mt-3 text-4xl font-semibold text-white">{formattedValue}</div>
                </div>
                <div className={`h-14 w-14 rounded-3xl bg-gradient-to-br ${accentStyle.gradient} ${accentStyle.shadow}`} />
            </div>
            <p className="mt-4 text-sm text-slate-400">{description}</p>
        </motion.div>
    );
};

export default StatsCard;
