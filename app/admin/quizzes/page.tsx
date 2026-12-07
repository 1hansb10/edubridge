'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Loader from '@/components/Loader';

export default function AdminQuizzes() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [lessons, setLessons] = useState<any[]>([]);
  const [selectedLesson, setSelectedLesson] = useState('');
  const [message, setMessage] = useState('');
  const [recentQuizzes, setRecentQuizzes] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }

      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
      const userRole = profile?.role?.toString().toLowerCase() || '';
      
      if (userRole !== 'admin') { router.push('/dashboard'); return; }
      setIsAdmin(true);

      // Fetch lessons to link quizzes to
      const { data: lessonsData } = await supabase.from('lessons').select('id, title, subjects(name)').order('created_at', { ascending: false });
      setLessons(lessonsData || []);

      // Fetch recent quizzes
      const { data: quizzesData } = await supabase.from('quizzes').select('id, question, correct_option').limit(5).order('created_at', { ascending: false });
      setRecentQuizzes(quizzesData || []);

      setLoading(false);
    };
    init();
  }, [router]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedLesson) {
      setMessage('Please select a lesson and a file.');
      return;
    }

    setMessage('Processing file...');
    const reader = new FileReader();
    
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n');
      const quizzesToInsert = [];

      rows.forEach(row => {
        if (!row.trim()) return;
        // Split by comma. IMPORTANT: User must not use commas inside the text.
        const cols = row.split(',').map(c => c.trim());
        
        if (cols.length >= 6) {
          quizzesToInsert.push({
            lesson_id: selectedLesson,
            question: cols[0],
            option_a: cols[1],
            option_b: cols[2],
            option_c: cols[3],
            option_d: cols[4],
            correct_option: cols[5].toUpperCase(), // Ensure it's uppercase (A, B, C, D)
          });
        }
      });

      if (quizzesToInsert.length === 0) {
        setMessage('No valid rows found. Check your CSV format.');
        return;
      }

      // Insert into database
      const { error } = await supabase.from('quizzes').insert(quizzesToInsert);

      if (error) {
        setMessage('Error: ' + error.message);
      } else {
        setMessage(`Success! Added ${quizzesToInsert.length} questions.`);
        // Refresh recent list
        const { data } = await supabase.from('quizzes').select('id, question, correct_option').limit(5).order('created_at', { ascending: false });
        setRecentQuizzes(data || []);
      }
    };

    reader.readAsText(file);
  };

  if (loading) return <Loader />;
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <Link href="/admin" className="text-sm text-violet-600 hover:underline mb-2 inline-block">← Back to Admin Dashboard</Link>
            <h1 className="text-3xl font-bold text-slate-900">Quiz Manager</h1>
            <p className="text-slate-500 mt-1">Bulk upload questions via CSV.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Import Quizzes</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">1. Select Lesson</label>
                <select 
                  value={selectedLesson}
                  onChange={(e) => setSelectedLesson(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-500 outline-none"
                >
                  <option value="">Choose a lesson...</option>
                  {lessons.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title} ({l.subjects?.name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">2. Upload CSV File</label>
                <input 
                  type="file" 
                  accept=".csv,.txt"
                  onChange={handleFileUpload}
                  className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
                />
                <p className="text-xs text-slate-400 mt-2">
                  Format: Question, Option A, Option B, Option C, Option D, Correct Letter (A/B/C/D). <br/>
                  <strong>Do not use commas inside your text.</strong>
                </p>
              </div>

              {message && (
                <div className={`p-3 rounded-lg text-sm ${message.includes('Error') || message.includes('No valid') ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                  {message}
                </div>
              )}
            </div>
          </div>

          {/* Recent Quizzes */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Recently Added</h2>
            {recentQuizzes.length === 0 ? (
              <p className="text-slate-500 text-sm">No quizzes yet.</p>
            ) : (
              <ul className="space-y-3">
                {recentQuizzes.map((q) => (
                  <li key={q.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <p className="text-sm font-medium text-slate-900 mb-1">{q.question}</p>
                    <span className="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">Answer: {q.correct_option}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}