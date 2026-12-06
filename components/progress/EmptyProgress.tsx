import Link from 'next/link';
import { Icon } from '@/components/AppShell';

export default function EmptyProgress() {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 py-16 px-6 text-center">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 dark:bg-blue-900/20 grid place-items-center">
        <Icon name="barChart" className="w-7 h-7 text-blue-600 dark:text-blue-400" />
      </div>
      <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">Your progress starts here</h3>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
        Complete a lesson or attempt a quiz and EduBridge will start tracking your competency mastery.
      </p>
      <Link href="/subjects"
        className="inline-block mt-5 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
        Browse my subjects
      </Link>
    </div>
  );
}