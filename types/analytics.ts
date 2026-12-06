export type CbeLevel = 'EE' | 'ME' | 'AE' | 'BE';

export interface SubjectMastery {
  subject_id: string;
  subject: string;
  total_lessons: number;
  completed_lessons: number;
  quizzes_attempted: number;
  avg_quiz_score: number;
  completion_pct: number;
  mastery_pct: number;
  level: CbeLevel;
}

export interface CompetencyMastery {
  code: string;
  name: string;
  short_name: string;
  color: string;
  mastery_pct: number;
  completed: number;
  total: number;
}

export interface StrandProgress {
  strand_id: string;
  strand: string;
  subject: string;
  total: number;
  completed: number;
  pct: number;
  level: CbeLevel;
}

export interface ActivityDay {
  day: string;
  events: number;
  minutes: number;
}

export interface RecentItem {
  type: 'lesson' | 'quiz';
  title: string;
  subject: string;
  at: string;
  score?: number;
}

export interface CbeDashboard {
  total_lessons: number;
  completed_lessons: number;
  quizzes_attempted: number;
  average_score: number;
  overall_mastery: number;
  study_minutes: number;
  current_streak: number;
  longest_streak: number;
  active_today: boolean;
  level: CbeLevel;
  subjects: SubjectMastery[];
  competencies: CompetencyMastery[];
  strands: StrandProgress[];
  activity: ActivityDay[];
  recent: RecentItem[];
}