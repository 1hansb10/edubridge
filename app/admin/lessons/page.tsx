'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Loader from '@/components/Loader';

export default function AdminLessons() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [allStrands, setAllStrands] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedStrand, setSelectedStrand] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }

      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
      const userRole = profile?.role?.toString().toLowerCase() || '';
      
      if (userRole !== 'admin') { router.push('/dashboard'); return; }
      setIsAdmin(true);

      // Fetch subjects and strands
      const { data: subjectsData } = await supabase.from('subjects').select('id, name, grade_level').order('name');
      setSubjects(subjectsData || []);

      const { data: strandsData } = await supabase.from('strands').select('id, name, subject_id').order('name');
      setAllStrands(strandsData || []);

      setLoading(false);
    };
    init();
  }, [router]);

  // Filter strands based on selected subject
  const filteredStrands = allStrands.filter(s => s.subject_id === selectedSubject);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject || !selectedStrand || !title.trim() || !content.trim()) {
      setMessage('Please fill in all fields.');
      return;
    }

    setSaving(true);
    setMessage('');

    const { error } = await supabase
      .from('lessons')
      .insert({ 
        subject_id: selectedSubject, 
        strand_id: selectedStrand, 
        title: title.trim(), 
        content: content.trim() 
      });

    if (error) {
      setMessage('Error saving lesson: ' + error.message);
    } else {
      setMessage('Lesson added successfully!');
      setTitle('');
      setContent('');
      setSelectedStrand('');
    }
    setSaving(false);
  };

  if (loading) return <Loader />;
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <Link href="/admin" className="text-sm text-violet-600 hover:underline mb-2 inline-block">← Back to Admin Dashboard</Link>
            <h1 className="text-3xl font-bold text-slate-900">Lesson Manager</h1>
            <p className="text-slate-500 mt-1">Add notes and lessons to your strands.</p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Create New Lesson</h2>
          
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                <select 
                  value={selectedSubject}
                  onChange={(e) => { setSelectedSubject(e.target.value); setSelectedStrand(''); }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
                >
                  <option value="">Select a subject...</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (Grade {s.grade_level})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Strand (Topic)</label>
                <select 
                  value={selectedStrand}
                  onChange={(e) => setSelectedStrand(e.target.value)}
                  disabled={!selectedSubject}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none disabled:bg-slate-100 disabled:text-slate-400"
                >
                  <option value="">Select a strand...</option>
                  {filteredStrands.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Lesson Title</label>
              <input 
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Introduction to Algebra"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Content / Notes</label>
              <textarea 
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={8}
                placeholder="Write the lesson content here..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none"
              />
            </div>

            <button 
              type="submit" 
              disabled={saving}
              className="w-full bg-violet-600 text-white font-semibold py-2 rounded-lg hover:bg-violet-700 transition disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Lesson'}
            </button>

            {message && (
              <p className={`text-xs text-center mt-2 ${message.includes('Error') ? 'text-red-500' : 'text-emerald-600'}`}>
                {message}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}