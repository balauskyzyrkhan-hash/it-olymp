-- AI mentors: message history, a daily limit per user and the context a mentor may see.
-- Messages are written only by the server (Edge Function "mentor", service role); users can read their own.
-- Safe to run more than once.

create table if not exists public.mentor_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_slug text not null,
  topic_id uuid references public.topics(id) on delete set null,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) between 1 and 6000),
  ai boolean not null default false,  -- true when the answer came from an AI model (counts towards the school quota)
  created_at timestamptz not null default now()
);
create index if not exists mentor_messages_user on public.mentor_messages(user_id, created_at desc);

alter table public.mentor_messages enable row level security;
drop policy if exists mentor_read_own on public.mentor_messages;
create policy mentor_read_own on public.mentor_messages for select using (user_id = auth.uid() or public.is_admin());
-- no insert / update / delete policies: only the server writes messages

insert into public.platform_settings(key, value) values ('mentor', '{"enabled": true, "daily_limit": 30, "school_ai_daily_limit": 80}')
on conflict (key) do nothing;

-- today's usage (Kazakhstan time, UTC+5), the limit, and whether a graded test is in progress
create or replace function public.mentor_usage(p_user uuid default auth.uid()) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare s jsonb; v_used int; v_school int; v_blocked boolean;
begin
  if p_user is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if auth.uid() is not null and auth.uid() <> p_user and not public.is_admin() then raise exception 'FORBIDDEN'; end if;
  select value into s from platform_settings where key = 'mentor';
  select count(*) into v_used from mentor_messages
    where user_id = p_user and role = 'user'
      and ((created_at at time zone 'UTC') + interval '5 hours')::date = ((now() at time zone 'UTC') + interval '5 hours')::date;
  select count(*) into v_school from mentor_messages
    where role = 'assistant' and ai
      and ((created_at at time zone 'UTC') + interval '5 hours')::date = ((now() at time zone 'UTC') + interval '5 hours')::date;
  -- no help while the student is actually taking a graded test: an unfinished diagnostic, challenge,
  -- final test or assignment with an answer in the last 20 minutes (abandoned attempts do not block)
  select exists (select 1 from attempts a join student_answers sa on sa.attempt_id = a.id
    where a.student_id = p_user and a.completed_at is null
      and a.test_type in ('diagnostic', 'topic_challenge', 'olympiad_challenge', 'final', 'assignment')
      and sa.created_at > now() - interval '20 minutes') into v_blocked;
  return jsonb_build_object(
    'enabled', coalesce((s->>'enabled')::boolean, true),
    'daily_limit', coalesce((s->>'daily_limit')::int, 30),
    'used_today', v_used,
    'school_ai_used_today', v_school,
    'school_ai_daily_limit', coalesce((s->>'school_ai_daily_limit')::int, 80),
    'blocked', v_blocked);
end $$;

-- what the mentor may know: the subject, the student's grade, the topic and its published lesson
create or replace function public.mentor_context(p_user uuid, p_subject text, p_topic uuid, p_lang text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_lang text := case when p_lang in ('kk', 'kz') then 'kz' when p_lang = 'ru' then 'ru' else 'en' end;
  v_sub_id uuid; v_sub_name text; v_grade int; v_title text; v_tgrade int; v_lesson text; v_q jsonb;
begin
  if auth.uid() is not null and auth.uid() <> p_user then raise exception 'FORBIDDEN'; end if;
  -- plain variables (not records): a record that was never filled cannot be read in Postgres
  select id, case v_lang when 'kz' then name_kz when 'ru' then name_ru else name_en end
    into v_sub_id, v_sub_name from subjects where slug = p_subject and is_active;
  if v_sub_id is null then raise exception 'UNKNOWN_SUBJECT'; end if;
  select grade into v_grade from profiles where id = p_user;
  if p_topic is not null then
    select case v_lang when 'kz' then title_kz when 'ru' then title_ru else title_en end, grade
      into v_title, v_tgrade from topics where id = p_topic and subject_id = v_sub_id and is_published;
    select left(coalesce(case v_lang when 'kz' then content_kz when 'ru' then content_ru else content_en end, ''), 3500)
      into v_lesson from lessons where topic_id = p_topic and is_published order by order_index, created_at desc limit 1;
    -- one practice question for the helper (text and options only — never the answer key)
    select jsonb_build_object(
      'text', case v_lang when 'kz' then q.question_text_kz when 'ru' then q.question_text_ru else q.question_text_en end,
      'options', (select jsonb_agg(case v_lang when 'kz' then o->>'kz' when 'ru' then o->>'ru' else o->>'en' end) from jsonb_array_elements(q.options) o))
      into v_q from questions q
      where q.topic_id = p_topic and q.status = 'published' and q.question_type = 'single'
      order by random() limit 1;
  end if;
  return jsonb_build_object('subject', p_subject, 'subject_name', v_sub_name, 'grade', v_grade,
    'topic_title', v_title, 'topic_grade', v_tgrade, 'lesson', v_lesson, 'practice', v_q);
end $$;

-- store one exchange (question + answer); refuses when the limit is reached
create or replace function public.mentor_save(p_user uuid, p_subject text, p_topic uuid, p_question text, p_answer text, p_ai boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u jsonb;
begin
  u := public.mentor_usage(p_user);
  if not (u->>'enabled')::boolean then raise exception 'MENTOR_DISABLED'; end if;
  if (u->>'used_today')::int >= (u->>'daily_limit')::int then raise exception 'MENTOR_LIMIT'; end if;
  insert into mentor_messages(user_id, subject_slug, topic_id, role, content) values
    (p_user, p_subject, p_topic, 'user', left(p_question, 6000));
  insert into mentor_messages(user_id, subject_slug, topic_id, role, content, ai, created_at) values
    (p_user, p_subject, p_topic, 'assistant', left(p_answer, 6000), p_ai, now() + interval '1 millisecond');
  return public.mentor_usage(p_user);
end $$;

revoke execute on function public.mentor_save(uuid, text, uuid, text, text, boolean) from public, anon, authenticated;
revoke execute on function public.mentor_context(uuid, text, uuid, text) from public, anon;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.mentor_save(uuid, text, uuid, text, text, boolean) to service_role;
    grant execute on function public.mentor_context(uuid, text, uuid, text) to service_role;
    grant execute on function public.mentor_usage(uuid) to service_role;
  end if;
end $$;
