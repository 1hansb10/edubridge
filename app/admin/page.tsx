'use client';

import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import AppShell, { Icon } from '@/components/AppShell';

export default function AdminPage() {
  const [profile, setProfile] = useState<any>(null);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Lesson Form State
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDuration, setLessonDuration] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');

  // Quiz Builder State
  const [quizLesson, setQuizLesson] = useState('');
  const [quizQuestion, setQuizQuestion] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOpt, setCorrectOpt] = useState('A');
  
  const [quizQueue, setQuizQueue] = useState<any[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }
      
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (profileData?.role !== 'admin') { alert('Access Denied: Admins only!'); router.push('/dashboard'); return; }
      
      setProfile(profileData);
      const { data: subjectsData } = await supabase.from('subjects').select('*').order('name');
      setSubjects(subjectsData || []);
      const { data: lessonsData } = await supabase.from('lessons').select('*, subjects(name)').order('created_at', { ascending: false });
      setLessons(lessonsData || []);
    };
    loadData();
  }, []);

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('lessons').insert({
      subject_id: selectedSubject, title: lessonTitle, duration: lessonDuration, content: lessonContent
    });
    if (error) alert('Error: ' + error.message);
    else {
      alert('Lesson published!');
      setLessonTitle(''); setLessonDuration(''); setLessonContent('');
      const { data } = await supabase.from('lessons').select('*, subjects(name)').order('created_at', { ascending: false });
      setLessons(data || []);
    }
  };

  const handleAddToQueue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizLesson) { alert('Please select a lesson first!'); return; }
    setQuizQueue([...quizQueue, {
      lesson_id: quizLesson, question: quizQuestion, option_a: optA, option_b: optB, option_c: optC, option_d: optD, correct_option: correctOpt
    }]);
    setQuizQuestion(''); setOptA(''); setOptB(''); setOptC(''); setOptD('');
  };

  // --- FIXED: Robust CSV Upload Logic ---
  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!quizLesson) { alert('Please select a lesson from the dropdown above before uploading!'); return; }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      
      // 1. Remove hidden Windows carriage returns (\r) and split by newlines
      const rows = text.replace(/\r/g, '').split('\n').filter(row => row.trim() !== '');
      
      // 2. Skip the first row (the header)
      const dataRows = rows.slice(1); 
      
      const newQuestions = dataRows.map(row => {
        // 3. Smart split: separates by comma, but ignores commas inside double quotes
        const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(col => col.trim().replace(/^"|"$/g, ''));
        
        // 4. Check if we have at least 6 columns and the question isn't empty
        if (cols.length >= 6 && cols[0]) {
          return {
            lesson_id: quizLesson,
            question: cols[0],
            option_a: cols[1], option_b: cols[2], option_c: cols[3], option_d: cols[4],
            correct_option: cols[5].toUpperCase()
          };
        }
        return null;
      }).filter(Boolean); // Remove any failed rows

      if (newQuestions.length > 0) {
        setQuizQueue(prev => [...prev, ...newQuestions]);
        alert(`Successfully parsed ${newQuestions.length} questions from your file!`);
      } else {
        alert('Could not read questions. Make sure it is a valid CSV with 6 columns and no empty rows.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePublishQueue = async () => {
    if (quizQueue.length === 0) return;
    const { error } = await supabase.from('quizzes').insert(quizQueue);
    if (error) alert('Error publishing: ' + error.message);
    else {
      alert(`Successfully published ${quizQueue.length} questions!`);
      setQuizQueue([]);
    }
  };

  const removeFromQueue = (index: number) => {
    const newQueue = [...quizQueue];
    newQueue.splice(index, 1);
    setQuizQueue(newQueue);
  };

  if (!profile) return <div className="flex min-h-screen items-center justify-center bg-slate-50">Loading...</div>;

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="text-[11px] font-bold tracking-widest text-violet-600 mb-2">ADMINISTRATOR</div>
          <h1 className="text-2xl font-bold text-slate-900">Content Manager</h1>
          <p className="text-slate-500 text-sm mt-1">Add lessons and bulk-upload quizzes via CSV.</p>
        </div>

        {/* 1. Publish Lesson */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Icon name="book" className="w-5 h-5 text-violet-600" /> 1. Publish New Lesson
          </h2>
          <form onSubmit={handleAddLesson} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">SUBJECT</label>
                <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} required className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm">
                  <option value="">Select a subject...</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.grade_level})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">DURATION</label>
                <input type="text" value={lessonDuration} onChange={(e) => setLessonDuration(e.target.value)} placeholder="e.g. 25 mins" required className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">LESSON TITLE</label>
              <input type="text" value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} required className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">CONTENT (HTML supported)</label>
              <textarea value={lessonContent} onChange={(e) => setLessonContent(e.target.value)} rows={4} required className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono" />
            </div>
            <button type="submit" className="bg-violet-600 hover:bg-violet-700 text-white font-bold py-2.5 px-6 rounded-xl shadow-sm transition">Publish Lesson</button>
          </form>
        </div>

        {/* 2. Quiz Builder & Uploader */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Icon name="pencil" className="w-5 h-5 text-violet-600" /> 2. Quiz Builder
          </h2>
          
          {/* Lesson Selector */}
          <div className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <label className="block text-xs font-bold text-slate-500 mb-2">SELECT LESSON TO ADD QUESTIONS TO:</label>
            <select value={quizLesson} onChange={(e) => setQuizLesson(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm">
              <option value="">Select a lesson...</option>
              {lessons.map(l => <option key={l.id} value={l.id}>{l.title} ({l.subjects?.name})</option>)}
            </select>
          </div>

          {/* CSV Uploader */}
          <div className="mb-8 border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-violet-400 transition bg-slate-50/50">
            <Icon name="doc" className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h3 className="font-bold text-slate-700 mb-1">Bulk Upload via CSV</h3>
            <p className="text-xs text-slate-500 mb-4">Format: Question, Option A, Option B, Option C, Option D, Correct Answer (A/B/C/D)</p>
            <input 
              type="file" 
              accept=".csv" 
              ref={fileInputRef}
              onChange={handleCSVUpload} 
              className="hidden" 
              id="csv-upload"
            />
            <label htmlFor="csv-upload" className="inline-block bg-white border border-slate-200 text-slate-700 font-semibold py-2 px-6 rounded-lg cursor-pointer hover:bg-slate-100 transition text-sm">
              Choose CSV File
            </label>
          </div>

          {/* Manual Add Form */}
          <form onSubmit={handleAddToQueue} className="space-y-4 mb-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Or Add Manually</div>
            <input type="text" value={quizQuestion} onChange={(e) => setQuizQuestion(e.target.value)} placeholder="Question" required className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <input type="text" value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" required className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
              <input type="text" value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" required className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
              <input type="text" value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" required className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
              <input type="text" value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" required className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm" />
            </div>
            <div className="flex gap-3 items-end">
              <select value={correctOpt} onChange={(e) => setCorrectOpt(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-sm">
                <option value="A">Correct: A</option><option value="B">Correct: B</option><option value="C">Correct: C</option><option value="D">Correct: D</option>
              </select>
              <button type="submit" className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-2 px-4 rounded-xl transition text-sm">Add to Queue</button>
            </div>
          </form>

          {/* Queue & Publish */}
          {quizQueue.length > 0 && (
            <div className="border-t border-slate-200 pt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-900">Ready to Publish ({quizQueue.length} questions)</h3>
                <button onClick={() => setQuizQueue([])} className="text-xs text-red-500 hover:text-red-700 font-semibold">Clear All</button>
              </div>
              <div className="space-y-2 mb-6 max-h-60 overflow-y-auto">
                {quizQueue.map((q, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-violet-50 border border-violet-100 rounded-lg text-sm">
                    <span className="font-medium text-slate-700 truncate pr-4">{index + 1}. {q.question}</span>
                    <button onClick={() => removeFromQueue(index)} className="text-red-400 hover:text-red-600 font-bold px-2">×</button>
                  </div>
                ))}
              </div>
              <button onClick={handlePublishQueue} className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 rounded-xl shadow-sm transition flex items-center justify-center gap-2">
                <Icon name="award" className="w-5 h-5" /> Publish All {quizQueue.length} Questions
              </button>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}