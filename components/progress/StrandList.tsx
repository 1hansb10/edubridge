import { CBE_LEVELS } from '@/lib/cbe';
import LevelBadge from './LevelBadge';
import type { StrandProgress } from '@/types/analytics';

export default function StrandList({ data }: { data: StrandProgress[] }) {
  if (!data.length)
    return <p className="text-sm text-gray-500 py-6 text-center">No strands mapped to your subjects yet.</p>;

  return (
    <ul className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
      {data.map(s => (
        <li key={s.strand_id}>
          <div className="flex items-center justify-between gap-3 mb-1.5">
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{s.strand}</p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                {s.subject} · {s.completed}/{s.total} lessons
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-semibold tabular-nums text-gray-700 dark:text-gray-300">{s.pct}%</span>
              <LevelBadge level={s.level} />
            </div>
          </div>
          <div className="h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
            <div className={`h-full rounded-full transition-all ${CBE_LEVELS[s.level].bar}`}
              style={{ width: `${s.pct}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}