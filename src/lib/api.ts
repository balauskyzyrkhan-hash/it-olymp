// All database access goes through this file. Every call is protected by
// Row Level Security on the server; the browser never sees answer keys.
import { supabase } from './supabase';
import type {
  Achievement, Answer, Assignment, Attempt, ClassRow, Diagnostic, Difficulty, FinishResult, Lesson,
  MasterySettings, PathItem, Profile, Progress, Question, Role, Subject, SubmitResult, Submission, TestType, Topic,
} from './types';

/** Throws a readable Error when Supabase returns one */
function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

// ---------------------------------------------------------------- catalogue
export const getSubjects = async (includeInactive = false) => {
  let q = supabase.from('subjects').select('*').order('order_index');
  if (!includeInactive) q = q.eq('is_active', true);
  return must(await q) as Subject[];
};

export const getSubjectBySlug = async (slug: string) =>
  must(await supabase.from('subjects').select('*').eq('slug', slug).maybeSingle()) as Subject | null;

export const getTopics = async (subjectId?: string, grade?: number) => {
  let q = supabase.from('topics').select('*').order('grade').order('order_index');
  if (subjectId) q = q.eq('subject_id', subjectId);
  if (grade) q = q.eq('grade', grade);
  return must(await q) as Topic[];
};

export const getTopic = async (id: string) =>
  must(await supabase.from('topics').select('*').eq('id', id).maybeSingle()) as Topic | null;

export const saveTopic = async (t: Partial<Topic>) => {
  if (t.id) return must(await supabase.from('topics').update(t).eq('id', t.id).select().single()) as Topic;
  return must(await supabase.from('topics').insert(t).select().single()) as Topic;
};

export const getLessons = async (topicIds: string[]) => {
  if (!topicIds.length) return [] as Lesson[];
  return must(await supabase.from('lessons').select('*').in('topic_id', topicIds).order('order_index')) as Lesson[];
};

export const saveLesson = async (l: Partial<Lesson>) => {
  if (l.id) return must(await supabase.from('lessons').update(l).eq('id', l.id).select().single()) as Lesson;
  return must(await supabase.from('lessons').insert(l).select().single()) as Lesson;
};

export const getLessonCompletions = async (studentId: string) =>
  must(await supabase.from('lesson_completions').select('lesson_id, completed_at').eq('student_id', studentId)) as
    { lesson_id: string; completed_at: string }[];

export const completeLesson = async (studentId: string, lessonId: string) => {
  const { error } = await supabase.from('lesson_completions').upsert({ student_id: studentId, lesson_id: lessonId });
  if (error) throw new Error(error.message);
};

// ---------------------------------------------------------------- questions
export interface QuestionFilter {
  subjectId?: string; grade?: number; topicId?: string; difficulty?: Difficulty | Difficulty[];
  status?: string; ids?: string[]; search?: string; mine?: string; tag?: string;
}

export const getQuestions = async (f: QuestionFilter = {}) => {
  let q = supabase.from('questions').select('*').order('grade').order('created_at', { ascending: false }).limit(1000);
  if (f.subjectId) q = q.eq('subject_id', f.subjectId);
  if (f.grade) q = q.eq('grade', f.grade);
  if (f.topicId) q = q.eq('topic_id', f.topicId);
  if (f.difficulty) q = Array.isArray(f.difficulty) ? q.in('difficulty', f.difficulty) : q.eq('difficulty', f.difficulty);
  if (f.status) q = q.eq('status', f.status);
  if (f.ids) q = q.in('id', f.ids);
  if (f.mine) q = q.eq('created_by', f.mine);
  if (f.tag) q = q.contains('tags', [f.tag]);
  if (f.search) {
    const s = f.search.replace(/[,()%*]/g, ' ').trim();
    if (s) q = q.or(`question_text_kz.ilike.%${s}%,question_text_ru.ilike.%${s}%,question_text_en.ilike.%${s}%`);
  }
  return must(await q) as Question[];
};

