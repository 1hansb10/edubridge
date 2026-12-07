'use client';

import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams, useRouter } from 'next/navigation';
import AppShell, { Icon } from '@/components/AppShell';
import Loader from '@/components/Loader';

export default function ExamRoom() {
  const { examId } = useParams();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [exam, setExam] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [examCompleted, setExamCompleted] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }
      
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(profileData);

      // 1. Fetch Exam Details
      const { data: examData } = await supabase.from('exams').select('*').eq('id', examId).single();
      
      // Check if exam exists, is published, and hasn't been taken yet
      if (!examData || !examData.is_published) {
        router.push('/dashboard'); 
        return;
      }

      const { data: existingResult } = await supabase
        .from('exam_results')
        .select('score')
        .eq('user_id', user.id)
        .eq('exam_id', examId)
        .single();

      if (existingResult) {
        // Already taken! Show the old score immediately.
        setExamCompleted(true);
        setFinalScore(existingResult.score);
        setExam(examData);
        setLoading(false);
        return;
      }

      setExam(examData);
      setTimeLeft(examData.duration_minutes * 60);

      // 2. Fetch Questions
      const { data: questionsData } = await supabase.from('exam_questions').select('*').eq('exam_id', examId);
      setQuestions(questionsData || []);

      setLoading(false);
    };
    init();
  }, [examId, router]);

  // Timer Logic
  useEffect(() => {
    if (loading || examCompleted || timeLeft <= 0) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleSubmit(true); // Auto-submit when time runs out
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loading, examCompleted]);

  const handleSelect = (questionId: string, option: string) => {
    setAnswers({ ...answers, [questionId]: option });
  };

  const handleSubmit = async (isAutoSubmit = false) => {
    if (submitting) return;
    if (!isAutoSubmit && !confirm('Are you sure you want to submit your exam? You cannot change your answers.')) {
      return;
    }

    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);

    // Calculate Score
    let correctCount = 0;
    questions.forEach(q => {
      const userAnswer = answers[q.id]?.toUpperCase();
      if (userAnswer === q.correct_option?.toUpperCase()) {
        correctCount++;
      }
    });

    const score = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
    setFinalScore(score);

    // Save to Database
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('exam_results').insert({
      user_id: user?.id,
      exam_id: examId,
      score: score
    });

    setExamCompleted(true);
    setSubmitting(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading || !profile) return <Loader />;
  if (!exam) return <div className="p-10 text-center">Exam not found.</div>;

  // --- RESULTS VIEW ---
  if (examCompleted) {
    return (
      <AppShell name={profile.full_name} role={profile.role}>
        <div className="max-w-2xl mx-auto mt-20 text-center">
          <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 ${finalScore >= 50 ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
            <span className="text-3xl font-bold">{finalScore}%</span>
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">
            {finalScore >= 80 ? 'Excellent! 🎉' : finalScore >= 50 ? 'Good Job! 👍' : 'Keep Practicing! 💪'}
          </h2>
          <p className="text-slate-500 mb-8">You scored {finalScore}% on {exam.title}</p>
          <button onClick={() => router.push('/dashboard')} className="px-6 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700">Back to Dashboard</button>
        </div>
      </AppShell>
    );
  }

  // --- EXAM ROOM VIEW ---
  return (
    <AppShell name={profile.full_name} role={profile.role}>
      <div className="max-w-4xl mx-auto mt-6">
        {/* Sticky Timer Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 p-4 rounded-t-2xl flex justify-between items-center shadow-sm mb-6">
          <div>
            <h1 className="text-lg font-bold text-slate-900">{exam.title}</h1>
            <p className="text-xs text-slate-500">{questions.length} Questions</p>
          </div>
          <div className={`text-xl font-mono font-bold px-4 py-2 rounded-lg ${timeLeft < 300 ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-slate-100 text-slate-700'}`}>
            ⏱️ {formatTime(timeLeft)}
          </div>
        </div>

        {/* Questions */}
        <div className="space-y-6 pb-20">
          {questions.map((q, index) => (
            <div key={q.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">
                <span className="text-violet-600 mr-2">Q{index + 1}.</span> {q.question}
              </h3>
              <div className="space-y-3">
                {['A', 'B', 'C', 'D'].map(opt => {
                  const text = q[`option_${opt.toLowerCase()}`];
                  if (!text) return null;
                  const isSelected = answers[q.id] === opt;
                  return (
                    <button
                      key={opt}
                      onClick={() => handleSelect(q.id, opt)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                        isSelected ? 'border-violet-600 bg-violet-50' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                        isSelected ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {opt}
                      </div>
                      <span className="text-slate-700 font-medium">{text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 flex justify-center z-20">
          <button
            onClick={() => handleSubmit(false)}
            disabled={submitting}
            className="px-8 py-3 bg-violet-600 text-white font-bold rounded-xl hover:bg-violet-700 transition disabled:opacity-50 shadow-lg"
          >
            {submitting ? 'Submitting...' : 'Submit Exam'}
          </button>
        </div>
      </div>
    </AppShell>
  );
}