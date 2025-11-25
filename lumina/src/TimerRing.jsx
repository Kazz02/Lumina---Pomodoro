import React from 'react';

const TimerRing = ({ radius = 120, stroke = 8, progress = 100, timeString }) => {
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg
        height={radius * 2}
        width={radius * 2}
        className="rotate-[-90deg] overflow-visible"
      >
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff00ff" /> {/* Magenta */}
            <stop offset="100%" stopColor="#00ffff" /> {/* Cyan */}
          </linearGradient>
        </defs>
        
        {/* Background Ring */}
        <circle
          stroke="rgba(255,255,255,0.1)"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        
        {/* Active Gradient Ring */}
        <circle
          stroke="url(#gradient)"
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.5s linear' }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          className="drop-shadow-[0_0_15px_rgba(255,0,255,0.6)]"
        />
      </svg>
      
      {/* Time Display */}
      <div className="absolute text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-cyan-400 tracking-widest drop-shadow-[0_0_10px_rgba(255,255,255,0.3)] font-mono">
        {timeString}
      </div>
    </div>
  );
};

export default TimerRing;