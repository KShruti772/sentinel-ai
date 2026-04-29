import { useCallback, useEffect, useMemo, useState } from 'react'
import AlertCard from './components/AlertCard'
import PopupAlert from './components/PopupAlert'
import StatsCard from './components/StatsCard'
import websocketClient from './services/websocket'

const normalizeAlert = (payload) => {
    const source = payload?.data ?? payload
    const id = source.id ?? source._id ?? `${source.threat ?? 'SAFE'}-${Date.now()}`
    const threat = source.threat_level ?? source.threat ?? 'SAFE'
    const reason = source.description ?? source.reason ?? 'Unknown threat'
    const zone = source.zone ?? source.location ?? 'Unknown Zone'
    const timestamp = source.timestamp ?? source.time ?? new Date().toISOString()
    const time = new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const status = source.status ?? 'active'

    return {
        id,
        threat,
        reason,
        zone,
        timestamp,
        time,
        status,
    }
}

const parseIncomingMessage = (message) => {
    if (!message) return null
    if (message.type === 'alert' && message.data) return normalizeAlert(message.data)
    return normalizeAlert(message)
}

export default function App() {
    const [alerts, setAlerts] = useState([])
    const [popupAlerts, setPopupAlerts] = useState([])
    const [connectionStatus, setConnectionStatus] = useState('DISCONNECTED')
    const [errorMessage, setErrorMessage] = useState('')

    const addAlert = useCallback((payload) => {
        const alert = parseIncomingMessage(payload)
        if (!alert) return

        setAlerts((prev) => [alert, ...prev].slice(0, 80))
        setPopupAlerts((prev) => [alert, ...prev].slice(0, 3))
    }, [])

    const handleDismissPopup = useCallback((id) => {
        setPopupAlerts((prev) => prev.filter((alert) => alert.id !== id))
    }, [])

    const fetchAlerts = useCallback(async () => {
        try {
            const response = await fetch('http://127.0.0.1:8000/api/alerts')
            const data = await response.json()
            const normalized = Array.isArray(data)
                ? data.reverse().map(normalizeAlert)
                : []
            setAlerts(normalized)
        } catch (error) {
            console.error(error)
            setErrorMessage('Unable to load alert history')
        }
    }, [])

    useEffect(() => {
        fetchAlerts()
    }, [fetchAlerts])

    useEffect(() => {
        websocketClient.connect(
            (message) => {
                const alert = parseIncomingMessage(message)
                if (alert) addAlert(alert)
            },
            () => setConnectionStatus('CONNECTED'),
            () => setConnectionStatus('DISCONNECTED'),
            () => setConnectionStatus('ERROR')
        )

        return () => websocketClient.disconnect()
    }, [addAlert])

    const totalAlerts = alerts.length
    const highThreats = alerts.filter((item) => item.threat === 'HIGH').length
    const activeZones = useMemo(
        () => new Set(alerts.filter((item) => item.zone).map((item) => item.zone)).size,
        [alerts]
    )

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100">
            {popupAlerts.map((alert) => (
                <PopupAlert key={alert.id} alert={alert} onDismiss={handleDismissPopup} />
            ))}

            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <header className="mb-8 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-glow backdrop-blur-xl">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-[0.35em] text-sky-400/80">SentinelAI</p>
                            <h1 className="mt-3 text-3xl font-semibold text-white">Real-Time Surveillance Command Center</h1>
                            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                                Live threat monitoring with websocket alerts, popup notifications, and a modern dark dashboard.
                            </p>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                            <div className="rounded-3xl bg-slate-950/90 px-5 py-4 text-sm text-slate-300 shadow-sm border border-slate-800">
                                <div className="flex items-center justify-between gap-3">
                                    <span>System Status</span>
                                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${connectionStatus === 'CONNECTED'
                                            ? 'bg-emerald-500/15 text-emerald-300'
                                            : connectionStatus === 'DISCONNECTED'
                                                ? 'bg-rose-500/15 text-rose-300'
                                                : 'bg-amber-500/15 text-amber-300'
                                        }`}>
                                        {connectionStatus}
                                    </span>
                                </div>
                                <p className="mt-3 text-xs text-slate-500">Live websocket connection to ws://127.0.0.1:8000/ws/alerts</p>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
                    <main className="space-y-6">
                        <section className="grid gap-6 md:grid-cols-3">
                            <StatsCard label="Total Alerts" value={totalAlerts} description="Alerts received in this session" accent="sky" />
                            <StatsCard label="High Threats" value={highThreats} description="Critical incidents" accent="rose" />
                            <StatsCard label="Active Zones" value={activeZones} description="Zones under watch" accent="emerald" />
                        </section>

                        <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-glow backdrop-blur-xl">
                            <div className="mb-5 flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm uppercase tracking-[0.32em] text-slate-400">Alert History</p>
                                    <h2 className="mt-2 text-2xl font-semibold text-white">Recent Alerts</h2>
                                </div>
                                <span className="rounded-full bg-slate-800 px-4 py-2 text-xs uppercase tracking-[0.25em] text-slate-400">
                                    Live updates
                                </span>
                            </div>

                            {errorMessage ? (
                                <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-100">
                                    {errorMessage}
                                </div>
                            ) : alerts.length === 0 ? (
                                <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950/80 p-8 text-center text-slate-500">
                                    No alerts have arrived yet.
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {alerts.map((alert) => (
                                        <AlertCard key={alert.id} alert={alert} />
                                    ))}
                                </div>
                            )}
                        </section>
                    </main>

                    <aside className="space-y-6">
                        <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-glow backdrop-blur-xl">
                            <p className="text-sm uppercase tracking-[0.32em] text-slate-400">Quick Actions</p>
                            <div className="mt-5 space-y-4">
                                <div className="rounded-3xl bg-slate-950/80 border border-slate-800 p-4 text-sm text-slate-300">
                                    <p className="font-semibold text-white">Live Feed</p>
                                    <p className="mt-2 text-slate-500">Camera integration active. Alerts arrive instantly via websocket.</p>
                                </div>
                                <div className="rounded-3xl bg-slate-950/80 border border-slate-800 p-4 text-sm text-slate-300">
                                    <p className="font-semibold text-white">Threat Center</p>
                                    <p className="mt-2 text-slate-500">High severity alerts highlight the most urgent incidents.</p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-glow backdrop-blur-xl">
                            <p className="text-sm uppercase tracking-[0.32em] text-slate-400">Activity</p>
                            <div className="mt-5 space-y-3 text-sm text-slate-300">
                                <div className="flex items-center justify-between rounded-2xl bg-slate-950/80 px-4 py-3">
                                    <span>Total Alerts</span>
                                    <span className="font-semibold text-white">{totalAlerts}</span>
                                </div>
                                <div className="flex items-center justify-between rounded-2xl bg-slate-950/80 px-4 py-3">
                                    <span>High Priority</span>
                                    <span className="font-semibold text-white">{highThreats}</span>
                                </div>
                                <div className="flex items-center justify-between rounded-2xl bg-slate-950/80 px-4 py-3">
                                    <span>Zones Active</span>
                                    <span className="font-semibold text-white">{activeZones}</span>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    )
}
