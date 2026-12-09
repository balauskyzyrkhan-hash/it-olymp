-- 011 · Fix: the mentor failed when a question was asked without choosing a topic
-- ("record top is not assigned yet"). Same function as in 009_mentor.sql. Safe to run more than once.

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

revoke execute on function public.mentor_context(uuid, text, uuid, text) from public, anon;
