import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts';
import { EvaluationResult } from '../types';

interface Props {
  data: EvaluationResult['dimensions'];
}

export const AnalysisRadar: React.FC<Props> = ({ data }) => {
  const chartData = [
    { subject: '爽点系统', A: data.highPoints.score, fullMark: 100 },
    { subject: '人物设定', A: data.characters.score, fullMark: 100 },
    { subject: '剧情结构', A: data.plot.score, fullMark: 100 },
    { subject: '改编潜力', A: data.adaptation.score, fullMark: 100 },
  ];

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
          <PolarGrid stroke="#3f3f46" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#e4e4e7', fontSize: 12, fontWeight: 500 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            name="得分"
            dataKey="A"
            stroke="#14b8a6" // brand-500
            strokeWidth={3}
            fill="#14b8a6"
            fillOpacity={0.4}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', color: '#fff' }}
            itemStyle={{ color: '#2dd4bf' }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};