/** Published olympiad variants (one per original paper), grouped by their file tag */
export async function getOlympiadVariants() {
  const rows = must(await supabase.from('questions').select('id, subject_id, grade, tags').eq('status', 'published').contains('tags', ['olymp-2025'])) as
    { id: string; subject_id: string; grade: number; tags: string[] }[];
  const map = new Map<string, { set: string; subject_id: string; grade: number; count: number; points: number; russianMedium: boolean }>();
  for (const r of rows) {
    const set = r.tags.find((t) => /^[a-z]+_\d$/.test(t)); if (!set) continue;
    const pts = Number(r.tags.find((t) => t.startsWith('points-'))?.slice(7) ?? 1);
    const v = map.get(set) ?? { set, subject_id: r.subject_id, grade: r.grade, count: 0, points: 0, russianMedium: r.tags.includes('russian-medium') };
    v.count++; v.points += pts; map.set(set, v);
  }
  return [...map.values()].sort((a, b) => a.grade - b.grade || a.set.localeCompare(b.set));
}

export const getAnswerKeys = async (ids: string[]) => {
  if (!ids.length) return {} as Record<string, Answer>;
  const rows = must(await supabase.from('question_keys').select('*').in('question_id', ids)) as
    { question_id: string; correct_answer: Answer }[];
  return Object.fromEntries(rows.map((r) => [r.question_id, r.correct_answer]));
};

export async function saveQuestion(q: Partial<Question>, key: Answer, userId: string) {
  const payload = { ...q, updated_at: new Date().toISOString() };
  let saved: Question;
  if (q.id) {
    saved = must(await supabase.from('questions').update(payload).eq('id', q.id).select().single()) as Question;
  } else {
    saved = must(await supabase.from('questions').insert({ ...payload, created_by: userId }).select().single()) as Question;
  }
  must(await supabase.from('question_keys').upsert({ question_id: saved.id, correct_answer: key }).select());
  return saved;
}

export const updateQuestion = async (id: string, patch: Partial<Question>) =>
  must(await supabase.from('questions').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id).select().single()) as Question;

export const deleteQuestion = async (id: string) => {
  const { error } = await supabase.from('questions').delete().eq('id', id);
  if (error) throw new Error(error.message);
};

// ---------------------------------------------------------------- attempts
export async function startAttempt(p: {
  subjectId: string; testType: TestType; questionIds: string[]; topicId?: string | null;
  assignmentId?: string | null; difficulty?: string | null;
}) {
  return must(await supabase.rpc('start_attempt', {
    p_subject: p.subjectId, p_test_type: p.testType, p_question_ids: p.questionIds,
    p_topic: p.topicId ?? null, p_assignment: p.assignmentId ?? null, p_difficulty: p.difficulty ?? null,
  })) as string;
}

export const submitAnswer = async (attemptId: string, questionId: string, answer: Answer, seconds: number) =>
  must(await supabase.rpc('submit_answer', { p_attempt: attemptId, p_question: questionId, p_answer: answer, p_time: seconds })) as SubmitResult;

export const finishAttempt = async (attemptId: string) =>
  must(await supabase.rpc('finish_attempt', { p_attempt: attemptId })) as FinishResult;

/** removes an attempt the student left without sending any answer (needs 010_attempt_cleanup.sql; silently ignored before) */
export const discardAttempt = async (attemptId: string) => {
  try { await supabase.rpc('discard_attempt', { p_attempt: attemptId }); } catch { /* best effort */ }
};

export const getAttempts = async (studentId: string, opts: { subjectId?: string; limit?: number; completed?: boolean } = {}) => {
  let q = supabase.from('attempts').select('*').eq('student_id', studentId).order('started_at', { ascending: false });
  if (opts.subjectId) q = q.eq('subject_id', opts.subjectId);
  if (opts.completed) q = q.not('completed_at', 'is', null);
  if (opts.limit) q = q.limit(opts.limit);
  return must(await q) as Attempt[];
};

export const getAttemptAnswers = async (attemptId: string) =>
  must(await supabase.from('student_answers').select('*').eq('attempt_id', attemptId)) as
    { id: string; question_id: string; answer: Answer; is_correct: boolean; time_spent: number | null }[];

