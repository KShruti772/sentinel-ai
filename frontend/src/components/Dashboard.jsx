import React, { useMemo, useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import LiveFeed from './LiveFeed';
import StatsCard from './StatsCard';
import AlertCard from './AlertCard';
import ZoneMap from './ZoneMap';

const Dashboard = ({
    alerts,
    stats,
    frameData,
    connectionStatus,
    totalAlerts,
    highThreats,
    activeZones,
}) => {
    const [zones, setZones] = useState(['Main Entrance', 'Server Room', 'Loading Dock']);
    const [newZone, setNewZone] = useState('');
    const [staffAssignments, setStaffAssignments] = useState([
        { name: 'Maya Singh', zone: 'Main Entrance' },
        { name: 'Ravi Kumar', zone: 'Server Room' },
    ]);
    const [zoneFilter, setZoneFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const zoneCounts = useMemo(() => {
        return alerts.reduce((acc, alert) => {
            if (alert.zone) {
                acc[alert.zone] = (acc[alert.zone] || 0) + 1;
            }
            return acc;
        }, {});
    }, [alerts]);

    const filteredAlerts = useMemo(() => {
        return alerts.filter((alert) => {
            if (zoneFilter && alert.zone !== zoneFilter) return false;
            if (statusFilter && alert.status !== statusFilter) return false;
            return true;
        });
    }, [alerts, zoneFilter, statusFilter]);

    const addZone = () => {
        if (!newZone.trim()) return;
        if (!zones.includes(newZone.trim())) {
            setZones((prev) => [...prev, newZone.trim()]);
        }
        setNewZone('');
    };

    const assignStaff = (staffName, zoneName) => {
        if (!staffName || !zoneName) return;
        setStaffAssignments((prev) => [...prev, { name: staffName, zone: zoneName }]);
    };

    return (
        <div className="flex min-h-screen bg-slate-950">
            <Sidebar stats={stats} />

            <div className="flex-1 flex flex-col">
                <Header connectionStatus={connectionStatus} />

                <div className="flex-1 overflow-auto p-6">
                    <div className="mb-6 rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-2xl shadow-slate-950/20">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <p className="text-sm uppercase tracking-[0.3em] text-sky-400/80">SentinelAI Admin</p>
                                <h1 className="mt-3 text-4xl font-semibold text-white">Command & Analytics</h1>
                                <p className="mt-2 text-gray-400 max-w-2xl">
                                    Manage zones, assign staff, review live alerts, and keep the surveillance pipeline running smoothly.
                                </p>
                            </div>

                            <div className="rounded-3xl bg-slate-950 border border-slate-800 px-6 py-4 text-white shadow-lg shadow-slate-950/20">
                                <div className="text-sm text-gray-400">System Status</div>
                                <div className="mt-3 flex items-center gap-3">
                                    <span className={`h-3 w-3 rounded-full ${connectionStatus ? 'bg-emerald-400' : 'bg-rose-500'}`}></span>
                                    <span className="font-semibold text-white">
                                        {connectionStatus ? 'System Active' : 'Offline'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
                        <div className="space-y-6">
                            <div className="grid gap-6 md:grid-cols-3">
                                <StatsCard
                                    label="Total Alerts"
                                    value={totalAlerts}
                                    description="Live alert volume"
                                    accent="cyan"
                                />
                                <StatsCard
                                    label="High Threats"
                                    value={highThreats}
                                    description="Critical incidents"
                                    accent="rose"
                                />
                                <StatsCard
                                    label="Active Zones"
                                    value={activeZones}
                                    description="Zones under watch"
                                    accent="amber"
                                />
                            </div>

                            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-2xl shadow-slate-950/20">
                                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                    <div>
                                        <h2 className="text-xl font-semibold text-white">Live Feed Preview</h2>
                                        <p className="text-sm text-slate-400">Real-time camera analysis and AI threat scoring.</p>
                                    </div>
                                </div>
                                <div className="mt-6 rounded-3xl border border-slate-800 bg-slate-950 p-4">
                                    <LiveFeed frameData={frameData} />
                                </div>
                            </div>

                            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-2xl shadow-slate-950/20">
                                <h2 className="text-xl font-semibold text-white">Zone Heatmap</h2>
                                <p className="text-sm text-slate-400">Threat density per zone.</p>
                                <div className="mt-5 space-y-3">
                                    {Object.entries(zoneCounts).length ? (
                                        Object.entries(zoneCounts).map(([zone, count]) => (
                                            <div key={zone} className="grid grid-cols-[1fr_auto] gap-4 rounded-3xl border border-slate-800 bg-slate-950 p-4">
                                                <div>
                                                    <div className="text-sm font-semibold text-white">{zone}</div>
                                                    <p className="text-xs text-slate-500">{count} alerts</p>
                                                </div>
                                                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.2em] text-sky-300">
                                                    {count}
                                                </span>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 text-center text-slate-400">
                                            No active zone alerts yet.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-2xl shadow-slate-950/20">
                                <div className="mb-4 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-lg font-semibold text-white">Zone Management</h2>
                                        <p className="text-sm text-slate-400">Add or edit monitored areas.</p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex gap-3">
                                        <input
                                            value={newZone}
                                            onChange={(e) => setNewZone(e.target.value)}
                                            placeholder="Add new zone"
                                            className="flex-1 rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-sky-500"
                                        />
                                        <button
                                            onClick={addZone}
                                            className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-400 transition-colors"
                                        >
                                            Add
                                        </button>
                                    </div>
                                    <div className="grid gap-3">
                                        {zones.map((zone) => (
                                            <div key={zone} className="rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white">
                                                <div className="flex items-center justify-between">
                                                    <div>{zone}</div>
                                                    <span className="rounded-full bg-sky-500/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-sky-200">{zoneCounts[zone] || 0}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-2xl shadow-slate-950/20">
                                <h2 className="text-lg font-semibold text-white">Staff Assignments</h2>
                                <p className="text-sm text-slate-400">Responsible teams by zone.</p>
                                <div className="mt-5 space-y-3">
                                    {staffAssignments.map((member, idx) => (
                                        <div key={`${member.name}-${idx}`} className="rounded-3xl border border-slate-800 bg-slate-950 px-4 py-4">
                                            <div className="flex items-center justify-between gap-4">
                                                <div>
                                                    <div className="text-sm font-semibold text-white">{member.name}</div>
                                                    <p className="text-xs text-slate-500">Assigned to {member.zone}</p>
                                                </div>
                                                <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-emerald-200">ACTIVE</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-2xl shadow-slate-950/20">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <h2 className="text-xl font-semibold text-white">Alert Log</h2>
                                <p className="text-sm text-slate-400">Full history with quick filters for zone and status.</p>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <select
                                    value={zoneFilter}
                                    onChange={(e) => setZoneFilter(e.target.value)}
                                    className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none"
                                >
                                    <option value="">All zones</option>
                                    {Array.from(new Set(alerts.map((alert) => alert.zone).filter(Boolean))).map((zone) => (
                                        <option key={zone} value={zone}>{zone}</option>
                                    ))}
                                </select>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none"
                                >
                                    <option value="">All statuses</option>
                                    <option value="NEW">NEW</option>
                                    <option value="ACCEPTED">ACCEPTED</option>
                                    <option value="IGNORED">IGNORED</option>
                                    <option value="RESOLVED">RESOLVED</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-6 overflow-x-auto">
                            <table className="min-w-full text-left text-sm text-slate-300">
                                <thead>
                                    <tr className="border-b border-slate-800 text-xs uppercase tracking-[0.24em] text-slate-500">
                                        <th className="px-4 py-3">Alert ID</th>
                                        <th className="px-4 py-3">Threat</th>
                                        <th className="px-4 py-3">Zone</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Time</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800">
                                    {filteredAlerts.slice(0, 12).map((alert) => (
                                        <tr key={alert.id} className="hover:bg-slate-950/80">
                                            <td className="px-4 py-4 font-mono text-xs text-slate-400">{alert.id.slice(0, 10)}</td>
                                            <td className="px-4 py-4 text-white">{alert.description}</td>
                                            <td className="px-4 py-4 text-slate-300">{alert.zone || 'Unknown'}</td>
                                            <td className="px-4 py-4 text-slate-300">{alert.status || 'NEW'}</td>
                                            <td className="px-4 py-4 text-slate-300">{new Date(alert.timestamp).toLocaleTimeString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
