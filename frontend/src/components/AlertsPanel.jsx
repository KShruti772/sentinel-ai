import React, { useState, useEffect } from 'react';
import { alertsAPI } from '../services/api';

const AlertsPanel = ({ alerts, onAlertClick }) => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchStats();
        const interval = setInterval(fetchStats, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchStats = async () => {
        try {
            const response = await alertsAPI.getStats();
            setStats(response.data);
        } catch (e) {
            console.error('Error fetching stats:', e);
        }
    };

    const getThreatColor = (level) => {
        switch (level) {
            case 'SAFE':
                return 'border-l-threat-safe';
            case 'LOW':
                return 'border-l-threat-low';
            case 'HIGH':
                return 'border-l-threat-high';
            default:
                return 'border-l-gray-500';
        }
    };

    const getThreatBgColor = (level) => {
        switch (level) {
            case 'SAFE':
                return 'bg-threat-safe/10';
            case 'LOW':
                return 'bg-threat-low/10';
            case 'HIGH':
                return 'bg-threat-high/10';
            default:
                return 'bg-gray-500/10';
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString();
    };

    return (
        <div className="bg-dark-card rounded-lg border border-dark-border p-6">
            <h2 className="text-xl font-bold text-white mb-4">📊 Alert Statistics</h2>

            {stats && (
                <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-dark-bg rounded p-3 text-center">
                        <div className="text-threat-safe font-bold text-lg">{stats.by_level.SAFE}</div>
                        <div className="text-gray-400 text-sm">Safe</div>
                    </div>
                    <div className="bg-dark-bg rounded p-3 text-center">
                        <div className="text-threat-low font-bold text-lg">{stats.by_level.LOW}</div>
                        <div className="text-gray-400 text-sm">Low</div>
                    </div>
                    <div className="bg-dark-bg rounded p-3 text-center">
                        <div className="text-threat-high font-bold text-lg">{stats.by_level.HIGH}</div>
                        <div className="text-gray-400 text-sm">High</div>
                    </div>
                </div>
            )}

            <h3 className="text-lg font-semibold text-white mb-3">🔔 Recent Alerts</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
                {alerts && alerts.length > 0 ? (
                    alerts.slice(0, 10).map((alert) => (
                        <div
                            key={alert.id}
                            onClick={() => onAlertClick && onAlertClick(alert)}
                            className={`${getThreatBgColor(
                                alert.threat_level
                            )} border-l-4 ${getThreatColor(
                                alert.threat_level
                            )} p-3 rounded cursor-pointer hover:opacity-80 transition-opacity`}
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="font-semibold text-white text-sm">
                                        {alert.threat_level} - {alert.zone}
                                    </div>
                                    <div className="text-gray-300 text-xs mt-1">
                                        {alert.description}
                                    </div>
                                </div>
                                <div className="text-gray-400 text-xs">
                                    {formatTime(alert.timestamp)}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-gray-400 text-center py-8">
                        No alerts yet. System monitoring...
                    </div>
                )}
            </div>
        </div>
    );
};

export default AlertsPanel;
