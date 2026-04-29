import React, { useState, useEffect } from 'react';

const LiveFeed = ({ frameData }) => {
    const [displayText, setDisplayText] = useState('No stream');
    const [displayColor, setDisplayColor] = useState('text-gray-400');

    useEffect(() => {
        if (frameData) {
            const threatColor = {
                SAFE: 'text-threat-safe',
                LOW: 'text-threat-low',
                MEDIUM: 'text-threat-medium',
                HIGH: 'text-threat-high',
            };

            setDisplayColor(threatColor[frameData.threat_level] || 'text-gray-400');
            setDisplayText(
                `Detections: ${frameData.detection_count} | Threat: ${frameData.threat_level}`
            );
        }
    }, [frameData]);

    return (
        <div className="bg-dark-card rounded-lg border border-dark-border p-6">
            <h2 className="text-xl font-bold text-white mb-4">🎥 Live Video Feed</h2>

            {/* Video placeholder */}
            <div className="bg-black rounded-lg border-2 border-dark-border h-96 flex items-center justify-center mb-4">
                <div className="text-center">
                    <div className="text-6xl mb-4">📹</div>
                    <div className="text-gray-400">Live feed simulation</div>
                    <div className={`mt-4 font-mono text-sm ${displayColor}`}>
                        {displayText}
                    </div>
                </div>
            </div>

            {frameData && (
                <div className="bg-dark-bg rounded p-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="text-gray-400">Detections:</span>
                            <span className="text-white font-semibold ml-2">
                                {frameData.detection_count}
                            </span>
                        </div>
                        <div>
                            <span className="text-gray-400">Threat Level:</span>
                            <span className={`font-semibold ml-2 ${displayColor}`}>
                                {frameData.threat_level}
                            </span>
                        </div>
                        <div>
                            <span className="text-gray-400">Persons:</span>
                            <span className="text-white font-semibold ml-2">
                                {frameData.raw_data?.persons || 0}
                            </span>
                        </div>
                        <div>
                            <span className="text-gray-400">Weapons:</span>
                            <span className="text-white font-semibold ml-2">
                                {frameData.raw_data?.weapons || 0}
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LiveFeed;
