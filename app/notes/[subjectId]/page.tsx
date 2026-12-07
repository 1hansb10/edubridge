'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import AppShell, { Icon } from '@/components/AppShell';
import Loader from '@/components/Loader';

export default function SubjectNotesPage() {
  const { subjectId } = useParams();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [subject, setSubject] = useState<any>(null);
  const [strands, setStrands] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }
      
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(profileData);

      // Fetch the subject details
      const { data: subjectData } = await supabase.from('subjects').select('*').eq('id', subjectId).single();
      setSubject(subjectData);

      // Fetch strands for this subject
      const { data: strandsData } = await supabase.from('strands').select('*').eq('subject_id', subjectId);
      setStrands(strandsData || []);

      // Fetch all lessons for this subject
      const { data: lessonsData } = await supabase.from('lessons').select('*').eq('subject_id', subjectId);
      setLessons(lessonsData || []);

      setLoading(false);
    };
    loadData();
  }, [subjectId, router]);

  if (loading || !profile) return <Loader />;
  if (!subject) return <div className="p-10 text-center">Subject not found.</div>;

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          <Link href="/notes" className="p-2 rounded-lg hover:bg-slate-100 text-slate-500">
            <Icon name="arrowRight" className="w-5 h-5 rotate-180" />
          </Link>
          <div className="text-4xl">{subject.icon || '📚'}</div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{subject.name} Notes</h1>
            <p className="text-slate-500 text-sm">Grade {profile.grade_level} · Organized by strand</p>
          </div>
        </div>

        {/* Strands and Lessons */}
        {strands.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
            No strands created for this subject yet.
          </div>
        ) : (
          <div className="space-y-8">
            {strands.map((strand) => {
              // Find lessons that belong to this strand
              const strandLessons = lessons.filter(l => l.strand_id === strand.id);
              
              return (
                <div key={strand.id}>
                  <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-violet-600 rounded-full"></span>
                    {strand.name}
                  </h2>
                  
                  {strandLessons.length === 0 ? (
                    <p className="text-sm text-slate-400 ml-4 mb-4">No notes available for this strand yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-4">
                      {strandLessons.map((lesson) => (
                        <div key={lesson.id} className="bg-white rounded-xl border border-slate-200 p-4 hover:border-violet-500 hover:shadow-sm transition cursor-pointer">
                          <h3 className="font-semibold text-slate-900 mb-1">{lesson.title}</h3>
                          <p className="text-xs text-slate-500 line-clamp-2">{lesson.content || 'No description available.'}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}