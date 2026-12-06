'use client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { CBE_LEVELS, type CbeLevel } from '@/lib/cbe';
import type { SubjectMastery } from '@/types/analytics';

export default function SubjectMasteryChart({ data }: { data: SubjectMastery[] }) {
  if (!data.length) return <p className="text-sm text-gray-500 py-8 text-center">No subjects selected.</p>;

  const chart = data.map(s => ({ ...s, name: s.subject.length > 18 ? s.subject.slice(0, 16) + '…' : s.subject }));

  return (
    <ResponsiveContainer width="100%" height={Math.max(220, chart.length * 44)}>
      <BarChart data={chart} layout="vertical" margin={{ left: 8, right: 24 }} barSize={18}>
        <CartesianGrid horizontal={false} stroke="currentColor" className="text-gray-200 dark:text-gray-700" />
        <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} stroke="#9ca3af" />
        <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} stroke="#9ca3af" />
        <Tooltip
          cursor={{ fill: 'rgba(148,163,184,0.1)' }}
          contentStyle={{ borderRadius: 10, border: '1px solid #e5e7eb', fontSize: 12 }}
          formatter={(v: any, _n: any, p: any) => [`${v}% · ${CBE_LEVELS[p.payload.level as CbeLevel].label}`, 'Mastery']}
        />
        <Bar dataKey="mastery_pct" radius={[0, 6, 6, 0]}>
          {chart.map(s => <Cell key={s.subject_id} fill={CBE_LEVELS[s.level].hex} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}