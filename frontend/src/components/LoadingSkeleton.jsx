import React from 'react';

const LoadingSkeleton = ({ className = '' }) => {
    return (
        <div className={`animate-pulse rounded-3xl bg-slate-800 ${className}`}>
            <div className="h-full w-full bg-slate-700 rounded-3xl opacity-50"></div>
        </div>
    );
};

export default LoadingSkeleton;
