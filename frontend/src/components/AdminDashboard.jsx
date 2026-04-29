import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Clock3, ShieldCheck } from 'lucide-react';

const NAV_ITEMS = ['Command', 'Analytics', 'Zones', 'Staff', 'Logs', 'System'];

const formatTimestamp = (value) =>
  new Date(value).toLocaleString([], {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short',
  });

const levelClasses = {
  HIGH: 'bg-rose-500/15 text-rose-200 ring-1 ring-inset ring-rose-500/40',
  MEDIUM: 'bg-amber-400/15 text-amber-100 ring-1 ring-inset ring-amber-400/40',
  LOW: 'bg-cyan-400/15 text-cyan-100 ring-1 ring-inset ring-cyan-400/30',
  SAFE: 'bg-emerald-400/15 text-emerald-100 ring-1 ring-inset ring-emerald-400/30',
};

function MetricCard({ label, value, tone, note }) {
  const tones = {
    cyan: 'from-cyan-500/25 to-slate-900',
    rose: 'from-rose-500/25 to-slate-900',
    amber: 'from-amber-400/20 to-slate-900',
    emerald: 'from-emerald-500/20 to-slate-900',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`rounded-[28px] border border-white/8 bg-gradient-to-br ${tones[tone]} p-5 shadow-[0_18px_60px_-30px_rgba(6,182,212,0.35)]`}
    >
      <div className="text-xs uppercase tracking-[0.26em] text-slate-400">{label}</div>
      <div className="mt-4 text-4xl font-semibold text-white">{value}</div>
      <div className="mt-4 flex items-center gap-2 text-sm text-slate-400">
        <ShieldCheck className="h-4 w-4 text-cyan-200" />
        <span>{note}</span>
      </div>
    </motion.div>
  );
}

