'use client';

import { useEffect, useState, Suspense } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import AppShell, { Icon } from '@/components/AppShell';

function LessonContent() {
  const [lesson, setLesson] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [quizResults, setQuizResults] = useState<Record<string, boolean>>({});
  const [showResults, setShowResults] = useState(false);

  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/'); return; }
      
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(profileData);

      const { data: lessonData } = await supabase.from('lessons').select('*, subjects(name, icon, id)').eq('id', params.id).single();
      setLesson(lessonData);

      // Fetch quizzes for this lesson
      const { data: quizData } = await supabase.from('quizzes').select('*').eq('lesson_id', params.id);
      setQuizzes(quizData || []);

      // Check if user already completed this lesson
      const { data: progressData } = await supabase.from('user_progress').select('*').eq('lesson_id', params.id).eq('user_id', user.id).single();
      if (progressData && progressData.is_completed) {
        setIsCompleted(true);
      }
    };
    loadData();
  }, [params.id]);

  const handleMarkComplete = async () => {
    if (!profile || !lesson) return;
    setLoading(true);
    
    // Save to database
    const { error } = await supabase.from('user_progress').upsert({
      user_id: profile.id,
      lesson_id: lesson.id,
      is_completed: true,
      completed_at: new Date().toISOString()
    }, { onConflict: 'user_id, lesson_id' });

    if (!error) {
      setIsCompleted(true);
    }
    setLoading(false);
  };

  const handleQuizSelect = (quizId: string, option: string) => {
    if (showResults) return; // Prevent changing answers after submission
    setSelectedAnswers({ ...selectedAnswers, [quizId]: option });
  };

  const handleGradeQuiz = () => {
    const results: Record<string, boolean> = {};
    quizzes.forEach(q => {
      results[q.id] = selectedAnswers[q.id] === q.correct_option;
    });
    setQuizResults(results);
    setShowResults(true);
  };

  if (!lesson || !profile) return <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-400">Loading...</div>;

  return (
    <AppShell name={profile.full_name} role={profile.role}>
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link href="/subjects" className="hover:text-violet-600 transition">Subjects</Link>
        <Icon name="arrowRight" className="w-3 h-3" />
        <Link href={`/subjects/${lesson.subjects.id}`} className="hover:text-violet-600 transition">{lesson.subjects.name}</Link>
        <Icon name="arrowRight" className="w-3 h-3" />
        <span className="text-slate-900 font-medium">Lesson</span>
      </div>

      {/* Main Content Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-8 md:p-12 shadow-sm max-w-4xl mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="text-3xl">{lesson.subjects.icon}</div>
          <div>
            <div className="text-[10px] font-bold tracking-widest text-violet-600 mb-0.5">LESSON</div>
            <h1 className="text-2xl font-bold text-slate-900">{lesson.title}</h1>
          </div>
        </div>

        <div className="h-px bg-slate-100 my-8" />

        <div 
          className="prose prose-slate max-w-none text-slate-600 [&_h2]:text-slate-900 [&_h2]:font-bold [&_h2]:text-xl [&_h2]:mt-8 [&_h2]:mb-4 [&_h3]:text-slate-900 [&_h3]:font-bold [&_h3]:text-lg [&_h3]:mt-6 [&_h3]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mb-2 [&_p]:mb-4 [&_p]:leading-relaxed"
          dangerouslySetInnerHTML={{ __html: lesson.content || '<p>No content available for this lesson yet.</p>' }} 
        />

        <div className="h-px bg-slate-100 my-8" />

        {/* Bottom Actions */}
        <div className="flex justify-between items-center">
          <Link href={`/subjects/${lesson.subjects.id}`} className="text-sm font-semibold text-slate-500 hover:text-violet-600 flex items-center gap-1 transition">
            <Icon name="arrowRight" className="w-4 h-4 rotate-180" /> Back to {lesson.subjects.name}
          </Link>
          
          <button 
            onClick={handleMarkComplete} 
            disabled={isCompleted || loading}
            className={`text-sm font-bold py-2.5 px-6 rounded-full shadow-sm transition transform flex items-center gap-2 ${
              isCompleted 
                ? 'bg-emerald-500 text-white cursor-default' 
                : 'bg-violet-600 hover:bg-violet-700 text-white hover:scale-105'
            }`}
          >
            <Icon name="award" className="w-4 h-4" /> 
            {isCompleted ? 'Completed ✅' : loading ? 'Saving...' : 'Mark as Complete'}
          </button>
        </div>
      </div>

      {/* Quiz Section */}
      {quizzes.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-3xl p-8 md:p-12 shadow-sm max-w-4xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
              <Icon name="pencil" className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <div className="text-[10px] font-bold tracking-widest text-violet-600 mb-0.5">KNOWLEDGE CHECK</div>
              <h2 className="text-xl font-bold text-slate-900">Quick Quiz</h2>
            </div>
          </div>

          <div className="space-y-8">
            {quizzes.map((quiz, index) => (
              <div key={quiz.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="font-bold text-slate-900 mb-4">{index + 1}. {quiz.question}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {['A', 'B', 'C', 'D'].map((opt) => {
                    const isSelected = selectedAnswers[quiz.id] === opt;
                    const isCorrect = quizResults[quiz.id] && opt === quiz.correct_option;
                    const isWrong = quizResults[quiz.id] && isSelected && opt !== quiz.correct_option;
                    
                    let btnClass = "bg-white border-slate-200 hover:border-violet-300 text-slate-700";
                    if (isSelected && !showResults) btnClass = "bg-violet-50 border-violet-500 text-violet-700 ring-1 ring-violet-500";
                    if (isCorrect) btnClass = "bg-emerald-50 border-emerald-500 text-emerald-700";
                    if (isWrong) btnClass = "bg-red-50 border-red-500 text-red-700";

                    return (
                      <button 
                        key={opt} 
                        onClick={() => handleQuizSelect(quiz.id, opt)}
                        disabled={showResults}
                        className={`p-3 rounded-xl border text-sm font-medium text-left transition flex items-center gap-3 ${btnClass}`}
                      >
                        <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold shrink-0">{opt}</span>
                        {quiz[`option_${opt.toLowerCase()}`]}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-end">
            {!showResults ? (
              <button 
                onClick={handleGradeQuiz}
                disabled={Object.keys(selectedAnswers).length !== quizzes.length}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-6 rounded-full shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Answers
              </button>
            ) : (
              <div className="text-sm font-bold text-emerald-600 flex items-center gap-2">
                <Icon name="award" className="w-5 h-5" /> Quiz submitted! Don't forget to mark the lesson as complete above.
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function LessonPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-400">Loading...</div>}>
      <LessonContent />
    </Suspense>
  );
}