import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Eye, ShieldCheck, Users } from 'lucide-react';

const severityCardClasses = {
  HIGH: 'border-rose-500/60 bg-[radial-gradient(circle_at_top,rgba(244,63,94,0.2),transparent_50%),rgba(15,23,42,0.96)] animate-threat-flash',
  MEDIUM:
    'border-amber-400/50 bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.18),transparent_48%),rgba(15,23,42,0.96)]',
  LOW: 'border-cyan-400/35 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.12),transparent_48%),rgba(15,23,42,0.96)]',
};

const badgeClasses = {
  HIGH: 'bg-rose-500/15 text-rose-100 ring-1 ring-inset ring-rose-500/40',
  MEDIUM: 'bg-amber-400/15 text-amber-100 ring-1 ring-inset ring-amber-400/40',
  LOW: 'bg-cyan-400/15 text-cyan-100 ring-1 ring-inset ring-cyan-400/30',
  SAFE: 'bg-emerald-400/15 text-emerald-100 ring-1 ring-inset ring-emerald-400/30',
};

const formatTimestamp = (value) =>
  new Date(value).toLocaleString([], {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short',
  });

const summarizeObjects = (alert) => {
  const details = alert?.detections?.details || [];
  const objects = alert?.detections?.objects;
  if (Array.isArray(objects)) {
    return objects.join(', ') || 'None';
  }
  if (details.length) {
    return details.map((item) => item.class).filter(Boolean).join(', ') || 'None';
  }
  return 'None';
};

const getMotionScore = (alert) => {
  const value = alert?.detections?.motion ?? alert?.detections?.motion_score;
  return typeof value === 'number' ? value.toFixed(2) : '0.00';
};

function CounterCard({ label, value, tone }) {
  const tones = {
    rose: 'from-rose-500/25 to-slate-950',
    amber: 'from-amber-400/25 to-slate-950',
    cyan: 'from-cyan-500/25 to-slate-950',
    emerald: 'from-emerald-500/25 to-slate-950',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: 'easeOut' }}
      className={`rounded-[28px] border border-white/8 bg-gradient-to-br ${tones[tone]} p-5`}
    >
      <div className="text-xs uppercase tracking-[0.24em] text-slate-500">{label}</div>
      <div className="mt-3 text-4xl font-semibold text-white">{value}</div>
    </motion.div>
  );
}