function TrendChart({ timeline }) {
  const points = timeline?.length ? timeline : [{ bucket: 'Now', total: 0, high: 0 }];
  const maxValue = Math.max(...points.map((point) => point.total), 1);
  const width = 460;
  const height = 190;
  const step = points.length > 1 ? width / (points.length - 1) : width;

  const linePoints = points
    .map((point, index) => {
      const x = index * step;
      const y = height - (point.total / maxValue) * (height - 26) - 8;
      return `${x},${y}`;
    })
    .join(' ');

  const fillPoints = `0,${height} ${linePoints} ${width},${height}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: 'easeOut' }}
      className="rounded-[28px] border border-white/8 bg-slate-950/70 p-5"
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Alert Velocity</h3>
          <p className="text-sm text-slate-400">Recent alerts over time for fast trend checks.</p>
        </div>
        <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-100">
          Live
        </span>
      </div>

      <div className="mt-6">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full">
          <defs>
            <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="rgba(34,211,238,0.45)" />
              <stop offset="100%" stopColor="rgba(34,211,238,0.02)" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((ratio) => (
            <line
              key={ratio}
              x1="0"
              y1={height * ratio}
              x2={width}
              y2={height * ratio}
              stroke="rgba(148,163,184,0.16)"
              strokeDasharray="4 6"
            />
          ))}
          <polygon points={fillPoints} fill="url(#trend-fill)" />
          <polyline
            points={linePoints}
            fill="none"
            stroke="rgb(34,211,238)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {points.map((point, index) => {
            const x = index * step;
            const y = height - (point.total / maxValue) * (height - 26) - 8;
            return <circle key={point.bucket} cx={x} cy={y} r="5" fill="rgb(34,211,238)" />;
          })}
        </svg>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {points.map((point) => (
          <div key={point.bucket} className="rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-3">
            <div className="text-xs uppercase tracking-[0.22em] text-slate-500">{point.bucket}</div>
            <div className="mt-2 text-xl font-semibold text-white">{point.total}</div>
            <div className="text-xs text-slate-400">{point.high} high-severity</div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
function LiveFeedPanel({ frameData, connectionStatus }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: 'easeOut' }}
      className="rounded-[28px] border border-white/8 bg-slate-950/70 p-5"
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Live Camera Intelligence</h3>
          <p className="text-sm text-slate-400">AI stream diagnostics and latest frame analysis.</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] ${connectionStatus ? 'bg-emerald-400/10 text-emerald-100' : 'bg-rose-500/10 text-rose-100'
            }`}
        >
          {connectionStatus ? 'Streaming' : 'Disconnected'}
        </span>
      </div>

      <div className="scanner-grid mt-6 overflow-hidden rounded-[24px] border border-cyan-400/15 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.14),transparent_55%),linear-gradient(180deg,rgba(2,6,23,0.4),rgba(2,6,23,0.95))] p-5">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.22em] text-cyan-100/80">
          <span>{frameData?.camera_name || 'Camera-1'}</span>
          <span>Frame {frameData?.frame_id ?? '--'}</span>
        </div>

        <div className="mt-5 overflow-hidden rounded-[24px] border border-white/8 bg-black/40">
          {frameData?.preview_image ? (
            <img
              src={frameData.preview_image}
              alt="Live surveillance preview"
              className="h-[320px] w-full object-cover"
            />
          ) : (
            <div className="flex h-[320px] items-center justify-center text-sm text-slate-500">
              Waiting for live laptop camera feed
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/8 bg-black/20 p-4">
            <div className="text-xs uppercase tracking-[0.22em] text-slate-500">Threat Level</div>
            <div className="mt-3 text-2xl font-semibold text-white">{frameData?.threat_level || 'SAFE'}</div>
          </div>
          <div className="rounded-2xl border border-white/8 bg-black/20 p-4">
            <div className="text-xs uppercase tracking-[0.22em] text-slate-500">Detected Objects</div>
            <div className="mt-3 text-2xl font-semibold text-white">{frameData?.detection_count ?? 0}</div>
          </div>
          <div className="rounded-2xl border border-white/8 bg-black/20 p-4">
            <div className="text-xs uppercase tracking-[0.22em] text-slate-500">Motion Score</div>
            <div className="mt-3 text-base font-semibold text-cyan-100">
              {typeof frameData?.raw_data?.motion_score === 'number'
                ? frameData.raw_data.motion_score.toFixed(2)
                : '0.00'}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-white/8 bg-black/20 p-4 text-sm text-slate-300">
          <pre className="whitespace-pre-wrap font-mono text-xs leading-6 text-slate-400">
            {JSON.stringify(frameData?.raw_data || { message: 'Awaiting live frame analysis' }, null, 2)}
          </pre>
        </div>
      </div>
    </motion.div>
  );
}

