'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AppShell, { Icon } from '@/components/AppShell';

const code = (name: string) => name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();

export default function NotesPage() {
  const [profile, setProfile] = useState<any>(null);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }
      
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(profileData);

      if (profileData?.grade_level) {
        const { data: subjectsData } = await supabase
          .from('subjects')
          .select('*')
          .eq('grade_level', profileData.grade_level);
        setSubjects(subjectsData || []);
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
        <div className="text-[11px] font-bold tracking-widest text-violet-600 mb-1">STUDY RESOURCES</div>
        <h1 className="text-2xl font-bold text-slate-900">My Notes</h1>
        <p className="text-slate-500 mt-1">Select a subject to view your revision notes for {profile.grade_level}.</p>
      </div>

      {subjects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          <p className="text-lg font-semibold mb-2">No subjects found</p>
          <p className="text-sm">You haven't been assigned any subjects for {profile.grade_level} yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subject) => (
            <Link key={subject.id} href={`/coming-soon`} 
              className="group block bg-white rounded-2xl border border-slate-200 p-5 hover:border-violet-500 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center text-xl">
                  {subject.icon || '📝'}
                </div>
                <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded-full uppercase tracking-wider">
                  {code(subject.name)}
                </span>
              </div>
              <h3 className="font-bold text-slate-900 mb-1 group-hover:text-violet-600 transition">{subject.name}</h3>
              <p className="text-xs text-slate-500">View revision notes & summaries</p>
              <div className="mt-4 flex items-center text-xs font-semibold text-violet-600">
                Open Notes <span className="ml-1">→</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}