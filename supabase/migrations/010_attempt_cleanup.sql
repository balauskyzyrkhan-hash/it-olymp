-- 010 · Unfinished attempts
-- A student can leave a test half way (close the tab, open another page).
-- Before this migration such attempts stayed open forever.
--  * discard_attempt   — the app calls it when the student leaves a test
--                        without having sent any answer: the empty attempt is removed.
--  * close_stale_attempts — runs automatically whenever the student starts a new
--                        activity: empty attempts older than 3 hours are removed,
--                        attempts with answers idle for 3 hours are scored with what
--                        was answered (unanswered questions count as wrong).
--                        Teacher assignments are never closed automatically.
-- Safe to run more than once.

create or replace function public.discard_attempt(p_attempt uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare v_n int;
begin
  delete from attempts a
   where a.id = p_attempt and a.student_id = auth.uid() and a.completed_at is null
     and not exists (select 1 from student_answers sa where sa.attempt_id = a.id);
  get diagnostics v_n = row_count;
  return v_n > 0;
end $$;

create or replace function public.close_stale_attempts(p_idle interval default interval '3 hours')
returns int language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_n int := 0; v_d int; r record;
begin
  if v_uid is null then return 0; end if;
  if p_idle < interval '30 minutes' then p_idle := interval '30 minutes'; end if;

  delete from attempts a
   where a.student_id = v_uid and a.completed_at is null and a.started_at < now() - p_idle
     and not exists (select 1 from student_answers sa where sa.attempt_id = a.id);
  get diagnostics v_d = row_count;
  v_n := v_d;

  for r in
    select a.id, max(sa.created_at) as last_at, coalesce(sum(sa.time_spent), 0)::int as t
      from attempts a join student_answers sa on sa.attempt_id = a.id
     where a.student_id = v_uid and a.completed_at is null and a.test_type <> 'assignment'
     group by a.id
    having max(sa.created_at) < now() - p_idle
  loop
    perform finish_attempt(r.id);
    -- record the real end of the work, not the moment of the clean-up
    update attempts set completed_at = r.last_at, time_spent = r.t where id = r.id;
    v_n := v_n + 1;
  end loop;
  return v_n;
end $$;

-- same as in 003_functions.sql, plus the clean-up on the first line
create or replace function public.start_attempt(
  p_subject uuid, p_test_type text, p_question_ids uuid[],
  p_topic uuid default null, p_assignment uuid default null, p_difficulty text default null
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_grade int; v_ids uuid[]; v_id uuid; v_asg assignments%rowtype;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  perform close_stale_attempts();
  select grade into v_grade from profiles where id = auth.uid();

  if p_test_type = 'assignment' then
    select * into v_asg from assignments where id = p_assignment;
    if v_asg.id is null or not is_class_member(v_asg.class_id) then raise exception 'FORBIDDEN'; end if;
    if exists (select 1 from assignment_submissions where assignment_id = p_assignment and student_id = auth.uid()) then
      raise exception 'ALREADY_SUBMITTED';
    end if;
    v_ids := v_asg.question_ids;
    p_subject := v_asg.subject_id;
    p_topic := v_asg.topic_id;
  else
    select array_agg(q.id order by array_position(p_question_ids, q.id)) into v_ids
      from questions q where q.id = any(p_question_ids) and q.status = 'published';
  end if;

  if v_ids is null or array_length(v_ids, 1) is null then raise exception 'NO_QUESTIONS'; end if;
  if array_length(v_ids, 1) > 60 then raise exception 'TOO_MANY_QUESTIONS'; end if;

  insert into attempts(student_id, subject_id, topic_id, assignment_id, test_type, grade, difficulty, question_ids)
    values (auth.uid(), p_subject, p_topic, p_assignment, p_test_type, v_grade, p_difficulty, v_ids)
    returning id into v_id;
  return v_id;
end $$;

revoke execute on function public.discard_attempt(uuid) from public, anon;
revoke execute on function public.close_stale_attempts(interval) from public, anon;
grant execute on function public.discard_attempt(uuid) to authenticated;
grant execute on function public.close_stale_attempts(interval) to authenticated;
