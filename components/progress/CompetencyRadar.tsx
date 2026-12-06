'use client';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import type { CompetencyMastery } from '@/types/analytics';

export default function CompetencyRadar({ data }: { data: CompetencyMastery[] }) {
  const chart = data.map(c => ({ subject: c.short_name, value: c.mastery_pct, full: c.name }));
  return (
    <>
      <ResponsiveContainer width="100%" height={260}>
        <RadarChart data={chart} outerRadius="72%">
          <PolarGrid stroke="#d1d5db" />
          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#9ca3af' }} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <Radar dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.35} />
          <Tooltip formatter={(v: number) => [`${v}%`, 'Mastery']}
            contentStyle={{ borderRadius: 10, fontSize: 12 }} />
        </RadarChart>
      </ResponsiveContainer>
      <ul className="mt-2 space-y-1.5">
        {data.slice().sort((a, b) => a.mastery_pct - b.mastery_pct).slice(0, 3).map(c => (
          <li key={c.code} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
              <span className="w-2 h-2 rounded-full" style={{ background: c.color }} />
              {c.short_name}
            </span>
            <span className="font-medium text-gray-900 dark:text-white tabular-nums">{c.mastery_pct}%</span>
          </li>
        ))}
      </ul>
    </>
  );
}