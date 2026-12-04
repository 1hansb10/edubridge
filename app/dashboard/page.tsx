'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AppShell, { Icon } from '@/components/AppShell';

// Map each CBC Level to its specific grades
const gradeMap: Record<string, string[]> = {
  'Lower Primary': ['Grade 1', 'Grade 2', 'Grade 3'],
  'Upper Primary': ['Grade 4', 'Grade 5', 'Grade 6'],
  'Junior School': ['Grade 7', 'Grade 8', 'Grade 9'],
  'Senior School': ['Grade 10', 'Grade 11', 'Grade 12']
};

const code = (name: string) => name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();

export default function Dashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedLevel, setSelectedLevel] = useState('Junior Secondary');
  const [selectedGrade, setSelectedGrade] = useState('Grade 8'); // Default to Grade 8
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

  // Fetch subjects whenever the SELECTED GRADE changes
  useEffect(() => {
    const loadSubjects = async () => {
      const { data } = await supabase.from('subjects').select('*').eq('grade_level', selectedGrade);
      setSubjects(data || []);
    };
    loadSubjects();
  }, [selectedGrade]);

  // When the user clicks a new Level, automatically select the first grade of that level
  const handleLevelChange = (level: string) => {
    setSelectedLevel(level);
    setSelectedGrade(gradeMap[level][0]); 
  };

  if (!profile) return <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-400">Loading...</div>;

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <div className="text-[11px] font-bold tracking-widest text-violet-600 mb-1">STUDENT DASHBOARD</div>
          <h1 className="text-2xl font-bold text-slate-900">Karibu, {profile.full_name}</h1>
          <p className="text-slate-500 text-sm mt-0.5">Kenyan CBE · {selectedGrade} · Your school</p>
        </div>
      </div>

      {/* Tier 1: CBC Level Switcher */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {Object.keys(gradeMap).map((level) => (
          <button key={level} onClick={() => handleLevelChange(level)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              selectedLevel === level ? 'bg-slate-900 text-white shadow' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}>
            {level}
          </button>
        ))}
      </div>

      {/* Tier 2: Specific Grade Switcher */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-1 pl-2 border-l-2 border-violet-200">
        {(gradeMap[selectedLevel] || []).map((grade) => (
          <button key={grade} onClick={() => setSelectedGrade(grade)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              selectedGrade === grade ? 'bg-violet-600 text-white shadow' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}>
            {grade}
          </button>
        ))}
      </div>

      {/* Subjects Grid */}
      <h2 className="text-base font-bold text-slate-900 mb-4">{selectedGrade} Subjects</h2>
      
      {subjects.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-slate-500 text-sm">
          No subjects added for {selectedGrade} yet.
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
              <div className="text-xs text-slate-500 mb-3">0 of 0 lessons</div>
              <div className="h-1 rounded-full bg-slate-100"><div className="h-full w-0 bg-violet-500 rounded-full" /></div>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}