export const getAnswersForStudents = async (studentIds: string[]) => {
  if (!studentIds.length) return [];
  const attempts = must(await supabase.from('attempts').select('id, student_id').in('student_id', studentIds).limit(5000)) as { id: string; student_id: string }[];
  if (!attempts.length) return [];
  const rows: { attempt_id: string; question_id: string; is_correct: boolean }[] = [];
  for (let i = 0; i < attempts.length; i += 200) {
    rows.push(...(must(await supabase.from('student_answers').select('attempt_id, question_id, is_correct')
      .in('attempt_id', attempts.slice(i, i + 200).map((a) => a.id))) as typeof rows));
  }
  const owner = Object.fromEntries(attempts.map((a) => [a.id, a.student_id]));
  return rows.map((r) => ({ ...r, student_id: owner[r.attempt_id] }));
};

// ---------------------------------------------------------------- progress
export const getProgress = async (studentIds: string | string[], subjectId?: string) => {
  let q = supabase.from('learning_progress').select('*');
  q = Array.isArray(studentIds) ? q.in('student_id', studentIds) : q.eq('student_id', studentIds);
  if (subjectId) q = q.eq('subject_id', subjectId);
  return must(await q) as Progress[];
};

export const getDiagnostics = async (studentId: string, subjectId?: string) => {
  let q = supabase.from('diagnostic_tests').select('*').eq('student_id', studentId).order('completed_at', { ascending: false });
  if (subjectId) q = q.eq('subject_id', subjectId);
  return must(await q) as Diagnostic[];
};

export const getLearningPath = async (studentId: string, subjectId: string) =>
  must(await supabase.from('learning_paths').select('*').eq('student_id', studentId).eq('subject_id', subjectId)
    .order('sequence_order')) as PathItem[];

export const rebuildLearningPath = async (studentId: string, subjectId: string) => {
  const { error } = await supabase.rpc('generate_learning_path', { p_student: studentId, p_subject: subjectId });
  if (error) throw new Error(error.message);
};

export const getMasterySettings = async (studentId: string) =>
  must(await supabase.rpc('mastery_settings', { p_student: studentId })) as MasterySettings;

export const getXp = async (studentId: string) =>
  must(await supabase.from('student_xp').select('*').eq('student_id', studentId).maybeSingle()) as
    { total_xp: number; current_level: number } | null;

export const getAchievements = async () =>
  must(await supabase.from('achievements').select('*').order('code')) as Achievement[];

export const getStudentAchievements = async (studentId: string) =>
  must(await supabase.from('student_achievements').select('*').eq('student_id', studentId)) as
    { achievement_id: string; earned_at: string }[];

// ---------------------------------------------------------------- profiles
export const getProfile = async (id: string) =>
  must(await supabase.from('profiles').select('*').eq('id', id).maybeSingle()) as Profile | null;

export const updateProfile = async (id: string, patch: Partial<Profile>) =>
  must(await supabase.from('profiles').update(patch).eq('id', id).select().single()) as Profile;

export const listProfiles = async (role?: Role) => {
  let q = supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(2000);
  if (role) q = q.eq('role', role);
  return must(await q) as Profile[];
};

export const redeemTeacherInvite = async (code: string) => {
  const { error } = await supabase.rpc('redeem_teacher_invite', { p_code: code });
  if (error) throw new Error(error.message);
};

// ---------------------------------------------------------------- classes
export const getTeacherClasses = async (teacherId: string) =>
  must(await supabase.from('classes').select('*').eq('teacher_id', teacherId).order('created_at')) as ClassRow[];

export const getAllClasses = async () =>
  must(await supabase.from('classes').select('*').order('created_at')) as ClassRow[];

export const getClass = async (id: string) =>
  must(await supabase.from('classes').select('*').eq('id', id).maybeSingle()) as ClassRow | null;

export const createClass = async (teacherId: string, title: string, grade: number) =>
  must(await supabase.from('classes').insert({ teacher_id: teacherId, title, grade }).select().single()) as ClassRow;

export const updateClass = async (id: string, patch: Partial<ClassRow>) =>
  must(await supabase.from('classes').update(patch).eq('id', id).select().single()) as ClassRow;

export const deleteClass = async (id: string) => {
  const { error } = await supabase.from('classes').delete().eq('id', id);
  if (error) throw new Error(error.message);
};

export const regenerateJoinCode = async (classId: string) =>
  must(await supabase.rpc('regenerate_join_code', { p_class: classId })) as string;

export const joinClass = async (code: string) =>
  must(await supabase.rpc('join_class', { p_code: code })) as string;

