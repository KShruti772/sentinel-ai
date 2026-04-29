import { useEffect, useState } from 'react'

const colorStyles = {
    HIGH: 'bg-rose-500 text-white',
    LOW: 'bg-amber-400 text-slate-950',
    SAFE: 'bg-emerald-500 text-slate-950',
}

const PopupAlert = ({ alert, onDismiss }) => {
    const [visible, setVisible] = useState(true)
    const alertStyle = colorStyles[alert.threat] ?? colorStyles.SAFE

    useEffect(() => {
        const playTone = () => {
            if (typeof window === 'undefined' || !window.AudioContext) return
            const context = new window.AudioContext()
            const oscillator = context.createOscillator()
            const gain = context.createGain()
            oscillator.type = 'sine'
            oscillator.frequency.value = alert.threat === 'HIGH' ? 440 : 320
            gain.gain.value = 0.15
            oscillator.connect(gain)
            gain.connect(context.destination)
            oscillator.start()
            setTimeout(() => {
                oscillator.stop()
                context.close()
            }, 180)
        }

        playTone()

        const timer = window.setTimeout(() => {
            setVisible(false)
            onDismiss(alert.id)
        }, 5000)

        return () => window.clearTimeout(timer)
    }, [alert, onDismiss])

    if (!visible) return null

    return (
        <div className={`animate-fade-in fixed right-4 top-4 z-50 w-[340px] rounded-3xl border border-slate-700 p-4 shadow-2xl ${alertStyle}`}>
            <div className="flex items-start gap-3">
                <div className="mt-1 h-11 w-11 rounded-2xl bg-white/10 p-2 text-center text-xl">🚨</div>
                <div className="flex-1">
                    <div className="text-sm font-semibold uppercase tracking-[0.25em]">{alert.threat} Alert</div>
                    <p className="mt-2 text-sm leading-6 text-slate-950/95">{alert.reason}</p>
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-900/80">
                        <span>{alert.zone || 'Unknown Zone'}</span>
                        <span>{alert.time}</span>
                    </div>
                </div>
                <button
                    onClick={() => {
                        setVisible(false)
                        onDismiss(alert.id)
                    }}
                    className="text-slate-900/80 transition hover:text-slate-950"
                    aria-label="Dismiss alert"
                >
                    ×
                </button>
            </div>
        </div>
    )
}

export default PopupAlert;
