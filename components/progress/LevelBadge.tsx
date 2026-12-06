import { CBE_LEVELS, type CbeLevel } from '@/lib/cbe';

export default function LevelBadge({ level, full = false }: { level: CbeLevel; full?: boolean }) {
  const l = CBE_LEVELS[level];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${l.badge}`}>
      {full ? l.label : level}
    </span>
  );
}