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
  const [stats, setStats] = useState({ totalLessons: 0, completedLessons: 0, percent: 0, subjectCount: 0 });
  const [nextLessons, setNextLessons] = useState<any[]>([]);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) { router.push('/'); return; }
        
        const { data: profileData, error: profileError } = await supabase
          .from('profiles').select('*').eq('id', user.id).single();
        if (profileError) { setError('Profile error: ' + profileError.message); return; }
        if (!profileData) { setError('No profile found.'); return; }
        setProfile(profileData);

        if (profileData.grade_level) {
          // 1. Get Subjects
          const { data: subjectsData } = await supabase
            .from('subjects').select('*').eq('grade_level', profileData.grade_level);
          
          const subjectIds = (subjectsData || []).map((s: any) => s.id);
          const nameById: Record<string, string> = {};
          (subjectsData || []).forEach((s: any) => { nameById[s.id] = s.name; });

          // 2. Get Lessons
          const { data: lessonsData } = subjectIds.length
            ? await supabase.from('lessons').select('id, subject_id, title').in('subject_id', subjectIds)
            : { data: [] };

          // 3. Get Progress
          const { data: progressData } = await supabase
            .from('user_progress').select('lesson_id').eq('user_id', user.id).eq('is_completed', true);
          const completedIds = new Set((progressData || []).map((p: any) => p.lesson_id));

          // 4. Calculate Stats
          const total = (lessonsData || []).length;
          const done = (lessonsData || []).filter((l: any) => completedIds.has(l.id)).length;
          setStats({ 
            totalLessons: total, 
            completedLessons: done, 
            percent: total > 0 ? Math.round((done / total) * 100) : 0,
            subjectCount: subjectsData?.length || 0
          });

          // 5. Get Upcoming Lessons (Incomplete)
          const upcoming = (lessonsData || [])
            .filter((l: any) => !completedIds.has(l.id))
            .slice(0, 5)
            .map((l: any) => ({ ...l, subject_name: nameById[l.subject_id] || 'General' }));
          setNextLessons(upcoming);

          // 6. Process Subjects for Grid
          const processed = (subjectsData || []).map((subject: any) => {
            const subjectLessons = (lessonsData || []).filter((l: any) => l.subject_id === subject.id);
            const t = subjectLessons.length;
            const d = subjectLessons.filter((l: any) => completedIds.has(l.id)).length;
            return { ...subject, totalLessons: t, completedLessons: d, progressPercent: t > 0 ? (d / t) * 100 : 0 };
          });
          setSubjects(processed);
        }
      } catch (err: any) {
        setError('Error: ' + (err?.message || err));
      }
    };
    loadData();
  }, []);

  if (error) return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 text-center p-4">
      <div>
        <p className="text-red-600 mb-4">{error}</p>
        <a href="/" className="text-violet-600 underline">Back to Login</a>
      </div>
    </div>
  );
  if (!profile) return <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-400">Loading...</div>;

  const hero = nextLessons[0];
  const CIRC = 2 * Math.PI * 28;

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold tracking-widest text-violet-600 mb-1">STUDENT DASHBOARD</div>
            <h1 className="text-2xl font-bold text-slate-900">Karibu, {profile.full_name}</h1>
            <p className="text-slate-500 text-sm mt-0.5">Kenyan CBE · {profile.grade_level} · {profile.school || 'Your school'}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-semibold bg-white border border-slate-200 rounded-full px-3 py-1.5">{profile.grade_level}</span>
            <span className="text-xs font-semibold bg-slate-900 text-white rounded-full px-3 py-1.5">Free Plan</span>
          </div>
        </div>

        {/* Continue Learning Hero */}
        <div className="rounded-3xl bg-gradient-to-br from-violet-700 via-violet-600 to-indigo-700 text-white p-8 shadow-lg">
          <div className="flex items-start justify-between gap-6">
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-bold tracking-widest text-violet-200 mb-2">CONTINUE LEARNING</div>
              <div className="text-xs text-violet-200 mb-1">Kenyan CBE · {profile.grade_level} · {hero ? hero.subject_name : '—'}</div>
              <h2 className="text-2xl font-bold mb-1 truncate">{hero ? hero.title : "You're all caught up! 🎉"}</h2>
              <p className="text-sm text-violet-200 mb-6">{hero ? 'Next up: ' + hero.title : 'Start a new lesson from your subjects.'}</p>
              <div className="flex items-center gap-4">
                {hero ? (
                  <Link href={`/subjects/${hero.subject_id}`} className="inline-flex items-center gap-2 bg-white text-slate-900 rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-violet-50 transition">
                    <Icon name="play" className="w-4 h-4" /> Resume lesson
                  </Link>
                ) : (
                  <Link href="/subjects" className="inline-flex items-center gap-2 bg-white text-slate-900 rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-violet-50 transition">
                    Browse subjects
                  </Link>
                )}
                <Link href="/subjects" className="inline-flex items-center gap-1 text-sm font-semibold text-violet-100 hover:text-white">
                  All subjects <Icon name="arrowRight" className="w-4 h-4" />
                </Link>
              </div>
            </div>
            {/* Progress Ring */}
            <div className="relative w-24 h-24 shrink-0 hidden sm:block">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="28" stroke="rgba(255,255,255,0.2)" strokeWidth="6" fill="none" />
                <circle cx="32" cy="32" r="28" stroke="white" strokeWidth="6" fill="none"
                  strokeLinecap="round" strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - stats.percent / 100)} />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-lg font-bold">{stats.percent}%</div>
            </div>
          </div>
          <div className="mt-6 h-1.5 rounded-full bg-white/20 overflow-hidden">
            <div className="h-full bg-white rounded-full transition-all" style={{ width: `${stats.percent}%` }} />
          </div>
        </div>

        {/* Real Stats Only */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'SUBJECTS', value: stats.subjectCount, sub: 'Enrolled', icon: 'book', color: 'bg-slate-100 text-slate-700' },
            { label: 'TOTAL LESSONS', value: stats.totalLessons, sub: 'Available', icon: 'text', color: 'bg-blue-100 text-blue-700' },
            { label: 'LESSONS DONE', value: stats.completedLessons, sub: 'Completed', icon: 'cap', color: 'bg-emerald-100 text-emerald-700' },
            { label: 'OVERALL PROGRESS', value: `${stats.percent}%`, sub: 'Mastery', icon: 'target', color: 'bg-violet-100 text-violet-700' },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
                <Icon name={s.icon} className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-bold tracking-widest text-slate-400 mb-1">{s.label}</div>
                <div className="text-2xl font-bold text-slate-900 leading-none">{s.value}</div>
                <div className="text-xs text-slate-500 mt-1">{s.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Your top subjects (Takes up 2/3) */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Your subjects</h2>
              <Link href="/subjects" className="text-xs font-semibold text-violet-600 hover:underline flex items-center gap-1">
                View all <Icon name="arrowRight" className="w-3.5 h-3.5" />
              </Link>
            </div>
            {subjects.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-slate-500 text-sm">No subjects added for {profile.grade_level} yet.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[...subjects]
                  .sort((a, b) => b.progressPercent - a.progressPercent)
                  .slice(0, 4)
                  .map((subject) => (
                    <Link key={subject.id} href={`/subjects/${subject.id}`}
                      className="rounded-2xl bg-white border border-slate-200 p-4 hover:shadow-md hover:border-violet-200 transition group">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold tracking-widest text-slate-400">{code(subject.name)}</span>
                        <Icon name="arrowUpRight" className="w-3.5 h-3.5 text-slate-300 group-hover:text-violet-600" />
                      </div>
                      <div className="text-sm font-bold mb-1 text-slate-900">{subject.icon} {subject.name}</div>
                      <div className="text-xs text-slate-500 mb-3">{subject.completedLessons} of {subject.totalLessons} lessons</div>
                      <div className="h-1 rounded-full bg-slate-100">
                        <div className="h-full bg-violet-500 rounded-full transition-all" style={{ width: `${subject.progressPercent}%` }} />
                      </div>
                    </Link>
                  ))}
              </div>
            )}
          </div>

          {/* Pick up where you left off (Takes up 1/3) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 h-fit">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900">Pick up where you left off</h2>
            </div>
            {nextLessons.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-6">Nothing pending — great work!</p>
            ) : (
              <div className="space-y-3">
                {nextLessons.map((l) => (
                  <Link key={l.id} href={`/subjects/${l.subject_id}`} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg transition">
                    <div className="w-9 h-9 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
                      <Icon name="cap" className="w-4 h-4 text-violet-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-900 truncate">{l.title}</div>
                      <div className="text-xs text-slate-500">{l.subject_name}</div>
                    </div>
                    <Icon name="arrowRight" className="w-4 h-4 text-slate-300" />
                  </Link>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </AppShell>
  );
}