import React, { useState, useEffect } from 'react';

const ThreatIndicator = ({ threatLevel }) => {
    const getThreatColor = (level) => {
        switch (level) {
            case 'SAFE':
                return 'bg-threat-safe';
            case 'LOW':
                return 'bg-threat-low';
            case 'MEDIUM':
                return 'bg-threat-medium';
            case 'HIGH':
                return 'bg-threat-high';
            default:
                return 'bg-gray-500';
        }
    };

    const getThreatIcon = (level) => {
        switch (level) {
            case 'SAFE':
                return '✓';
            case 'LOW':
                return '⚠';
            case 'MEDIUM':
                return '⚠⚠';
            case 'HIGH':
                return '🚨';
            default:
                return '?';
        }
    };

    const isHighThreat = threatLevel === 'HIGH' || threatLevel === 'MEDIUM';

    return (
        <div className={`${isHighThreat ? 'animate-glow' : ''}`}>
            <div
                className={`${getThreatColor(
                    threatLevel
                )} rounded-lg p-8 text-center transition-all duration-300`}
            >
                <div className="text-4xl font-bold text-white mb-2">
                    {getThreatIcon(threatLevel)}
                </div>
                <div className="text-white font-semibold text-lg uppercase tracking-wider">
                    {threatLevel} THREAT
                </div>
            </div>
        </div>
    );
};

export default ThreatIndicator;