export const getStudentClasses = async (studentId: string) => {
  const rows = must(await supabase.from('class_members').select('class_id, joined_at, classes(*)').eq('student_id', studentId)) as
    unknown as { class_id: string; classes: ClassRow }[];
  return rows.map((r) => r.classes).filter(Boolean);
};

export const getClassMembers = async (classId: string) => {
  const rows = must(await supabase.from('class_members').select('id, student_id, joined_at').eq('class_id', classId)) as
    { id: string; student_id: string; joined_at: string }[];
  if (!rows.length) return [];
  const profiles = must(await supabase.from('profiles').select('*').in('id', rows.map((r) => r.student_id))) as Profile[];
  const byId = Object.fromEntries(profiles.map((p) => [p.id, p]));
  return rows.map((r) => ({ memberId: r.id, joined_at: r.joined_at, profile: byId[r.student_id] })).filter((r) => r.profile);
};

export const removeMember = async (memberId: string) => {
  const { error } = await supabase.from('class_members').delete().eq('id', memberId);
  if (error) throw new Error(error.message);
};

// ---------------------------------------------------------------- assignments
export const getAssignmentsForClasses = async (classIds: string[]) => {
  if (!classIds.length) return [] as Assignment[];
  return must(await supabase.from('assignments').select('*').in('class_id', classIds).order('created_at', { ascending: false })) as Assignment[];
};

export const getAssignment = async (id: string) =>
  must(await supabase.from('assignments').select('*').eq('id', id).maybeSingle()) as Assignment | null;

export const createAssignment = async (a: Omit<Assignment, 'id' | 'created_at'>) =>
  must(await supabase.from('assignments').insert(a).select().single()) as Assignment;

export const deleteAssignment = async (id: string) => {
  const { error } = await supabase.from('assignments').delete().eq('id', id);
  if (error) throw new Error(error.message);
};

export const getSubmissions = async (assignmentIds: string[], studentId?: string) => {
  if (!assignmentIds.length) return [] as Submission[];
  let q = supabase.from('assignment_submissions').select('*').in('assignment_id', assignmentIds);
  if (studentId) q = q.eq('student_id', studentId);
  return must(await q) as Submission[];
};

export const saveFeedback = async (submissionId: string, feedback: string) =>
  must(await supabase.from('assignment_submissions').update({ teacher_feedback: feedback, status: 'reviewed' })
    .eq('id', submissionId).select().single()) as Submission;

// ---------------------------------------------------------------- admin
export const getInvites = async () =>
  must(await supabase.from('teacher_invites').select('*').order('created_at', { ascending: false })) as
    { code: string; note: string | null; used_by: string | null; used_at: string | null; expires_at: string | null; created_at: string }[];

export const createInvite = async (note: string, days: number) =>
  must(await supabase.rpc('create_teacher_invite', { p_note: note || null, p_days: days })) as string;

export const deleteInvite = async (code: string) => {
  const { error } = await supabase.from('teacher_invites').delete().eq('code', code);
  if (error) throw new Error(error.message);
};

export const updateSubject = async (id: string, patch: Partial<Subject>) =>
  must(await supabase.from('subjects').update(patch).eq('id', id).select().single()) as Subject;

export const getSetting = async <T,>(key: string) =>
  ((must(await supabase.from('platform_settings').select('value').eq('key', key).maybeSingle()) as { value: T } | null)?.value ?? null);

export const saveSetting = async (key: string, value: unknown, userId: string) => {
  const { error } = await supabase.from('platform_settings').upsert({ key, value, updated_by: userId, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
};

export async function countRows(table: string, filter?: (q: any) => any) {
  let q = supabase.from(table).select('*', { count: 'exact', head: true });
  if (filter) q = filter(q);
  const { count, error } = await q;
  if (error) throw new Error(error.message);
  return count ?? 0;
}

// ---------------------------------------------------------------- storage
const SAFE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'audio/mpeg', 'audio/ogg', 'audio/wav', 'audio/mp4'];
export async function uploadMedia(file: File) {
  if (!SAFE_TYPES.includes(file.type)) throw new Error('FILE_TYPE');
  if (file.size > 5 * 1024 * 1024) throw new Error('FILE_SIZE');
  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
  const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('media').upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(error.message);
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
}
