import { useEffect } from 'react';
import { motion } from 'framer-motion';

const popupTone = {
  HIGH: 'border-rose-500/50 bg-[radial-gradient(circle_at_top,rgba(244,63,94,0.2),transparent_55%),rgba(2,6,23,0.94)] text-rose-50',
  MEDIUM:
    'border-amber-400/50 bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.18),transparent_55%),rgba(2,6,23,0.94)] text-amber-50',
  LOW: 'border-cyan-400/40 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.14),transparent_55%),rgba(2,6,23,0.94)] text-cyan-50',
};

const formatTimestamp = (value) =>
  new Date(value).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

function PopupAlert({ alert, onDismiss }) {
  useEffect(() => {
    const timeout = window.setTimeout(onDismiss, alert.threat_level === 'HIGH' ? 7000 : 4500);
    return () => window.clearTimeout(timeout);
  }, [alert.threat_level, onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -32, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -24, scale: 0.96 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className={`rounded-[24px] border p-4 shadow-[0_18px_60px_-20px_rgba(2,6,23,0.9)] backdrop-blur ${popupTone[alert.threat_level] || popupTone.LOW
        }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.24em] opacity-70">
            {alert.threat_level} alert
          </div>
          <div className="mt-2 text-lg font-semibold">{alert.threat}</div>
          <div className="mt-2 text-sm leading-6 opacity-90">{alert.description}</div>
        </div>
        <button
          onClick={onDismiss}
          className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/80 transition hover:bg-white/15"
        >
          Close
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-xs uppercase tracking-[0.2em] text-white/60">
        <span>{alert.zone}</span>
        <span>{formatTimestamp(alert.timestamp)}</span>
      </div>
    </motion.div>
  );
}

export default PopupAlert;
