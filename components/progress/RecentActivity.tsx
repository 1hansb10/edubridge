import { Icon } from '@/components/AppShell';
import type { RecentItem } from '@/types/analytics';

export default function RecentActivity({ data }: { data: RecentItem[] }) {
  if (!data.length) return <p className="text-sm text-gray-500">Nothing yet.</p>;
  return (
    <ul className="space-y-3">
      {data.map((r, i) => {
        const iconName = r.type === 'lesson' ? 'book' : 'pencil';
        return (
          <li key={i} className="flex gap-3">
            <div className={`w-8 h-8 rounded-lg grid place-items-center shrink-0 ${
              r.type === 'lesson'
                ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                : 'bg-violet-50 text-violet-600 dark:bg-violet-900/20 dark:text-violet-400'}`}>
              <Icon name={iconName} className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-gray-900 dark:text-white truncate">{r.title}</p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                {r.subject}
                {r.score != null && ` · scored ${r.score}%`}
                {' · '}
                {new Date(r.at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}