function SystemStatusCard({ systemStatus, connectionStatus }) {
  const items = [
    ['WebSocket', connectionStatus ? 'ONLINE' : 'OFFLINE'],
    ['Camera', systemStatus.camera_status || 'UNKNOWN'],
    ['AI Engine', systemStatus.ai_status || 'UNKNOWN'],
    ['Snapshots', systemStatus.snapshot_storage || 'UNKNOWN'],
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: 'easeOut' }}
      className="rounded-[28px] border border-white/8 bg-slate-950/70 p-5"
    >
      <h3 className="text-lg font-semibold text-white">System Status</h3>
      <p className="text-sm text-slate-400">Operational health across ingest, AI, and response channels.</p>
      <div className="mt-5 space-y-3">
        {items.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
            <span className="text-sm text-slate-400">{label}</span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] ${value === 'OFFLINE' || value === 'UNKNOWN'
                ? 'bg-rose-500/10 text-rose-100'
                : 'bg-emerald-400/10 text-emerald-100'
                }`}
            >
              {value}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 text-xs uppercase tracking-[0.2em] text-slate-500">
        {systemStatus.websocket_clients || 0} active websocket clients
      </div>
      <div className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-500">
        supported weapon labels: {(systemStatus.supported_weapon_labels || []).join(', ') || 'none in current weights'}
      </div>
    </motion.div>
  );
}

function HeatmapCard({ zones, alertsPerZone }) {
  const maxCount = Math.max(...zones.map((zone) => alertsPerZone[zone] || 0), 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: 'easeOut' }}
      className="rounded-[28px] border border-white/8 bg-slate-950/70 p-5"
    >
      <h3 className="text-lg font-semibold text-white">Priority Heatmap</h3>
      <p className="text-sm text-slate-400">Zone pressure based on current alert history.</p>
      <div className="mt-5 grid gap-3">
        {zones.map((zone) => {
          const count = alertsPerZone[zone] || 0;
          const intensity = count / maxCount;
          return (
            <div key={zone} className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-white">{zone}</span>
                <span className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.22em] text-slate-300">
                  {count}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-900">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500"
                  style={{ width: `${Math.max(intensity * 100, 6)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

function AdminDashboard({
  alerts,
  stats,
  frameData,
  connectionStatus,
  zones,
  staffAssignments,
  onAddZone,
  onRenameZone,
  onAddStaffAssignment,
  onUpdateStaffAssignment,
  onRemoveStaffAssignment,
  onSwitchRole,
}) {
  const [newZone, setNewZone] = useState('');
  const [editingZone, setEditingZone] = useState(null);
  const [editingValue, setEditingValue] = useState('');
  const [staffName, setStaffName] = useState('');
  const [staffZone, setStaffZone] = useState(zones[0] || '');
  const [zoneFilter, setZoneFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [localTime, setLocalTime] = useState(new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setLocalTime(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const filteredAlerts = useMemo(
    () =>
      alerts.filter((alert) => {
        if (zoneFilter && alert.zone !== zoneFilter) {
          return false;
        }
        if (statusFilter && alert.status !== statusFilter) {
          return false;
        }
        return true;
      }),
    [alerts, statusFilter, zoneFilter],
  );

  const recentAlerts = filteredAlerts.slice(0, 7);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_30%),radial-gradient(circle_at_right,rgba(251,191,36,0.12),transparent_28%),linear-gradient(180deg,#07131c_0%,#030712_100%)]">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.05)_1px,transparent_1px)] bg-[size:36px_36px] opacity-25" />

      <div className="relative flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-white/8 bg-slate-950/70 px-6 py-8 backdrop-blur xl:block">
          <div className="rounded-[28px] border border-cyan-400/15 bg-[linear-gradient(135deg,rgba(8,47,73,0.95),rgba(3,7,18,0.95))] p-5">
            <div className="text-xs uppercase tracking-[0.28em] text-cyan-100/70">SentinelAI</div>
            <h1 className="mt-3 text-2xl font-semibold text-white">Admin Command</h1>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Run the control room, watch the alert stream, and keep zones and operators aligned.
            </p>
          </div>

          <nav className="mt-8 space-y-2">
            {NAV_ITEMS.map((item, index) => (
              <div
                key={item}
                className={`rounded-2xl px-4 py-3 text-sm font-medium ${index === 0
                  ? 'bg-cyan-400/10 text-cyan-100 ring-1 ring-inset ring-cyan-400/30'
                  : 'text-slate-400 hover:bg-white/[0.03] hover:text-slate-200'
                  }`}
              >
                {item}
              </div>
            ))}
          </nav>

          <div className="mt-8 rounded-[28px] border border-white/8 bg-white/[0.03] p-5">
            <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Response Coverage</div>
            <div className="mt-4 text-4xl font-semibold text-white">{staffAssignments.length}</div>
            <div className="mt-2 text-sm text-slate-400">Operators currently configured for zone response.</div>
          </div>
        </aside>

        <main className="relative z-10 flex-1 px-4 py-6 md:px-6 xl:px-8">
          <section className="rounded-[32px] border border-white/8 bg-slate-950/55 p-6 shadow-[0_32px_100px_-45px_rgba(34,211,238,0.35)] backdrop-blur">
            <motion.section
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, ease: 'easeOut' }}
              className="rounded-[32px] border border-white/8 bg-slate-950/55 p-6 shadow-[0_32px_100px_-45px_rgba(34,211,238,0.35)] backdrop-blur"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <div className="text-xs uppercase tracking-[0.3em] text-cyan-100/70">Control + Analytics</div>
                  <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white md:text-5xl">
                    Security operations at a glance.
                  </h2>
                  <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300 md:text-base">
                    Monitor live threats, coordinate staff coverage, and review every incident with a control-room
                    layout built for fast decision-making.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-full px-4 py-2 text-sm font-semibold uppercase tracking-[0.18em] ${connectionStatus
                      ? 'bg-emerald-400/12 text-emerald-100'
                      : 'bg-rose-500/10 text-rose-100'
                      }`}
                  >
                    {connectionStatus ? 'Live feed online' : 'Realtime offline'}
                  </span>
                  <button
                    onClick={onSwitchRole}
                    className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
                  >
                    Open Staff View
                  </button>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-300">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2">
                  <Clock3 className="h-4 w-4 text-cyan-300" />
                  <span>{localTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/70 px-4 py-2">
                  <Activity className="h-4 w-4 text-emerald-300" />
                  <span>{connectionStatus ? 'Stream connected' : 'Waiting for feed'}</span>
                </div>
              </div>
            </motion.section>

            <section className="mt-6 grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
              <MetricCard label="Total Alerts" value={stats.total_alerts} tone="cyan" note="All incidents captured in history" />
              <MetricCard label="High Severity" value={stats.high_severity_alerts} tone="rose" note="Requires immediate command attention" />
              <MetricCard label="Active Queue" value={stats.active_alerts} tone="amber" note="Open incidents still in response cycle" />
              <MetricCard
                label="Connected Clients"
                value={stats.system_status.websocket_clients || 0}
                tone="emerald"
                note="Dashboards currently subscribed in real time"
              />
            </section>

            <section className="mt-6 grid gap-6 2xl:grid-cols-[1.35fr_0.9fr]">
              <div className="space-y-6">
                <TrendChart timeline={stats.alerts_timeline} />
                <LiveFeedPanel frameData={frameData} connectionStatus={connectionStatus} />
              </div>

              <div className="space-y-6">
                <SystemStatusCard systemStatus={stats.system_status} connectionStatus={connectionStatus} />
                <HeatmapCard zones={zones} alertsPerZone={stats.alerts_per_zone || {}} />
              </div>
            </section>

            <section className="mt-6 grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
              <div className="rounded-[28px] border border-white/8 bg-slate-950/60 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-white">Live Alert Feed</h3>
                    <p className="text-sm text-slate-400">Newest incidents arriving from the AI pipeline.</p>
                  </div>
                  <span className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.22em] text-slate-300">
                    {recentAlerts.length} visible
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  {recentAlerts.map((alert) => (
                    <div key={alert.id} className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="text-base font-semibold text-white">{alert.threat}</div>
                          <div className="mt-1 text-sm text-slate-400">{alert.description}</div>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${levelClasses[alert.threat_level]}`}>
                          {alert.threat_level}
                        </span>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-3 text-xs uppercase tracking-[0.18em] text-slate-500">
                        <span>{alert.zone}</span>
                        <span>{alert.status}</span>
                        <span>{formatTimestamp(alert.timestamp)}</span>
                      </div>
                    </div>
                  ))}
                  {!recentAlerts.length && (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-8 text-center text-slate-500">
                      No alerts match the current filters.
                    </div>
                  )}
                </div>
              </div>

              <div className="grid gap-6 xl:grid-cols-2">
                <div className="rounded-[28px] border border-white/8 bg-slate-950/60 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-white">Zone Management</h3>
                      <p className="text-sm text-slate-400">Add or rename monitored zones.</p>
                    </div>
                  </div>

                  <div className="mt-5 flex gap-3">
                    <input
                      value={newZone}
                      onChange={(event) => setNewZone(event.target.value)}
                      placeholder="Add a new zone"
                      className="flex-1 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50"
                    />
                    <button
                      onClick={() => {
                        onAddZone(newZone);
                        setNewZone('');
                      }}
                      className="rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                    >
                      Add
                    </button>
                  </div>

                  <div className="mt-5 space-y-3">
                    {zones.map((zone) => (
                      <div key={zone} className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                        {editingZone === zone ? (
                          <div className="flex gap-3">
                            <input
                              value={editingValue}
                              onChange={(event) => setEditingValue(event.target.value)}
                              className="flex-1 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
                            />
                            <button
                              onClick={() => {
                                onRenameZone(zone, editingValue);
                                setEditingZone(null);
                                setEditingValue('');
                              }}
                              className="rounded-2xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <div className="text-sm font-semibold text-white">{zone}</div>
                              <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                                {stats.alerts_per_zone?.[zone] || 0} recorded alerts
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                setEditingZone(zone);
                                setEditingValue(zone);
                              }}
                              className="rounded-full bg-white/5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-300"
                            >
                              Edit
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[28px] border border-white/8 bg-slate-950/60 p-5">
                  <h3 className="text-lg font-semibold text-white">Staff Management</h3>
                  <p className="text-sm text-slate-400">Assign operators to the zones they cover.</p>

                  <div className="mt-5 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                    <input
                      value={staffName}
                      onChange={(event) => setStaffName(event.target.value)}
                      placeholder="Staff name"
                      className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/50"
                    />
                    <select
                      value={staffZone}
                      onChange={(event) => setStaffZone(event.target.value)}
                      className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
                    >
                      {zones.map((zone) => (
                        <option key={zone} value={zone}>
                          {zone}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => {
                        onAddStaffAssignment(staffName, staffZone);
                        setStaffName('');
                      }}
                      className="rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950"
                    >
                      Assign
                    </button>
                  </div>

                  <div className="mt-5 space-y-3">
                    {staffAssignments.map((assignment) => (
                      <div key={assignment.id} className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-semibold text-white">{assignment.name}</div>
                            <div className="text-xs uppercase tracking-[0.18em] text-slate-500">Zone assignment</div>
                          </div>
                          <button
                            onClick={() => onRemoveStaffAssignment(assignment.id)}
                            className="rounded-full bg-rose-500/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-rose-100"
                          >
                            Remove
                          </button>
                        </div>
                        <select
                          value={assignment.zone}
                          onChange={(event) => onUpdateStaffAssignment(assignment.id, event.target.value)}
                          className="mt-4 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
                        >
                          {zones.map((zone) => (
                            <option key={zone} value={zone}>
                              {zone}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="mt-6 rounded-[28px] border border-white/8 bg-slate-950/60 p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white">Alert Logs</h3>
                  <p className="text-sm text-slate-400">Full incident history with zone and status filters.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <select
                    value={zoneFilter}
                    onChange={(event) => setZoneFilter(event.target.value)}
                    className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
                  >
                    <option value="">All zones</option>
                    {zones.map((zone) => (
                      <option key={zone} value={zone}>
                        {zone}
                      </option>
                    ))}
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
                  >
                    <option value="">All statuses</option>
                    <option value="NEW">NEW</option>
                    <option value="ACCEPTED">ACCEPTED</option>
                    <option value="IGNORED">IGNORED</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </div>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="min-w-full text-left">
                  <thead>
                    <tr className="border-b border-white/8 text-xs uppercase tracking-[0.22em] text-slate-500">
                      <th className="px-4 py-3">Threat</th>
                      <th className="px-4 py-3">Severity</th>
                      <th className="px-4 py-3">Zone</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {filteredAlerts.map((alert) => (
                      <tr key={alert.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-4">
                          <div className="font-semibold text-white">{alert.threat}</div>
                          <div className="mt-1 text-sm text-slate-400">{alert.description}</div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${levelClasses[alert.threat_level]}`}>
                            {alert.threat_level}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-300">{alert.zone}</td>
                        <td className="px-4 py-4 text-sm text-slate-300">{alert.status}</td>
                        <td className="px-4 py-4 text-sm text-slate-400">{formatTimestamp(alert.timestamp)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </section>
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
