import type { LucideIcon } from 'lucide-react';

const TONES = {
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-900/20 dark:text-violet-400',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400',
} as const;

export default function StatCard({
  icon: Icon, label, value, sub, tone = 'blue',
}: { icon: LucideIcon; label: string; value: string | number; sub?: string; tone?: keyof typeof TONES }) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
      <div className={`w-9 h-9 rounded-lg grid place-items-center ${TONES[tone]}`}>
        <Icon className="w-4.5 h-4.5" size={18} />
      </div>
      <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-white tabular-nums">{value}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}