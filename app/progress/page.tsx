import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import { CBE_LEVELS, levelOf } from '@/lib/cbe';
import { BookOpen, ClipboardCheck, Flame, Clock, TrendingUp } from 'lucide-react';
import StatCard from '@/components/progress/StatCard';
import LevelBadge from '@/components/progress/LevelBadge';
import EmptyProgress from '@/components/progress/EmptyProgress';

export const metadata = { title: 'My Progress | EduBridge' };
export const dynamic = 'force-dynamic';

export default async function ProgressPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Fetch real data from the database
  const { count: completedLessons } = await supabase
    .from('user_lesson_progress')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('completed', true);

  const { count: quizAttempts } = await supabase
    .from('quiz_attempts')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  const hasProgress = (completedLessons || 0) > 0 || (quizAttempts || 0) > 0;

  // Calculate simple mastery (we will make this smarter later)
  const overallMastery = 0;
  const level = levelOf(overallMastery);

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
            My Progress
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Competency-based tracking across your learning areas
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2.5">
          <div className="text-right">
            <p className="text-xs text-gray-500 dark:text-gray-400">Overall mastery</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white">{overallMastery}%</p>
          </div>
          <LevelBadge level={level} />
        </div>
      </header>

      {/* Show Empty State if no progress, otherwise show Stats */}
      {!hasProgress ? (
        <EmptyProgress />
      ) : (
        <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard icon={BookOpen} label="Lessons done" value={completedLessons || 0} tone="blue" />
          <StatCard icon={ClipboardCheck} label="Quizzes taken" value={quizAttempts || 0} tone="violet" />
          <StatCard icon={TrendingUp} label="Average score" value="0%" tone="emerald" />
          <StatCard icon={Clock} label="Study time" value="0m" tone="amber" />
          <StatCard icon={Flame} label="Day streak" value={0} sub="Best: 0" tone="rose" />
        </section>
      )}
    </div>
  );
}