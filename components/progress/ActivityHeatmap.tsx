import type { ActivityDay } from '@/types/analytics';

const DAY_MS = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);

export default function ActivityHeatmap({ data }: { data: ActivityDay[] }) {
  const map = new Map(data.map(d => [d.day, d]));
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Align start to Monday, 12 weeks back
  const start = new Date(today.getTime() - 83 * DAY_MS);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));

  const weeks: Date[][] = [];
  for (let c = new Date(start); c <= today; c.setDate(c.getDate() + 7)) {
    weeks.push(Array.from({ length: 7 }, (_, i) => new Date(c.getTime() + i * DAY_MS)));
  }

  const shade = (n: number) =>
    n === 0 ? 'bg-gray-100 dark:bg-gray-700/50'
    : n <= 1 ? 'bg-emerald-200 dark:bg-emerald-900'
    : n <= 3 ? 'bg-emerald-400 dark:bg-emerald-700'
    : n <= 5 ? 'bg-emerald-500 dark:bg-emerald-500'
    : 'bg-emerald-600 dark:bg-emerald-400';

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1 min-w-max">
        <div className="flex flex-col gap-1 pr-1 text-[10px] text-gray-400">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <span key={i} className="h-3.5 leading-3.5">{i % 2 === 0 ? d : ''}</span>
          ))}
        </div>
        {weeks.map((w, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {w.map(day => {
              const key = iso(day);
              const a = map.get(key);
              const future = day > today;
              return (
                <div key={key}
                  title={a ? `${key}: ${a.events} activities · ${a.minutes} min` : `${key}: no activity`}
                  className={`w-3.5 h-3.5 rounded-sm ${future ? 'bg-transparent' : shade(a?.events ?? 0)} 
                    ring-1 ring-inset ring-black/5 dark:ring-white/5`} />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1.5 mt-3 text-[11px] text-gray-400">
        <span>Less</span>
        {[0, 1, 3, 5, 7].map(n => <span key={n} className={`w-3 h-3 rounded-sm ${shade(n)}`} />)}
        <span>More</span>
      </div>
    </div>
  );
}