-- =====================================================================
-- IT OLYMP — database schema (Phases 1–2)
-- Run this file first in Supabase → SQL Editor, then 002_security.sql,
-- 003_functions.sql and 004_seed.sql.
-- =====================================================================

-- gen_random_uuid() is built into PostgreSQL 13+, no extension needed

-- ---------------------------------------------------------------------
-- USERS AND ROLES
-- profiles.id is the same value as auth.users.id (one profile per login)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  role text not null default 'student' check (role in ('student','teacher','admin')),
  grade int check (grade between 5 and 9),
  preferred_language text not null default 'kk' check (preferred_language in ('kk','en','ru')),
  selected_subjects text[] not null default '{}',
  learning_stage text not null default 'explorer'
    check (learning_stage in ('explorer','discoverer','challenger','advanced','olympiad_master')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.teacher_invites (
  code text primary key,
  note text,
  created_by uuid references public.profiles(id) on delete set null,
  used_by uuid references public.profiles(id) on delete set null,
  used_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  grade int not null check (grade between 5 and 9),
  join_code text not null unique,
  leaderboard_visible boolean not null default false,
  mastery_threshold int check (mastery_threshold between 50 and 100),
  min_answers int check (min_answers between 3 and 50),
  created_at timestamptz not null default now()
);

create table if not exists public.class_members (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (class_id, student_id)
);

-- ---------------------------------------------------------------------
-- SUBJECT CONTENT
-- ---------------------------------------------------------------------
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_kz text not null, name_en text not null, name_ru text not null,
  brand_name text not null,
  description_kz text, description_en text, description_ru text,
  color text not null,
  icon text not null,
  is_active boolean not null default true,
  order_index int not null default 0
);

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  grade int not null check (grade between 5 and 9),
  parent_topic_id uuid references public.topics(id) on delete set null,
  title_kz text not null, title_en text not null, title_ru text not null,
  description_kz text, description_en text, description_ru text,
  category text,
  difficulty text not null default 'medium' check (difficulty in ('easy','medium','hard','olympiad')),
  order_index int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists topics_subject_grade on public.topics(subject_id, grade);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  title_kz text, title_en text, title_ru text,
  content_kz text, content_en text, content_ru text,
  media_url text,
  lesson_type text not null default 'text' check (lesson_type in ('text','video','interactive')),
  is_demo boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  is_published boolean not null default true,
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.lesson_completions (
  student_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (student_id, lesson_id)
);

-- ---------------------------------------------------------------------
-- QUESTIONS
-- The answer key lives in a separate table (question_keys) that students
-- cannot read. Answers are graded on the server by submit_answer().
--
-- options (jsonb) depends on question_type:
--   single / multiple / ordering : [{"id":"a","kz":"..","en":"..","ru":".."}, ...]
--   true_false                   : [] (fixed options "true"/"false")
--   matching                     : {"left":[{id,kz,en,ru}], "right":[{id,kz,en,ru}]}
--   fill_blank / short_answer    : []
-- correct_answer (jsonb):
--   single / true_false : {"value":"a"}          multiple : {"values":["a","c"]}
--   ordering            : {"order":["c","a","b"]} matching : {"pairs":{"l1":"r2"}}
--   fill_blank / short  : {"accepted":["7","seven"]}
-- ---------------------------------------------------------------------
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects(id) on delete cascade,
  topic_id uuid references public.topics(id) on delete set null,
  grade int not null check (grade between 5 and 9),
  difficulty text not null default 'medium' check (difficulty in ('easy','medium','hard','olympiad')),
  skill_category text not null default 'knowledge'
    check (skill_category in ('knowledge','understanding','application','logic','olympiad')),
  question_type text not null check (question_type in
    ('single','multiple','true_false','matching','fill_blank','short_answer','ordering')),
  question_text_kz text, question_text_en text, question_text_ru text,
  explanation_kz text, explanation_en text, explanation_ru text,
  options jsonb not null default '[]'::jsonb,
  media_url text,
  tags text[] not null default '{}',
  source text,
  is_demo boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  review_status text not null default 'pending' check (review_status in ('pending','approved','needs_changes')),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists questions_lookup on public.questions(subject_id, grade, status);
create index if not exists questions_topic on public.questions(topic_id);

create table if not exists public.question_keys (
  question_id uuid primary key references public.questions(id) on delete cascade,
  correct_answer jsonb not null
);

-- ---------------------------------------------------------------------
-- TESTS AND RESULTS
-- ---------------------------------------------------------------------
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  topic_id uuid references public.topics(id) on delete set null,
  title text not null,
  instructions text,
  question_ids uuid[] not null default '{}',
  deadline timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  topic_id uuid references public.topics(id) on delete set null,
  assignment_id uuid references public.assignments(id) on delete set null,
  test_type text not null check (test_type in
    ('diagnostic','practice','topic_challenge','olympiad_challenge','final','assignment')),
  grade int check (grade between 5 and 9),
  difficulty text,
  question_ids uuid[] not null,
  score int,
  total_score int,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  time_spent int
);
create index if not exists attempts_student on public.attempts(student_id, subject_id);

create table if not exists public.student_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  answer jsonb not null,
  is_correct boolean not null,
  time_spent int,
  created_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);

create table if not exists public.diagnostic_tests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  attempt_id uuid references public.attempts(id) on delete set null,
  grade int,
  score int not null,
  total_questions int not null,
  topic_results jsonb not null default '[]'::jsonb,
  category_results jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now()
);

create table if not exists public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  attempt_id uuid references public.attempts(id) on delete set null,
  status text not null default 'submitted' check (status in ('submitted','reviewed')),
  score int, total_score int,
  submitted_at timestamptz not null default now(),
  teacher_feedback text,
  unique (assignment_id, student_id)
);

-- ---------------------------------------------------------------------
-- LEARNING PROGRESS
-- ---------------------------------------------------------------------
create table if not exists public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  mastery_score int not null default 0,
  completed_activities int not null default 0,
  correct_answers int not null default 0,
  total_answers int not null default 0,
  last_activity_at timestamptz,
  status text not null default 'not_started'
    check (status in ('not_started','in_progress','needs_review','mastered')),
  unique (student_id, topic_id)
);

create table if not exists public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  sequence_order int not null,
  status text not null default 'recommended' check (status in ('recommended','current','completed')),
  assigned_by uuid references public.profiles(id) on delete set null,
  recommended_at timestamptz not null default now(),
  unique (student_id, topic_id)
);

-- ---------------------------------------------------------------------
-- GAMIFICATION (XP is awarded on the server inside finish_attempt)
-- ---------------------------------------------------------------------
create table if not exists public.student_xp (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  total_xp int not null default 0,
  current_level int not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.xp_events (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  amount int not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title_kz text not null, title_en text not null, title_ru text not null,
  description_kz text, description_en text, description_ru text,
  icon text not null default 'award',
  criteria jsonb not null default '{}'::jsonb
);

create table if not exists public.student_achievements (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  earned_at timestamptz not null default now(),
  unique (student_id, achievement_id)
);

-- ---------------------------------------------------------------------
-- PLATFORM SETTINGS (key/value, editable by admins)
-- ---------------------------------------------------------------------
create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.platform_settings(key, value) values
  ('mastery', '{"threshold": 80, "min_answers": 6, "review_below": 50}'),
  ('xp', '{"correct": 10, "activity": 20, "perfect": 30}')
on conflict (key) do nothing;
