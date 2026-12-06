import Link from 'next/link';
import { Icon } from '@/components/AppShell';

export default function EmptyProgress() {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-white py-16 px-6 text-center">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-violet-50 grid place-items-center">
        <Icon name="barChart" className="w-7 h-7 text-violet-600" />
      </div>
      <h3 className="mt-4 font-semibold text-gray-900">Your progress starts here</h3>
      <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
        Complete a lesson or attempt a quiz and EduBridge will start tracking your competency mastery.
      </p>
      <Link href="/subjects"
        className="inline-block mt-5 px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium">
        Browse my subjects
      </Link>
    </div>
  );
}