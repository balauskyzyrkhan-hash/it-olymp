export type Lang = 'kk' | 'en' | 'ru';
export type Role = 'student' | 'teacher' | 'admin';
export type Difficulty = 'easy' | 'medium' | 'hard' | 'olympiad';
export type Skill = 'knowledge' | 'understanding' | 'application' | 'logic' | 'olympiad';
export type QuestionType = 'single' | 'multiple' | 'true_false' | 'matching' | 'fill_blank' | 'short_answer' | 'ordering';
export type TestType = 'diagnostic' | 'practice' | 'topic_challenge' | 'olympiad_challenge' | 'final' | 'assignment';
export type ProgressStatus = 'not_started' | 'in_progress' | 'needs_review' | 'mastered';
export type Stage = 'explorer' | 'discoverer' | 'challenger' | 'advanced' | 'olympiad_master';

export const GRADES = [5, 6, 7, 8, 9] as const;
export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard', 'olympiad'];
export const SKILLS: Skill[] = ['knowledge', 'understanding', 'application', 'logic', 'olympiad'];
export const QUESTION_TYPES: QuestionType[] = ['single', 'multiple', 'true_false', 'matching', 'fill_blank', 'short_answer', 'ordering'];

export interface Profile {
  id: string;
  display_name: string;
  role: Role;
  grade: number | null;
  preferred_language: Lang;
  selected_subjects: string[];
  learning_stage: Stage;
  created_at: string;
}

export interface Subject {
  id: string; slug: string; brand_name: string;
  name_kz: string; name_en: string; name_ru: string;
  description_kz: string | null; description_en: string | null; description_ru: string | null;
  color: string; icon: string; is_active: boolean; order_index: number;
}

export interface Topic {
  id: string; subject_id: string; grade: number; parent_topic_id: string | null;
  title_kz: string; title_en: string; title_ru: string;
  description_kz: string | null; description_en: string | null; description_ru: string | null;
  category: string | null; difficulty: Difficulty; order_index: number; is_published: boolean;
  /** stable catalogue code, e.g. b6-cell (null for topics created by teachers) */
  code?: string | null;
}

export interface Lesson {
  id: string; topic_id: string;
  title_kz: string | null; title_en: string | null; title_ru: string | null;
  content_kz: string | null; content_en: string | null; content_ru: string | null;
  media_url: string | null; lesson_type: string; is_demo: boolean; is_published: boolean;
  created_by: string | null; order_index: number;
}

/** A translatable option: { id, kz, ru, en } */
export interface Opt { id: string; kz?: string; ru?: string; en?: string }
export type QuestionOptions = Opt[] | { left: Opt[]; right: Opt[] };

export interface Question {
  id: string; subject_id: string; topic_id: string | null; grade: number;
  difficulty: Difficulty; skill_category: Skill; question_type: QuestionType;
  question_text_kz: string | null; question_text_en: string | null; question_text_ru: string | null;
  explanation_kz: string | null; explanation_en: string | null; explanation_ru: string | null;
  options: QuestionOptions; media_url: string | null; tags: string[]; source: string | null;
  is_demo: boolean; status: 'draft' | 'published' | 'archived';
  review_status: 'pending' | 'approved' | 'needs_changes';
  created_by: string | null; created_at: string; updated_at: string;
}

/** What the student sends / what the answer key contains */
export interface Answer {
  value?: string; values?: string[]; order?: string[]; pairs?: Record<string, string>;
  text?: string; accepted?: string[]; skipped?: boolean;
}

export interface SubmitResult {
  is_correct: boolean; correct_answer: Answer | null;
  explanation_kz: string | null; explanation_en: string | null; explanation_ru: string | null;
}

export interface FinishResult { score: number; total: number; percent: number; xp: number; time_spent: number }

export interface Attempt {
  id: string; student_id: string; subject_id: string; topic_id: string | null; assignment_id: string | null;
  test_type: TestType; grade: number | null; difficulty: string | null; question_ids: string[];
  score: number | null; total_score: number | null; started_at: string; completed_at: string | null; time_spent: number | null;
}

export interface Progress {
  id: string; student_id: string; subject_id: string; topic_id: string;
  mastery_score: number; completed_activities: number; correct_answers: number; total_answers: number;
  last_activity_at: string | null; status: ProgressStatus;
}

export interface Diagnostic {
  id: string; student_id: string; subject_id: string; attempt_id: string | null; grade: number | null;
  score: number; total_questions: number; completed_at: string;
  topic_results: { topic_id: string; correct: number; total: number; percent: number }[];
  category_results: { category: Skill; correct: number; total: number; percent: number }[];
}

export interface PathItem {
  id: string; student_id: string; subject_id: string; topic_id: string; sequence_order: number;
  status: 'recommended' | 'current' | 'completed'; recommended_at: string;
}

export interface ClassRow {
  id: string; teacher_id: string; title: string; grade: number; join_code: string;
  leaderboard_visible: boolean; mastery_threshold: number | null; min_answers: number | null; created_at: string;
}

export interface Assignment {
  id: string; teacher_id: string; class_id: string; subject_id: string; topic_id: string | null;
  title: string; instructions: string | null; question_ids: string[]; deadline: string | null; created_at: string;
}

export interface Submission {
  id: string; assignment_id: string; student_id: string; attempt_id: string | null;
  status: 'submitted' | 'reviewed'; score: number | null; total_score: number | null;
  submitted_at: string; teacher_feedback: string | null;
}

export interface Achievement {
  id: string; code: string; icon: string;
  title_kz: string; title_en: string; title_ru: string;
  description_kz: string | null; description_en: string | null; description_ru: string | null;
}

export interface MasterySettings { threshold: number; min_answers: number; review_below: number }
