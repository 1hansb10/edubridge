'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import Loader from '@/components/Loader';
import { levelOf } from '@/lib/cbe';
import StatCard from '@/components/progress/StatCard';
import LevelBadge from '@/components/progress/LevelBadge';
import EmptyProgress from '@/components/progress/EmptyProgress';

export default function ProgressPage() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [hasProgress, setHasProgress] = useState(false);
  const [completedLessons, setCompletedLessons] = useState(0);
  const [quizAttempts, setQuizAttempts] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      // 1. Check if logged in (just like Dashboard)
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }
      
      // 2. Get profile for the sidebar
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (!profileData) { router.push('/'); return; }
      setProfile(profileData);

      // 3. Get real counts from database
      const { count: cLessons } = await supabase
        .from('user_lesson_progress')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('completed', true);

      const { count: qAttempts } = await supabase
        .from('quiz_attempts')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      setCompletedLessons(cLessons || 0);
      setQuizAttempts(qAttempts || 0);
      setHasProgress((cLessons || 0) > 0 || (qAttempts || 0) > 0);
      setLoading(false);
    };
    loadData();
  }, [router]);

  if (loading || !profile) return <Loader />;

  const overallMastery = 0;
  const level = levelOf(overallMastery);

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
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

        {!hasProgress ? (
          <EmptyProgress />
        ) : (
          <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard icon="book" label="Lessons done" value={completedLessons} tone="blue" />
            <StatCard icon="pencil" label="Quizzes taken" value={quizAttempts} tone="violet" />
            <StatCard icon="trophy" label="Average score" value="0%" tone="emerald" />
            <StatCard icon="target" label="Study time" value="0m" tone="amber" />
            <StatCard icon="flame" label="Day streak" value={0} sub="Best: 0" tone="rose" />
          </section>
        )}
      </div>
    </AppShell>
  );
}