'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AppShell from '@/components/AppShell';

export default function PracticePage() {
  const [profile, setProfile] = useState<any>(null);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }
      
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(profileData);

      if (profileData?.grade_level) {
        // Fetch quizzes for this specific grade
        const { data: quizData } = await supabase
          .from('quizzes')
          .select('*')
          .eq('grade_level', profileData.grade_level);
        setQuizzes(quizData || []);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-400">Loading...</div>;
  if (!profile) return null;

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      <div className="mb-8">
        <div className="text-[11px] font-bold tracking-widest text-violet-600 mb-1">PRACTICE ZONE</div>
        <h1 className="text-2xl font-bold text-slate-900">Available Exams & Quizzes</h1>
        <p className="text-slate-500 mt-1">Test your knowledge for {profile.grade_level}.</p>
      </div>

      {quizzes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          <p className="text-lg font-semibold mb-2">No quizzes yet!</p>
          <p className="text-sm">Check back soon or ask your admin to upload some.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.map((quiz) => (
            <Link key={quiz.id} href={`/quiz/${quiz.id}`} className="group block bg-white rounded-2xl border border-slate-200 p-5 hover:border-violet-500 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center text-xl">📝</div>
                <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded-full uppercase tracking-wider">
                  {quiz.subject || 'General'}
                </span>
              </div>
              <h3 className="font-bold text-slate-900 mb-1 group-hover:text-violet-600 transition">{quiz.title}</h3>
              <p className="text-xs text-slate-500 line-clamp-2">{quiz.description || 'Test your skills on this topic.'}</p>
              <div className="mt-4 flex items-center text-xs font-semibold text-violet-600">
                Start Quiz <span className="ml-1">→</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}