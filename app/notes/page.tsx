'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AppShell, { Icon } from '@/components/AppShell';
import Loader from '@/components/Loader';

// Helper to make the 3-letter code (e.g., MAT, ENG)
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
        // Fetch all subjects for this grade
        const { data: allSubjects } = await supabase.from('subjects').select('*').eq('grade_level', profileData.grade_level);
        
        // Filter by preferred subjects (Project Rule 3.2)
        const chosen = (profileData.preferred_subjects || []).map((s: string) => s.trim().toLowerCase());
        let subjectsData = allSubjects;
        
        if (chosen.length > 0 && allSubjects) {
          subjectsData = allSubjects.filter((s: any) => chosen.includes(s.name.toLowerCase()));
        }
        
        setSubjects(subjectsData || []);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) return <Loader />;
  if (!profile) return null;

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      <div className="mb-8">
        <div className="text-[11px] font-bold tracking-widest text-violet-600 mb-1">LIBRARY</div>
        <h1 className="text-2xl font-bold text-slate-900">My Notes</h1>
        <p className="text-slate-500 mt-1">Kenyan CBE · Grade {profile.grade_level}. Select a subject to view notes.</p>
      </div>

      {subjects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          <p className="text-lg font-semibold mb-2">No subjects found.</p>
          <p className="text-sm">Please <Link href="/settings" className="text-violet-600 underline font-medium">select subjects</Link> in your settings.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subject) => (
            <Link key={subject.id} href={`/notes/${subject.id}`} className="group block bg-white rounded-2xl border border-slate-200 p-6 hover:border-violet-500 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-4">
                <div className="text-3xl">{subject.icon || '📚'}</div>
                <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded-full uppercase tracking-wider">{code(subject.name)}</span>
              </div>
              <h3 className="font-bold text-slate-900 mb-1 group-hover:text-violet-600 transition">{subject.name}</h3>
              <p className="text-xs text-slate-500 mb-4">View study notes and summaries.</p>
              <div className="mt-4 flex items-center text-xs font-semibold text-violet-600">
                View Notes <span className="ml-1">→</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}