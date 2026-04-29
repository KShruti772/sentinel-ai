import React, { useState } from 'react';

const SnapshotModal = ({ alert, onClose }) => {
    if (!alert) return null;

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
            <div className="bg-dark-card rounded-lg border border-dark-border p-6 max-w-2xl w-full mx-4">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-white">Alert Details</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white text-2xl"
                    >
                        ✕
                    </button>
                </div>

                {/* Snapshot Image */}
                {alert.snapshot_path && (
                    <div className="mb-4 bg-black rounded-lg p-4 border border-dark-border">
                        <img
                            src={alert.snapshot_path}
                            alt="Alert snapshot"
                            className="w-full rounded"
                            onError={(e) => {
                                e.target.src =
                                    'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"%3E%3Crect fill="%23111" width="640" height="480"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" fill="%23666" font-size="24"%3ESnapshot not available%3C/text%3E%3C/svg%3E';
                            }}
                        />
                    </div>
                )}

                {/* Alert Info */}
                <div className="space-y-3">
                    <div className="bg-dark-bg rounded p-3">
                        <span className="text-gray-400">Threat Level:</span>
                        <span className="text-white font-bold ml-2">{alert.threat_level}</span>
                    </div>
                    <div className="bg-dark-bg rounded p-3">
                        <span className="text-gray-400">Timestamp:</span>
                        <span className="text-white font-mono ml-2">
                            {new Date(alert.timestamp).toLocaleString()}
                        </span>
                    </div>
                    <div className="bg-dark-bg rounded p-3">
                        <span className="text-gray-400">Description:</span>
                        <span className="text-white ml-2">{alert.description}</span>
                    </div>
                    {alert.detections && (
                        <div className="bg-dark-bg rounded p-3">
                            <span className="text-gray-400">Detections:</span>
                            <span className="text-white font-bold ml-2">
                                {alert.detections.count}
                            </span>
                        </div>
                    )}
                </div>

                <button
                    onClick={onClose}
                    className="w-full mt-6 bg-threat-high hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                    Close
                </button>
            </div>
        </div>
    );
};

export default SnapshotModal;