function StaffDashboard({
  alerts,
  stats,
  frameData,
  connectionStatus,
  staffAssignments,
  currentStaffId,
  onSelectStaff,
  onAcceptAlert,
  onIgnoreAlert,
  onResolveAlert,
  onSwitchRole,
}) {
  const [zoneFilter, setZoneFilter] = useState('assigned');
  const [pendingAlertId, setPendingAlertId] = useState(null);

  const currentStaff = useMemo(
    () => staffAssignments.find((member) => member.id === currentStaffId) || staffAssignments[0] || null,
    [currentStaffId, staffAssignments],
  );

  useEffect(() => {
    setZoneFilter('assigned');
  }, [currentStaffId]);

  const visibleAlerts = useMemo(() => {
    const activeAlerts = alerts.filter(
      (alert) => alert.status !== 'IGNORED' && alert.status !== 'RESOLVED',
    );

    if (zoneFilter === 'all' || !currentStaff) {
      return activeAlerts;
    }

    return activeAlerts.filter((alert) => alert.zone === currentStaff.zone);
  }, [alerts, currentStaff, zoneFilter]);

  const newAlertsCount = visibleAlerts.filter((alert) => alert.status === 'NEW').length;
  const respondingCount = visibleAlerts.filter((alert) => alert.status === 'ACCEPTED').length;
  const highPriorityCount = visibleAlerts.filter((alert) => alert.threat_level === 'HIGH').length;

  const handleAction = async (action, alertId) => {
    setPendingAlertId(alertId);
    try {
      await action(alertId);
    } finally {
      setPendingAlertId(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: 'easeOut' }}
      className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.12),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(244,63,94,0.12),transparent_25%),linear-gradient(180deg,#0b1120_0%,#020617_100%)] px-4 py-6 md:px-6 xl:px-8"
    >
      <div className="mx-auto max-w-[1600px] space-y-6">
        <section className="rounded-[32px] border border-white/8 bg-slate-950/70 p-6 shadow-[0_32px_100px_-45px_rgba(244,63,94,0.25)] backdrop-blur">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.3em] text-amber-100/80">Realtime Monitoring + Response</div>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white md:text-5xl">
                Staff Response Deck
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300 md:text-base">
                Accept, ignore, and resolve incidents from the live queue while keeping your assigned zone under
                continuous watch.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold uppercase tracking-[0.18em] ${connectionStatus ? 'bg-emerald-400/12 text-emerald-100' : 'bg-rose-500/10 text-rose-100'
                  }`}
              >
                {connectionStatus ? 'Realtime connected' : 'Realtime disconnected'}
              </span>
              <button
                onClick={onSwitchRole}
                className="rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
              >
                Open Admin View
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
          <CounterCard label="New Alerts" value={newAlertsCount} tone="rose" />
          <CounterCard label="Responding" value={respondingCount} tone="amber" />
          <CounterCard label="High Threats" value={highPriorityCount} tone="cyan" />
          <CounterCard label="Assigned Zone Alerts" value={visibleAlerts.length} tone="emerald" />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
          <div className="space-y-6">
            <div className="rounded-[28px] border border-white/8 bg-slate-950/70 p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">Operator Assignment</h2>
                  <p className="text-sm text-slate-400">Choose the active operator and lock into their zone queue.</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <select
                    value={currentStaff?.id || ''}
                    onChange={(event) => onSelectStaff(event.target.value)}
                    className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-amber-400/50"
                  >
                    {staffAssignments.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} - {member.zone}
                      </option>
                    ))}
                  </select>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-300">
                    Assigned zone: <span className="font-semibold text-white">{currentStaff?.zone || 'Unassigned'}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  onClick={() => setZoneFilter('assigned')}
                  className={`rounded-full px-4 py-2 text-sm font-semibold ${zoneFilter === 'assigned'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                >
                  Assigned Zone
                </button>
                <button
                  onClick={() => setZoneFilter('all')}
                  className={`rounded-full px-4 py-2 text-sm font-semibold ${zoneFilter === 'all'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                >
                  All Zones
                </button>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/8 bg-slate-950/70 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">Realtime Alert Queue</h2>
                  <p className="text-sm text-slate-400">Large, actionable incident cards for fast response.</p>
                </div>
                <span className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.22em] text-slate-300">
                  {visibleAlerts.length} active
                </span>
              </div>

              <div className="mt-5 space-y-4">
                {visibleAlerts.map((alert, index) => {
                  const isPending = pendingAlertId === alert.id;
                  const isAccepted = alert.status === 'ACCEPTED';
                  const canResolve = alert.status === 'ACCEPTED';
                  const canAcknowledge = alert.status === 'NEW';

                  return (
                    <motion.div
                      key={alert.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.32, ease: 'easeOut', delay: index * 0.05 }}
                      className={`rounded-[28px] border p-5 shadow-[0_22px_50px_-30px_rgba(15,23,42,0.9)] ${severityCardClasses[alert.threat_level] || severityCardClasses.LOW
                        }`}
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${badgeClasses[alert.threat_level]}`}>
                              {alert.threat_level}
                            </span>
                            <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-200">
                              {isAccepted ? 'Responding' : alert.status}
                            </span>
                          </div>
                          <h3 className="mt-4 text-2xl font-semibold text-white">{alert.threat}</h3>
                          <p className="mt-2 text-sm leading-7 text-slate-300">{alert.description}</p>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-slate-300">
                          <div>{alert.zone}</div>
                          <div className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-500">
                            {formatTimestamp(alert.timestamp)}
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-3 md:grid-cols-4">
                        <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                          <div className="text-xs uppercase tracking-[0.18em] text-slate-500">Threat Type</div>
                          <div className="mt-2 text-sm font-semibold text-white">{alert.threat}</div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                          <div className="text-xs uppercase tracking-[0.18em] text-slate-500">Zone</div>
                          <div className="mt-2 text-sm font-semibold text-white">{alert.zone}</div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                          <div className="text-xs uppercase tracking-[0.18em] text-slate-500">Timestamp</div>
                          <div className="mt-2 text-sm font-semibold text-white">{formatTimestamp(alert.timestamp)}</div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                          <div className="text-xs uppercase tracking-[0.18em] text-slate-500">Objects / Motion</div>
                          <div className="mt-2 text-sm font-semibold text-white">{summarizeObjects(alert)} / {getMotionScore(alert)}</div>
                        </div>
                      </div>

                      {alert.assigned_staff && (
                        <div className="mt-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3">
                          <div className="text-xs uppercase tracking-[0.18em] text-emerald-100/70">Assigned responder</div>
                          <div className="mt-2 text-sm font-semibold text-white">
                            {alert.assigned_staff.name} · {alert.assigned_staff.phone}
                          </div>
                        </div>
                      )}

                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          onClick={() => handleAction(onAcceptAlert, alert.id)}
                          disabled={!canAcknowledge || isPending}
                          className="rounded-2xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-emerald-400/20 disabled:text-emerald-100/60"
                        >
                          {isAccepted ? 'Responding' : 'Accept'}
                        </button>
                        <button
                          onClick={() => handleAction(onIgnoreAlert, alert.id)}
                          disabled={!canAcknowledge || isPending}
                          className="rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-amber-400/20 disabled:text-amber-100/60"
                        >
                          Ignore
                        </button>
                        <button
                          onClick={() => handleAction(onResolveAlert, alert.id)}
                          disabled={!canResolve || isPending}
                          className="rounded-2xl bg-slate-200 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-white disabled:cursor-not-allowed disabled:bg-slate-500/20 disabled:text-slate-300/60"
                        >
                          Resolve
                        </button>
                      </div>
                    </motion.div>
                  );
                })}

                {!visibleAlerts.length && (
                  <div className="rounded-[28px] border border-dashed border-white/10 bg-white/[0.02] p-10 text-center text-slate-400">
                    No active alerts in this view. Resolved incidents auto-hide to keep the queue focused.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[28px] border border-white/8 bg-slate-950/70 p-5">
              <h2 className="text-lg font-semibold text-white">Assigned Zone View</h2>
              <p className="text-sm text-slate-400">Current operator coverage and zone workload.</p>
              <div className="mt-5 rounded-[24px] border border-amber-400/20 bg-amber-400/8 p-5">
                <div className="text-xs uppercase tracking-[0.22em] text-amber-100/80">Active Operator</div>
                <div className="mt-3 text-2xl font-semibold text-white">{currentStaff?.name || 'No operator selected'}</div>
                <div className="mt-2 text-sm text-slate-300">{currentStaff?.zone || 'No zone assigned'}</div>
              </div>
              <div className="mt-4 rounded-[24px] border border-white/8 bg-white/[0.03] p-5">
                <div className="text-xs uppercase tracking-[0.22em] text-slate-500">Zone alert count</div>
                <div className="mt-3 text-4xl font-semibold text-white">
                  {currentStaff ? stats.alerts_per_zone?.[currentStaff.zone] || 0 : 0}
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/8 bg-slate-950/70 p-5">
              <h2 className="text-lg font-semibold text-white">Live Feed Preview</h2>
              <p className="text-sm text-slate-400">Compact camera telemetry for response teams.</p>
              <div className="scanner-grid mt-5 overflow-hidden rounded-[24px] border border-cyan-400/15 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.14),transparent_54%),linear-gradient(180deg,rgba(2,6,23,0.4),rgba(2,6,23,0.95))] p-5">
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.22em] text-cyan-100/80">
                  <span>{frameData?.camera_name || stats.system_status.camera_status || 'Camera status unknown'}</span>
                  <span>{frameData?.frame_id ? `Frame ${frameData.frame_id}` : 'Waiting for frames'}</span>
                </div>
                <div className="mt-5 overflow-hidden rounded-[24px] border border-white/8 bg-black/40">
                  {frameData?.preview_image ? (
                    <img
                      src={frameData.preview_image}
                      alt="Live surveillance preview"
                      className="h-[240px] w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-[240px] items-center justify-center text-sm text-slate-500">
                      Waiting for live laptop camera feed
                    </div>
                  )}
                </div>
                <div className="mt-6 grid gap-3">
                  <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                    <div className="text-xs uppercase tracking-[0.18em] text-slate-500">Threat Level</div>
                    <div className="mt-2 text-lg font-semibold text-white">{frameData?.threat_level || 'SAFE'}</div>
                  </div>
                  <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                    <div className="text-xs uppercase tracking-[0.18em] text-slate-500">Threat Summary</div>
                    <div className="mt-2 text-sm font-semibold text-cyan-100">
                      {frameData?.threat || 'No escalation detected'}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3">
                    <div className="text-xs uppercase tracking-[0.18em] text-slate-500">Objects / Motion</div>
                    <div className="mt-2 text-sm font-semibold text-white">
                      {frameData?.detection_count ?? 0} /{' '}
                      {typeof frameData?.raw_data?.motion_score === 'number'
                        ? frameData.raw_data.motion_score.toFixed(2)
                        : '0.00'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/8 bg-slate-950/70 p-5">
              <h2 className="text-lg font-semibold text-white">Response Summary</h2>
              <p className="text-sm text-slate-400">Live counters update as the queue changes.</p>
              <div className="mt-5 space-y-3">
                {[
                  ['New', stats.alerts_by_status?.NEW || 0],
                  ['Accepted', stats.alerts_by_status?.ACCEPTED || 0],
                  ['Ignored', stats.alerts_by_status?.IGNORED || 0],
                  ['Resolved', stats.alerts_by_status?.RESOLVED || 0],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
                    <span className="text-sm text-slate-300">{label}</span>
                    <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </motion.div>
  );
}

export default StaffDashboard;
