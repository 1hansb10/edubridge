'use client';

import { useEffect, useState, Suspense } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import AppShell, { Icon } from '@/components/AppShell';

function SubjectContent() {
  const [subject, setSubject] = useState<any>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }
      
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(profileData);

      const { data: subjectData } = await supabase.from('subjects').select('*').eq('id', params.id).single();
      setSubject(subjectData);

      const { data: lessonsData } = await supabase.from('lessons').select('*').eq('subject_id', params.id);
      setLessons(lessonsData || []);
    };
    loadData();
  }, [params.id]);

  if (!subject || !profile) return <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-400">Loading...</div>;

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      {/* Breadcrumbs */}
      <Link href="/subjects" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-violet-600 mb-6 transition">
        <Icon name="arrowRight" className="w-4 h-4 rotate-180" /> Back to My Subjects
      </Link>

      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl">
          {subject.icon}
        </div>
        <div>
          <div className="text-[11px] font-bold tracking-widest text-violet-600 mb-1">SUBJECT PATHWAY</div>
          <h1 className="text-2xl font-bold text-slate-900">{subject.name}</h1>
          <p className="text-slate-500 text-sm mt-0.5">{lessons.length} lessons available · Kenyan CBE</p>
        </div>
      </div>

      {/* Lessons Grid */}
      {lessons.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-slate-500 text-sm">
          No lessons published for this subject yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lessons.map((lesson) => (
            <Link 
              key={lesson.id} 
              href={`/lessons/${lesson.id}`} 
              className="rounded-2xl bg-white border border-slate-200 p-5 hover:shadow-md hover:border-violet-200 transition group flex flex-col"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                  <Icon name="play" className="w-3.5 h-3.5" /> LESSON
                </div>
                <Icon name="arrowUpRight" className="w-4 h-4 text-slate-300 group-hover:text-violet-600" />
              </div>
              
              <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-violet-600 transition">{lesson.title}</h3>
              <div className="text-xs text-slate-500 mb-4">⏱️ {lesson.duration}</div>
              
              <div className="mt-auto pt-4 border-t border-slate-100 flex justify-between items-center">
                <span className="text-xs text-slate-400">Not started</span>
                <span className="text-xs font-bold text-violet-600 flex items-center gap-1">
                  Start lesson <Icon name="arrowRight" className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}

export default function SubjectPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-400">Loading...</div>}>
      <SubjectContent />
    </Suspense>
  );
}