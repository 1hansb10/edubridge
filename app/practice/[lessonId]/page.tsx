'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams, useRouter } from 'next/navigation';
import AppShell, { Icon } from '@/components/AppShell';
import Loader from '@/components/Loader';

export default function QuizPlayer() {
  const { lessonId } = useParams();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }
      
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(profileData);

      // Fetch questions for this specific lesson
      const { data: quizData } = await supabase
        .from('quizzes')
        .select('*')
        .eq('lesson_id', lessonId);
      
      setQuestions(quizData || []);
      setLoading(false);
    };
    init();
  }, [lessonId, router]);

  const handleSelect = (questionId: string, option: string) => {
    setSelected({ ...selected, [questionId]: option });
  };

  const handleNext = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      calculateScore();
    }
  };

  const calculateScore = async () => {
    let correct = 0;
    questions.forEach(q => {
      const userAnswer = selected[q.id];
      // Map A/B/C/D to the actual option columns
      const correctAnswerText = q[`option_${q.correct_option.toLowerCase()}`];
      const userAnswerText = q[`option_${userAnswer?.toLowerCase()}`];
      
      if (userAnswerText === correctAnswerText) {
        correct++;
      }
    });

    const finalScore = Math.round((correct / questions.length) * 100);
    setScore(finalScore);
    setShowResult(true);
    await saveAttempt(finalScore);
  };

  const saveAttempt = async (finalScore: number) => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    // Save to quiz_attempts table
    await supabase.from('quiz_attempts').insert({
      user_id: user?.id,
      quiz_id: lessonId, // We use lessonId as the quiz identifier
      score: finalScore,
      completed_at: new Date().toISOString(),
    });
    setSaving(false);
  };

  if (loading || !profile) return <Loader />;

  if (questions.length === 0) {
    return (
      <AppShell name={profile.full_name} role={profile.role}>
        <div className="max-w-2xl mx-auto mt-20 text-center">
          <Icon name="pencil" className="w-16 h-16 mx-auto text-slate-300 mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">No questions found</h2>
          <p className="text-slate-500 mb-6">This lesson doesn't have a quiz yet.</p>
          <button onClick={() => router.push('/practice')} className="px-6 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700">Back to Quizzes</button>
        </div>
      </AppShell>
    );
  }

  if (showResult) {
    return (
      <AppShell name={profile.full_name} role={profile.role}>
        <div className="max-w-2xl mx-auto mt-20 text-center">
          <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 ${score >= 50 ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
            <span className="text-3xl font-bold">{score}%</span>
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">
            {score >= 80 ? 'Excellent! 🎉' : score >= 50 ? 'Good Job! 👍' : 'Keep Practicing! 💪'}
          </h2>
          <p className="text-slate-500 mb-8">You scored {score} out of 100</p>
          <div className="flex gap-4 justify-center">
            <button onClick={() => router.push('/practice')} className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300">Back to Quizzes</button>
            <button onClick={() => { setShowResult(false); setCurrentQ(0); setSelected({}); }} className="px-6 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700">Try Again</button>
          </div>
        </div>
      </AppShell>
    );
  }

  const question = questions[currentQ];
  const options = [
    { key: 'A', text: question.option_a },
    { key: 'B', text: question.option_b },
    { key: 'C', text: question.option_c },
    { key: 'D', text: question.option_d },
  ];

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      <div className="max-w-3xl mx-auto mt-10">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm font-medium text-slate-500 mb-2">
            <span>Question {currentQ + 1} of {questions.length}</span>
            <span>{Math.round(((currentQ + 1) / questions.length) * 100)}% Complete</span>
          </div>
          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-violet-600 transition-all duration-300" style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }} />
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 mb-6">{question.question}</h2>
          
          <div className="space-y-3">
            {options.map((opt) => {
              const isSelected = selected[question.id] === opt.key;
              return (
                <button
                  key={opt.key}
                  onClick={() => handleSelect(question.id, opt.key)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                    isSelected 
                      ? 'border-violet-600 bg-violet-50' 
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                    isSelected ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {opt.key}
                  </div>
                  <span className="text-slate-700 font-medium">{opt.text}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation Button */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleNext}
            disabled={!selected[question.id]}
            className={`px-8 py-3 rounded-xl font-semibold text-white transition-all ${
              selected[question.id] 
                ? 'bg-violet-600 hover:bg-violet-700 shadow-md' 
                : 'bg-slate-300 cursor-not-allowed'
            }`}
          >
            {currentQ === questions.length - 1 ? (saving ? 'Saving...' : 'Submit Quiz') : 'Next Question'}
          </button>
        </div>
      </div>
    </AppShell>
  );
}