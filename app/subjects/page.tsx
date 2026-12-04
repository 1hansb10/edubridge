'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AppShell, { Icon } from '@/components/AppShell';

const levels = ['Lower Primary', 'Upper Primary', 'Junior Secondary', 'Senior Secondary'];
const code = (name: string) => name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();

export default function MySubjectsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedLevel, setSelectedLevel] = useState('Junior Secondary');
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(profileData);
    };
    loadData();
  }, []);

  useEffect(() => {
    const loadSubjects = async () => {
      const { data } = await supabase.from('subjects').select('*').eq('grade_level', selectedLevel);
      setSubjects(data || []);
    };
    loadSubjects();
  }, [selectedLevel]);

  if (!profile) return <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-400">Loading...</div>;

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      {/* Header */}
      <div className="mb-8">
        <div className="text-[11px] font-bold tracking-widest text-violet-600 mb-2">CURRICULUM</div>
        <h1 className="text-2xl font-bold text-slate-900">My subjects</h1>
        <p className="text-slate-500 text-sm mt-1">Kenyan CBE · {selectedLevel}. Every subject opens its own lesson pathway.</p>
      </div>

      {/* Level switcher */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-1">
        {levels.map((lv) => (
          <button key={lv} onClick={() => setSelectedLevel(lv)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              selectedLevel === lv ? 'bg-violet-600 text-white shadow' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}>
            {lv}
          </button>
        ))}
      </div>

      {/* Subjects Grid */}
      {subjects.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-slate-500 text-sm">
          No subjects added for {selectedLevel} yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {subjects.map((subject) => (
            <div key={subject.id} className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col hover:shadow-md hover:border-violet-200 transition group">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                  <Icon name="book" className="w-5 h-5" />
                </div>
                <span className="bg-slate-100 text-slate-500 text-[10px] font-bold tracking-widest px-2 py-1 rounded">
                  {code(subject.name)}
                </span>
              </div>
              
              <h3 className="text-lg font-bold text-slate-900 mb-2">{subject.name}</h3>
              <p className="text-sm text-slate-500 mb-6 flex-1">
                {subject.name} for {selectedLevel} learners, following the Kenyan competency-based curriculum structure.
              </p>

              <div className="flex justify-between items-center text-xs text-slate-500 mb-2">
                <span>0 of 0 lessons</span>
                <span>0%</span>
              </div>
              <div className="h-1 bg-slate-100 rounded-full mb-4">
                <div className="h-full w-0 bg-violet-500 rounded-full" />
              </div>

              <Link href={`/subjects/${subject.id}`} className="text-violet-600 text-sm font-semibold flex items-center gap-1 mt-auto group-hover:gap-2 transition-all">
                Open subject <Icon name="arrowRight" className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}