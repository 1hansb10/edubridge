'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AppShell, { Icon } from '@/components/AppShell';

const code = (name: string) => name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();

export default function Dashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { router.push('/'); return; }
        
        const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (!profileData) { setError('No profile found.'); return; }
        
        setProfile(profileData);

        // Fetch subjects ONLY for their specific grade
        const { data: subjectsData } = await supabase
          .from('subjects').select('*').eq('grade_level', profileData.grade_level);

        if (subjectsData) {
          const { data: lessonsData } = await supabase.from('lessons').select('id, subject_id');
          const { data: progressData } = await supabase.from('user_progress').select('lesson_id').eq('user_id', user.id).eq('is_completed', true);
          const completedIds = new Set((progressData || []).map((p: any) => p.lesson_id));

          const processed = subjectsData.map((subject: any) => {
            const subjectLessons = (lessonsData || []).filter((l: any) => l.subject_id === subject.id);
            const total = subjectLessons.length;
            const done = subjectLessons.filter((l: any) => completedIds.has(l.id)).length;
            return { ...subject, totalLessons: total, completedLessons: done, progressPercent: total > 0 ? (done / total) * 100 : 0 };
          });
          setSubjects(processed);
        }
      } catch (err: any) {
        setError('Error: ' + (err?.message || err));
      }
    };
    loadData();
  }, []);

  if (error) return <div className="flex min-h-screen items-center justify-center text-red-600">{error}</div>;
  if (!profile) return <div className="flex min-h-screen items-center justify-center text-slate-400">Loading...</div>;

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      <div className="mb-8">
        <div className="text-[11px] font-bold tracking-widest text-violet-600 mb-1">STUDENT DASHBOARD</div>
        <h1 className="text-2xl font-bold text-slate-900">Karibu, {profile.full_name}</h1>
        <p className="text-slate-500 mt-1">Kenyan CBE · <span className="font-semibold text-slate-700">{profile.grade_level}</span> · Your School</p>
      </div>

      <h2 className="text-base font-bold text-slate-900 mb-4">Your Subjects</h2>

      {subjects.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-slate-500 text-sm">
          No subjects available for {profile.grade_level} yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subject) => (
            <Link key={subject.id} href={`/subjects/${subject.id}`}
              className="rounded-2xl bg-white border border-slate-200 p-4 hover:shadow-md hover:border-violet-200 transition group">
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-bold tracking-widest text-slate-400">{code(subject.name)}</span>
                <Icon name="arrowUpRight" className="w-3.5 h-3.5 text-slate-300 group-hover:text-violet-600" />
              </div>
              <div className="text-sm font-bold mb-1 text-slate-900">{subject.icon} {subject.name}</div>
              <div className="text-xs text-slate-500 mb-3">
                {subject.completedLessons} of {subject.totalLessons} lessons
              </div>
              <div className="h-1 rounded-full bg-slate-100">
                <div className="h-full bg-violet-500 rounded-full transition-all" style={{ width: `${subject.progressPercent}%` }} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}