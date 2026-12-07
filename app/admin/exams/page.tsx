'use client';

import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Loader from '@/components/Loader';

export default function AdminExams() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  
  // Form State
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [duration, setDuration] = useState('60');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState('');
  
  // Upload State
  const [selectedExamId, setSelectedExamId] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const router = useRouter();

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }

      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
      const userRole = profile?.role?.toString().toLowerCase() || '';
      
      if (userRole !== 'admin') { router.push('/dashboard'); return; }
      setIsAdmin(true);

      // FIX: Added grade_level to the select query
      const { data: subjectsData } = await supabase.from('subjects').select('id, name, grade_level').order('grade_level').order('name');
      setSubjects(subjectsData || []);

      const { data: examsData } = await supabase
        .from('exams')
        .select('id, title, duration_minutes, scheduled_date, is_published, subjects(name)')
        .order('created_at', { ascending: false });
      setExams(examsData || []);

      setLoading(false);
    };
    init();
  }, [router]);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !subjectId || !date) {
      setMessage('Please fill in Title, Subject, and Date.');
      return;
    }

    setMessage('Creating exam...');
    const { error } = await supabase.from('exams').insert({
      title,
      subject_id: subjectId,
      duration_minutes: parseInt(duration),
      scheduled_date: date,
      description,
      is_published: false
    });

    if (error) {
      setMessage('Error: ' + error.message);
    } else {
      setMessage('Exam created as Draft! Scroll down to upload questions.');
      setTitle(''); setDescription(''); setDate('');
      const { data } = await supabase.from('exams').select('id, title, duration_minutes, scheduled_date, is_published, subjects(name)').order('created_at', { ascending: false });
      setExams(data || []);
    }
  };

  const togglePublish = async (id: string, currentStatus: boolean) => {
    const { error } = await supabase.from('exams').update({ is_published: !currentStatus }).eq('id', id);
    if (!error) {
      setExams(exams.map(ex => ex.id === id ? { ...ex, is_published: !currentStatus } : ex));
    }
  };

  const deleteExam = async (id: string) => {
    if (!confirm('Are you sure you want to delete this exam?')) return;
    const { error } = await supabase.from('exams').delete().eq('id', id);
    if (!error) {
      setExams(exams.filter(ex => ex.id !== id));
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (fileInputRef.current) fileInputRef.current.value = '';

    if (!file || !selectedExamId) {
      setMessage('Please select an exam and a file.');
      return;
    }

    setMessage('Processing file...');
    const reader = new FileReader();
    
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const rows = text.split('\n');
      const questionsToInsert: any[] = [];

      rows.forEach(row => {
        if (!row.trim()) return;
        const cols = row.split(',').map(c => c.trim());
        
        if (cols.length >= 7) {
          questionsToInsert.push({
            exam_id: selectedExamId,
            question: cols[1],
            option_a: cols[2],
            option_b: cols[3],
            option_c: cols[4],
            option_d: cols[5],
            correct_option: cols[6].toUpperCase().replace(/"/g, ''),
          });
        }
      });

      if (questionsToInsert.length === 0) {
        setMessage('No valid rows found. Ensure format is: MCQ, Question, A, B, C, D, Letter');
        return;
      }

      const { error } = await supabase.from('exam_questions').insert(questionsToInsert);

      if (error) {
        setMessage('Error: ' + error.message);
      } else {
        setMessage(`Success! Added ${questionsToInsert.length} questions to the exam.`);
      }
    };
    reader.readAsText(file);
  };

  if (loading) return <Loader />;
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <Link href="/admin" className="text-sm text-violet-600 hover:underline mb-2 inline-block">← Back to Admin Dashboard</Link>
            <h1 className="text-3xl font-bold text-slate-900">Exam Manager</h1>
            <p className="text-slate-500 mt-1">Schedule exams and upload questions.</p>
          </div>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg text-sm font-medium ${message.includes('Error') || message.includes('No valid') ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Create Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm sticky top-8">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Schedule New Exam</h2>
              <form onSubmit={handleCreateExam} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Exam Title</label>
                  <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. End of Term 1 Math" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-violet-500" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                  <select value={subjectId} onChange={e => setSubjectId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-violet-500" required>
                    <option value="">Select subject...</option>
                    {/* FIX: Added grade level to the dropdown text */}
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name} (Grade {s.grade_level})</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Duration (mins)</label>
                    <input type="number" value={duration} onChange={e => setDuration(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-violet-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-violet-500" required />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-violet-500" />
                </div>
                <button type="submit" className="w-full bg-violet-600 text-white font-semibold py-2 rounded-lg hover:bg-violet-700 transition">Create Draft</button>
              </form>
            </div>
          </div>

          {/* Exams List & Upload */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Upload Section */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Upload Questions</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">1. Select Exam</label>
                  <select value={selectedExamId} onChange={e => setSelectedExamId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-violet-500">
                    <option value="">Choose an exam...</option>
                    {exams.map(ex => <option key={ex.id} value={ex.id}>{ex.title} ({ex.subjects?.name})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">2. Upload CSV File</label>
                  <input type="file" ref={fileInputRef} accept=".csv,.txt" onChange={handleFileUpload} className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100" />
                  <p className="text-xs text-slate-400 mt-2">Format: <code>MCQ, Question, Option A, Option B, Option C, Option D, Correct Letter</code></p>
                </div>
              </div>
            </div>

            {/* Exams List */}
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-4">Scheduled Exams ({exams.length})</h2>
              {exams.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">No exams scheduled yet.</div>
              ) : (
                <div className="space-y-4">
                  {exams.map(exam => (
                    <div key={exam.id} className="bg-white rounded-xl border border-slate-200 p-5 flex justify-between items-center hover:shadow-sm transition">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="font-bold text-slate-900">{exam.title}</h3>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${exam.is_published ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                            {exam.is_published ? 'Published' : 'Draft'}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500">{exam.subjects?.name} · {exam.duration_minutes} mins · {exam.scheduled_date}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => togglePublish(exam.id, exam.is_published)} className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${exam.is_published ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}>
                          {exam.is_published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button onClick={() => deleteExam(exam.id)} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 transition">
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}