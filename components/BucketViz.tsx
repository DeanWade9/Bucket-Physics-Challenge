import React from 'react';
import { BucketConfig, BucketState } from '../types';

interface BucketVizProps {
  config: BucketConfig;
  state: BucketState;
  maxHeight: number; // For scaling SVG, expected in dm
  lang: 'en' | 'zh';
  customLabel: string;
}

const BucketViz: React.FC<BucketVizProps> = ({ config, state, maxHeight, lang, customLabel }) => {
  // SVG ViewBox Setup
  const viewBoxHeight = 300;
  const viewBoxWidth = 200;
  const centerX = viewBoxWidth / 2;
  
  // Scale Factors
  // maxHeight is e.g. 2.5 (dm). We want that to take up about 200px.
  // 200 / 2.5 = 80.
  const scaleY = 200 / maxHeight; 
  const scaleX = 70; // 1 dm = 70px width. r=0.85 -> ~60px. Fits in 200px width.
  
  const bottomY = 250; // Y-coordinate of the bottom of the bucket on canvas
  const topY = bottomY - (config.maxHeight * scaleY);
  
  // Calculate corner points for the container
  const rTopPx = config.rTop * scaleX;
  const rBotPx = config.rBottom * scaleX;
  
  const topLeft = `${centerX - rTopPx},${topY}`;
  const topRight = `${centerX + rTopPx},${topY}`;
  const bottomRight = `${centerX + rBotPx},${bottomY}`;
  const bottomLeft = `${centerX - rBotPx},${bottomY}`;

  // Calculate water level polygon
  const waterHeightPx = state.height * scaleY;
  const currentSurfaceY = bottomY - waterHeightPx;
  
  // Radius at current water level
  const rCurrentPx = state.radiusAtSurface * scaleX;
  
  const waterTopLeft = `${centerX - rCurrentPx},${currentSurfaceY}`;
  const waterTopRight = `${centerX + rCurrentPx},${currentSurfaceY}`;
  
  // Tap/Stream Visualization
  const tapWidth = 10;
  // Flow rate 1L/s is huge in this scale. 0.2 L/s is typical max.
  // Scale stream width for visual effect.
  const streamWidth = Math.min(14, Math.max(0, state.flowRate * 40)); 
  const streamHeight = 60; // Length of water stream falling out

  const t = lang === 'zh' ? {
    pressure: "压强",
    flow: "流速",
    status: "状态",
    empty: "已空",
    draining: "排水中",
    vol: "体积"
  } : {
    pressure: "Pressure",
    flow: "Flow",
    status: "Status",
    empty: "EMPTY",
    draining: "DRAINING",
    vol: "Vol"
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div className="relative">
        <svg 
          width={viewBoxWidth} 
          height={viewBoxHeight} 
          viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
          className="overflow-visible"
        >
          {/* Gradients */}
          <defs>
            <linearGradient id={`waterGrad-${config.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.6" />
            </linearGradient>
            
            <linearGradient id="metalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="20%" stopColor="#e2e8f0" />
              <stop offset="50%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
          </defs>

          {/* Falling Stream (Below Bucket) */}
          {state.flowRate > 0.005 && (
             <rect
              x={centerX - streamWidth / 2}
              y={bottomY + 15} // Start slightly below tap
              width={streamWidth}
              height={streamHeight}
              fill="#60a5fa"
              opacity={0.8}
              className="transition-all duration-75"
            />
          )}

          {/* Tap/Pipe */}
          <path
            d={`M ${centerX - 5} ${bottomY} L ${centerX - 5} ${bottomY + 15} L ${centerX + 5} ${bottomY + 15} L ${centerX + 5} ${bottomY} Z`}
            fill="#64748b"
          />

          {/* Water Body */}
          <path
            d={`M ${bottomLeft} L ${bottomRight} L ${waterTopRight} L ${waterTopLeft} Z`}
            fill={`url(#waterGrad-${config.id})`}
            className="transition-all duration-75 ease-linear"
          />

          {/* Water Surface Line */}
          <line 
            x1={centerX - rCurrentPx} y1={currentSurfaceY}
            x2={centerX + rCurrentPx} y2={currentSurfaceY}
            stroke="#2563eb"
            strokeWidth="2"
            opacity={state.height > 0 ? 0.5 : 0}
          />

          {/* Container Walls (Outlines) */}
          <path
            d={`M ${topLeft} L ${bottomLeft} L ${bottomRight} L ${topRight}`}
            fill="none"
            stroke="#475569"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          
          {/* Labels / Annotations */}
          <text x={centerX + rTopPx + 10} y={bottomY - (config.maxHeight * scaleY / 2)} className="text-xs fill-slate-500 font-mono">
             {t.vol}: {state.volume.toFixed(2)}L
          </text>
           <text x={centerX - rTopPx - 60} y={currentSurfaceY} className="text-xs fill-blue-600 font-bold font-mono transition-all duration-75">
             h: {state.height.toFixed(2)}dm
          </text>
        </svg>
      </div>
      
      {/* Stats Card */}
      <div className={`mt-2 p-3 rounded-lg border w-full max-w-[220px] shadow-sm ${state.volume <= 0.01 ? 'bg-slate-100 opacity-70' : 'bg-white'}`}>
        <h3 className="font-bold text-slate-800 text-center mb-2 text-lg border-b pb-1">{customLabel}</h3>
        <div className="grid grid-cols-2 gap-y-1 text-sm">
          <span className="text-slate-500">{t.pressure}:</span>
          <span className="text-right font-mono font-medium text-indigo-600">
             {(state.height * 0.98).toFixed(2)} kPa
          </span>
          <span className="text-slate-500">{t.flow}:</span>
          <span className="text-right font-mono font-medium text-blue-600">
             {state.flowRate.toFixed(2)} L/s
          </span>
          <span className="text-slate-500">{t.status}:</span>
          <span className={`text-right font-bold ${state.volume <= 0.01 ? 'text-red-500' : 'text-green-600'}`}>
            {state.volume <= 0.01 ? t.empty : t.draining}
          </span>
        </div>
      </div>
    </div>
  );
};

export default BucketViz;