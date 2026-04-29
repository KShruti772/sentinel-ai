import React from 'react';

const ZoneMap = ({ activeZones = [] }) => {
    // Fake 3x3 grid zones
    const zones = [
        { id: 'A1', name: 'Entrance', active: activeZones.includes('Entrance') },
        { id: 'A2', name: 'Parking', active: activeZones.includes('Parking') },
        { id: 'A3', name: 'Lobby', active: activeZones.includes('Lobby') },
        { id: 'B1', name: 'Hallway', active: activeZones.includes('Hallway') },
        { id: 'B2', name: 'Office', active: activeZones.includes('Office') },
        { id: 'B3', name: 'Storage', active: activeZones.includes('Storage') },
        { id: 'C1', name: 'Backyard', active: activeZones.includes('Backyard') },
        { id: 'C2', name: 'Garage', active: activeZones.includes('Garage') },
        { id: 'C3', name: 'Exit', active: activeZones.includes('Exit') },
    ];

    return (
        <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 shadow-2xl shadow-slate-950/20">
            <h3 className="text-lg font-semibold text-white mb-4">Zone Map</h3>
            <div className="grid grid-cols-3 gap-3">
                {zones.map((zone) => (
                    <div
                        key={zone.id}
                        className={`aspect-square rounded-2xl border-2 p-3 text-center transition-colors ${zone.active
                                ? 'border-rose-500 bg-rose-500/10 text-rose-300'
                                : 'border-slate-700 bg-slate-800 text-slate-400'
                            }`}
                    >
                        <div className="text-xs font-semibold">{zone.id}</div>
                        <div className="text-xs mt-1">{zone.name}</div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ZoneMap;
