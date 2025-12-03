import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { ThrillRhythmPoint } from '../types';

interface Props {
  data: ThrillRhythmPoint[];
}

export const ThrillCurve: React.FC<Props> = ({ data }) => {
  return (
    <div className="h-64 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{
            top: 10,
            right: 30,
            left: 0,
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient id="colorThrill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
          <XAxis 
            dataKey="chapter" 
            tick={{ fill: '#71717a' }} 
            label={{ value: 'Narrative Progression', position: 'insideBottom', offset: -5, fill: '#71717a' }} 
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            hide 
            domain={[0, 100]} 
          />
          <Tooltip 
             contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', color: '#fff' }}
             itemStyle={{ color: '#a78bfa' }}
             labelFormatter={(label) => `Chapter ${label}`}
             formatter={(value: number, name: string, props: any) => [value, props.payload.eventType]}
          />
          <Area 
            type="monotone" 
            dataKey="thrillLevel" 
            stroke="#8b5cf6" 
            strokeWidth={3}
            fill="url(#colorThrill)" 
            animationDuration={2000}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
