-- =====================================================================
-- IT OLYMP — server-side functions (grading, progress, classes, invites)
-- All scoring happens here, so students cannot change their own results.
-- =====================================================================

-- random 6-character join codes for classes
create or replace function public.random_code(n int default 6) returns text
language sql volatile as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random()*32)::int, 1), '')
  from generate_series(1, n)
$$;
alter table public.classes alter column join_code set default public.random_code(6);

-- ---------- classes ---------------------------------------------------
create or replace function public.join_class(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_class uuid; v_role text;
begin
  select role into v_role from profiles where id = auth.uid();
  if v_role is distinct from 'student' then raise exception 'ONLY_STUDENTS'; end if;
  select id into v_class from classes where join_code = upper(trim(p_code));
  if v_class is null then raise exception 'CLASS_NOT_FOUND'; end if;
  insert into class_members(class_id, student_id) values (v_class, auth.uid())
    on conflict (class_id, student_id) do nothing;
  return v_class;
end $$;

create or replace function public.regenerate_join_code(p_class uuid) returns text
language plpgsql security definer set search_path = public as $$
declare v_code text;
begin
  if not (is_class_teacher(p_class) or is_admin()) then raise exception 'FORBIDDEN'; end if;
  v_code := random_code(6);
  update classes set join_code = v_code where id = p_class;
  return v_code;
end $$;

-- ---------- teacher invitations ---------------------------------------
create or replace function public.create_teacher_invite(p_note text default null, p_days int default 30)
returns text language plpgsql security definer set search_path = public as $$
declare v_code text;
begin
  if not is_admin() then raise exception 'FORBIDDEN'; end if;
  v_code := 'T-' || random_code(8);
  insert into teacher_invites(code, note, created_by, expires_at)
    values (v_code, p_note, auth.uid(), now() + make_interval(days => greatest(p_days, 1)));
  return v_code;
end $$;

-- an existing (student) account can become a teacher with a valid code
create or replace function public.redeem_teacher_invite(p_code text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update teacher_invites set used_by = auth.uid(), used_at = now()
    where code = upper(trim(p_code)) and used_by is null
      and (expires_at is null or expires_at > now());
  if not found then raise exception 'INVITE_INVALID'; end if;
  perform set_config('itolymp.allow_role_change', 'on', true);
  update profiles set role = 'teacher', grade = null where id = auth.uid() and role = 'student';
  return true;
end $$;

-- ---------- grading ---------------------------------------------------
create or replace function public.normalize_text(t text) returns text
language sql immutable as $$
  select regexp_replace(replace(lower(trim(coalesce(t, ''))), ',', '.'), '\s+', ' ', 'g')
$$;

create or replace function public.grade_answer(p_type text, p_key jsonb, p_answer jsonb) returns boolean
language plpgsql immutable as $$
begin
  if p_key is null or p_answer is null then return false; end if;
  case p_type
    when 'single', 'true_false' then
      return (p_answer->>'value') = (p_key->>'value');
    when 'multiple' then
      return coalesce((select array_agg(x order by x) from jsonb_array_elements_text(p_answer->'values') x), '{}')
           = coalesce((select array_agg(x order by x) from jsonb_array_elements_text(p_key->'values') x), '{}');
    when 'ordering' then
      return (p_answer->'order') = (p_key->'order');
    when 'matching' then
      return (p_answer->'pairs') = (p_key->'pairs');
    when 'fill_blank', 'short_answer' then
      return exists (select 1 from jsonb_array_elements_text(p_key->'accepted') a
                     where public.normalize_text(a) = public.normalize_text(p_answer->>'text'));
    else
      return false;
  end case;
end $$;

-- ---------- attempts --------------------------------------------------
-- p_question_ids: chosen by the app for practice/diagnostic; for assignments
-- the teacher's question list is always used instead.
create or replace function public.start_attempt(
  p_subject uuid, p_test_type text, p_question_ids uuid[],
  p_topic uuid default null, p_assignment uuid default null, p_difficulty text default null
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_grade int; v_ids uuid[]; v_id uuid; v_asg assignments%rowtype;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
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
    -- keep only questions that are really published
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

-- grades one answer; an answer cannot be changed once submitted
create or replace function public.submit_answer(
  p_attempt uuid, p_question uuid, p_answer jsonb, p_time int default null
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_att attempts%rowtype; v_q questions%rowtype; v_key jsonb; v_ok boolean; v_existing student_answers%rowtype;
begin
  select * into v_att from attempts where id = p_attempt;
  if v_att.id is null or v_att.student_id <> auth.uid() then raise exception 'FORBIDDEN'; end if;
  if v_att.completed_at is not null then raise exception 'ATTEMPT_FINISHED'; end if;
  if not (p_question = any(v_att.question_ids)) then raise exception 'QUESTION_NOT_IN_ATTEMPT'; end if;

  select * into v_q from questions where id = p_question;
  select correct_answer into v_key from question_keys where question_id = p_question;

  select * into v_existing from student_answers where attempt_id = p_attempt and question_id = p_question;
  if v_existing.id is not null then
    v_ok := v_existing.is_correct;
  else
    v_ok := grade_answer(v_q.question_type, v_key, p_answer);
    insert into student_answers(attempt_id, question_id, answer, is_correct, time_spent)
      values (p_attempt, p_question, p_answer, v_ok, least(greatest(coalesce(p_time, 0), 0), 3600));
  end if;

  return jsonb_build_object(
    'is_correct', v_ok,
    'correct_answer', v_key,
    'explanation_kz', v_q.explanation_kz,
    'explanation_en', v_q.explanation_en,
    'explanation_ru', v_q.explanation_ru
  );
end $$;

-- ---------- progress helpers ------------------------------------------
create or replace function public.mastery_settings(p_student uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select (select value from platform_settings where key = 'mastery')
    || coalesce((
      select jsonb_strip_nulls(jsonb_build_object('threshold', c.mastery_threshold, 'min_answers', c.min_answers))
      from class_members cm join classes c on c.id = cm.class_id
      where cm.student_id = p_student order by cm.joined_at limit 1
    ), '{}'::jsonb)
$$;

create or replace function public.award_achievement(p_student uuid, p_code text) returns void
language sql security definer set search_path = public as $$
  insert into student_achievements(student_id, achievement_id)
  select p_student, id from achievements where code = p_code
  on conflict do nothing
$$;

create or replace function public.generate_learning_path(p_student uuid, p_subject uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_grade int;
begin
  if not can_see_student(p_student) then raise exception 'FORBIDDEN'; end if;
  select grade into v_grade from profiles where id = p_student;
  if v_grade is null then return; end if;

  delete from learning_paths where student_id = p_student and subject_id = p_subject and status <> 'completed';

  insert into learning_paths(student_id, subject_id, topic_id, sequence_order, status)
  select p_student, p_subject, t.id,
         row_number() over (order by
           case when lp.status = 'mastered' then 2 when lp.total_answers > 0 then 0 else 1 end,
           coalesce(lp.mastery_score, 0), t.order_index),
         case when lp.status = 'mastered' then 'completed' else 'recommended' end
  from topics t
  left join learning_progress lp on lp.topic_id = t.id and lp.student_id = p_student
  where t.subject_id = p_subject and t.grade = v_grade and t.is_published
  on conflict (student_id, topic_id) do nothing;

  -- the first unfinished topic becomes "current"
  update learning_paths set status = 'current'
  where id = (select id from learning_paths
              where student_id = p_student and subject_id = p_subject and status = 'recommended'
              order by sequence_order limit 1);
end $$;

-- ---------- finish an attempt: score, mastery, XP, achievements -------
create or replace function public.finish_attempt(p_attempt uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_att attempts%rowtype;
  v_correct int; v_total int; v_pct int; v_time int;
  v_set jsonb := (select value from platform_settings where key = 'xp');
  v_m jsonb; v_xp int := 0; v_total_xp int; v_mastered int; v_stage text;
  v_topics jsonb; v_cats jsonb; r record;
begin
  select * into v_att from attempts where id = p_attempt;
  if v_att.id is null or v_att.student_id <> auth.uid() then raise exception 'FORBIDDEN'; end if;
  if v_att.completed_at is not null then
    return jsonb_build_object('score', v_att.score, 'total', v_att.total_score, 'already_finished', true);
  end if;

  v_total := array_length(v_att.question_ids, 1);
  select count(*) filter (where is_correct), coalesce(sum(time_spent), 0)
    into v_correct, v_time from student_answers where attempt_id = p_attempt;
  v_pct := case when v_total > 0 then round(100.0 * v_correct / v_total) else 0 end;

  update attempts set score = v_correct, total_score = v_total, completed_at = now(),
    time_spent = greatest(v_time, extract(epoch from now() - started_at)::int)
  where id = p_attempt;

  -- per-topic mastery (cumulative over every answer the student has given)
  v_m := mastery_settings(v_att.student_id);
  for r in
    select q.topic_id, count(*) as total, count(*) filter (where sa.is_correct) as correct
    from student_answers sa join questions q on q.id = sa.question_id
    where sa.attempt_id = p_attempt and q.topic_id is not null
    group by q.topic_id
  loop
    insert into learning_progress(student_id, subject_id, topic_id, correct_answers, total_answers,
                                  completed_activities, last_activity_at)
    values (v_att.student_id, (select subject_id from topics where id = r.topic_id), r.topic_id,
            r.correct, r.total, 1, now())
    on conflict (student_id, topic_id) do update set
      correct_answers = learning_progress.correct_answers + excluded.correct_answers,
      total_answers = learning_progress.total_answers + excluded.total_answers,
      completed_activities = learning_progress.completed_activities + 1,
      last_activity_at = now();

    update learning_progress set
      mastery_score = round(100.0 * correct_answers / greatest(total_answers, 1)),
      status = case
        when total_answers >= (v_m->>'min_answers')::int
             and 100.0 * correct_answers / total_answers >= (v_m->>'threshold')::int then 'mastered'
        when total_answers >= 3 and 100.0 * correct_answers / total_answers < (v_m->>'review_below')::int then 'needs_review'
        else 'in_progress' end
    where student_id = v_att.student_id and topic_id = r.topic_id;
  end loop;

  -- diagnostic report + personalised learning path
  if v_att.test_type = 'diagnostic' then
    select coalesce(jsonb_agg(jsonb_build_object('topic_id', topic_id, 'correct', c, 'total', t,
             'percent', round(100.0 * c / t)) order by round(100.0 * c / t)), '[]'::jsonb)
      into v_topics
      from (select q.topic_id, count(*) filter (where sa.is_correct) c, count(*) t
            from unnest(v_att.question_ids) qid
            join questions q on q.id = qid
            left join student_answers sa on sa.attempt_id = p_attempt and sa.question_id = qid
            where q.topic_id is not null group by q.topic_id) s;
    select coalesce(jsonb_agg(jsonb_build_object('category', skill_category, 'correct', c, 'total', t,
             'percent', round(100.0 * c / t))), '[]'::jsonb)
      into v_cats
      from (select q.skill_category, count(*) filter (where sa.is_correct) c, count(*) t
            from unnest(v_att.question_ids) qid
            join questions q on q.id = qid
            left join student_answers sa on sa.attempt_id = p_attempt and sa.question_id = qid
            group by q.skill_category) s;
    insert into diagnostic_tests(student_id, subject_id, attempt_id, grade, score, total_questions,
                                 topic_results, category_results)
      values (v_att.student_id, v_att.subject_id, p_attempt, v_att.grade, v_correct, v_total, v_topics, v_cats);
    perform generate_learning_path(v_att.student_id, v_att.subject_id);
  end if;

  -- keep the learning path in step with mastery
  update learning_paths lp set status = 'completed'
    from learning_progress pr
    where lp.student_id = v_att.student_id and pr.student_id = lp.student_id
      and pr.topic_id = lp.topic_id and pr.status = 'mastered' and lp.status <> 'completed';
  if not exists (select 1 from learning_paths where student_id = v_att.student_id
                 and subject_id = v_att.subject_id and status = 'current') then
    update learning_paths set status = 'current'
    where id = (select id from learning_paths where student_id = v_att.student_id
                and subject_id = v_att.subject_id and status = 'recommended'
                order by sequence_order limit 1);
  end if;

  -- assignment submission
  if v_att.test_type = 'assignment' and v_att.assignment_id is not null then
    insert into assignment_submissions(assignment_id, student_id, attempt_id, score, total_score)
      values (v_att.assignment_id, v_att.student_id, p_attempt, v_correct, v_total)
      on conflict (assignment_id, student_id) do nothing;
  end if;

  -- XP (never taken away)
  v_xp := v_correct * coalesce((v_set->>'correct')::int, 10) + coalesce((v_set->>'activity')::int, 20);
  if v_total >= 5 and v_correct = v_total then
    v_xp := v_xp + coalesce((v_set->>'perfect')::int, 30);
    perform award_achievement(v_att.student_id, 'perfect_score');
  end if;
  insert into xp_events(student_id, amount, reason) values (v_att.student_id, v_xp, v_att.test_type);
  insert into student_xp(student_id, total_xp) values (v_att.student_id, v_xp)
    on conflict (student_id) do update set total_xp = student_xp.total_xp + excluded.total_xp, updated_at = now()
    returning total_xp into v_total_xp;
  update student_xp set current_level = 1 + v_total_xp / 250 where student_id = v_att.student_id;

  -- achievements
  if v_att.test_type = 'olympiad_challenge' and v_pct >= 80 then
    perform award_achievement(v_att.student_id, 'olympiad_star');
  end if;
  for r in
    select s.slug, count(*) filter (where pr.status = 'mastered') as m
    from learning_progress pr join subjects s on s.id = pr.subject_id
    where pr.student_id = v_att.student_id group by s.slug
  loop
    if r.m >= 3 then
      perform award_achievement(v_att.student_id, case r.slug
        when 'math' then 'math_master' when 'english' then 'english_star'
        when 'kazakh' then 'qazaq_expert' when 'history' then 'history_detective'
        when 'biology' then 'biology_explorer' end);
    end if;
  end loop;
  if (select count(distinct completed_at::date) from attempts
      where student_id = v_att.student_id and completed_at > now() - interval '7 days') >= 5 then
    perform award_achievement(v_att.student_id, 'consistency_award');
  end if;

  -- learning stage (platform level, not a school grade)
  select count(*) into v_mastered from learning_progress
    where student_id = v_att.student_id and status = 'mastered';
  v_stage := case
    when v_mastered >= 25 and exists (select 1 from student_achievements sa join achievements a on a.id = sa.achievement_id
                                      where sa.student_id = v_att.student_id and a.code = 'olympiad_star') then 'olympiad_master'
    when v_mastered >= 15 then 'advanced'
    when v_mastered >= 8 then 'challenger'
    when v_mastered >= 3 then 'discoverer'
    else 'explorer' end;
  perform set_config('itolymp.system_update', 'on', true);
  update profiles set learning_stage = v_stage where id = v_att.student_id and learning_stage <> v_stage;

  return jsonb_build_object('score', v_correct, 'total', v_total, 'percent', v_pct, 'xp', v_xp,
                            'time_spent', v_time);
end $$;

-- ---------- permissions on functions ----------------------------------
revoke execute on function public.award_achievement(uuid, text) from public, anon, authenticated;
revoke execute on function public.generate_learning_path(uuid, uuid) from public, anon;
grant execute on function public.generate_learning_path(uuid, uuid) to authenticated;
