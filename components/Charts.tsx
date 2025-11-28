import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { SimulationFrame } from '../types';

interface ChartsProps {
  data: SimulationFrame[];
  currentTime: number;
}

const Charts: React.FC<ChartsProps> = ({ data, currentTime }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
      {/* Volume Chart */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col">
        <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Volume Over Time</h4>
        <div className="flex-1 min-h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis 
                dataKey="time" 
                label={{ value: 'Time (s)', position: 'insideBottomRight', offset: -5 }} 
                stroke="#94a3b8"
                fontSize={12}
                interval="preserveStartEnd"
              />
              <YAxis 
                label={{ value: 'Volume (L)', angle: -90, position: 'insideLeft' }} 
                stroke="#94a3b8"
                fontSize={12}
                domain={[0, 'auto']}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                labelStyle={{ color: '#64748b' }}
                itemStyle={{ fontSize: '12px' }}
                formatter={(value: number) => [value.toFixed(2), 'L']}
              />
              <Legend verticalAlign="top" height={36}/>
              <Line 
                type="monotone" 
                dataKey="bucketA.volume" 
                name="Bucket A (Wide Top)" 
                stroke="#ef4444" 
                strokeWidth={2} 
                dot={false} 
              />
              <Line 
                type="monotone" 
                dataKey="bucketB.volume" 
                name="Bucket B (Narrow Top)" 
                stroke="#f59e0b" 
                strokeWidth={2} 
                dot={false} 
              />
              <ReferenceLine x={currentTime} stroke="#3b82f6" strokeDasharray="3 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Flow Rate Chart */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col">
        <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Flow Rate vs. Time</h4>
        <div className="flex-1 min-h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis 
                dataKey="time" 
                label={{ value: 'Time (s)', position: 'insideBottomRight', offset: -5 }} 
                stroke="#94a3b8"
                fontSize={12}
                interval="preserveStartEnd"
              />
              <YAxis 
                label={{ value: 'Flow Rate (L/s)', angle: -90, position: 'insideLeft' }} 
                stroke="#94a3b8"
                fontSize={12}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                labelStyle={{ color: '#64748b' }}
                itemStyle={{ fontSize: '12px' }}
                formatter={(value: number) => [value.toFixed(3), 'L/s']}
              />
              <Legend verticalAlign="top" height={36}/>
              <Line 
                type="monotone" 
                dataKey="bucketA.flowRate" 
                name="Bucket A Flow" 
                stroke="#ef4444" 
                strokeWidth={2} 
                dot={false} 
              />
              <Line 
                type="monotone" 
                dataKey="bucketB.flowRate" 
                name="Bucket B Flow" 
                stroke="#f59e0b" 
                strokeWidth={2} 
                dot={false} 
              />
              <ReferenceLine x={currentTime} stroke="#3b82f6" strokeDasharray="3 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Charts;