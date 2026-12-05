'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AppShell, { Icon } from '@/components/AppShell';
import Loader from '@/components/Loader';

const code = (name: string) => name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();

export default function SubjectsPage() {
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
        // 1. Get all subjects for this grade
        const { data: allSubjects } = await supabase
          .from('subjects')
          .select('*')
          .eq('grade_level', profileData.grade_level);

        // 2. Filter to ONLY the subjects the user chose
        const chosen = (profileData.selected_subjects || []).map((s: string) => s.trim().toLowerCase());
        
        if (chosen.length > 0 && allSubjects) {
          const filtered = allSubjects.filter((s: any) => 
            chosen.includes(s.name.toLowerCase())
          );
          setSubjects(filtered);
        } else {
          // If they haven't chosen yet, show all as a fallback
          setSubjects(allSubjects || []);
        }
      }
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) return <Loader />;
  if (!profile) return null;

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <div className="text-[11px] font-bold tracking-widest text-violet-600 mb-1">CURRICULUM</div>
          <h1 className="text-2xl font-bold text-slate-900">My Subjects</h1>
          <p className="text-slate-500 mt-1">Kenyan CBE · {profile.grade_level}. Your chosen subjects.</p>
        </div>
        <Link href="/settings" className="text-xs font-semibold text-violet-600 hover:underline">Change Grade →</Link>
      </div>

      {subjects.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center text-slate-500">
          <p className="text-lg font-semibold mb-2">No subjects selected</p>
          <p className="text-sm">Go to settings to choose your subjects for {profile.grade_level}.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subject) => (
            <Link key={subject.id} href={`/subjects/${subject.id}`} className="rounded-2xl bg-white border border-slate-200 p-5 hover:shadow-md hover:border-violet-200 transition group">
              <div className="flex justify-between items-start mb-3">
                <span className="text-[10px] font-bold tracking-widest text-slate-400">{code(subject.name)}</span>
                <Icon name="arrowUpRight" className="w-4 h-4 text-slate-300 group-hover:text-violet-600" />
              </div>
              <div className="text-base font-bold mb-1 text-slate-900">{subject.icon} {subject.name}</div>
              <div className="text-xs text-slate-500">View lessons →</div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}