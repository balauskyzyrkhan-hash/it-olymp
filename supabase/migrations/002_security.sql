-- =====================================================================
-- IT OLYMP — Row Level Security and role helpers
-- =====================================================================

-- ---------- role helpers (security definer → no RLS recursion) --------
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role in ('teacher','admin') from public.profiles where id = auth.uid()), false)
$$;

-- true when the current user teaches a class that the student belongs to
create or replace function public.teaches_student(p_student uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.class_members cm
    join public.classes c on c.id = cm.class_id
    where cm.student_id = p_student and c.teacher_id = auth.uid()
  )
$$;

create or replace function public.can_see_student(p_student uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select p_student = auth.uid() or public.is_admin() or public.teaches_student(p_student)
$$;

create or replace function public.is_class_member(p_class uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.class_members where class_id = p_class and student_id = auth.uid())
$$;

create or replace function public.is_class_teacher(p_class uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.classes where id = p_class and teacher_id = auth.uid())
$$;

-- ---------- new user → profile (role is ALWAYS student unless a valid
-- teacher invite code was supplied at registration) -------------------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_code text := nullif(trim(new.raw_user_meta_data->>'teacher_invite'), '');
  v_role text := 'student';
  v_grade int;
  v_lang text := coalesce(new.raw_user_meta_data->>'preferred_language', 'kk');
begin
  if v_lang not in ('kk','en','ru') then v_lang := 'kk'; end if;
  begin
    v_grade := (new.raw_user_meta_data->>'grade')::int;
    if v_grade not between 5 and 9 then v_grade := null; end if;
  exception when others then v_grade := null;
  end;

  insert into public.profiles(id, display_name, role, grade, preferred_language)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'display_name', ''), 60), 'student', v_grade, v_lang);

  if v_code is not null then
    update public.teacher_invites
      set used_by = new.id, used_at = now()
      where code = upper(v_code) and used_by is null
        and (expires_at is null or expires_at > now());
    if found then
      v_role := 'teacher';
      update public.profiles set role = 'teacher', grade = null where id = new.id;
    end if;
  end if;
  insert into public.student_xp(student_id) values (new.id) on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- users may edit their own profile, but never their own role
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() is null in the SQL editor / service context (used to create the first admin)
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin()
     and current_setting('itolymp.allow_role_change', true) is distinct from 'on' then
    raise exception 'Only an administrator can change roles';
  end if;
  if new.learning_stage is distinct from old.learning_stage and auth.uid() = old.id
     and current_setting('itolymp.system_update', true) is distinct from 'on' then
    new.learning_stage := old.learning_stage;  -- stage is calculated by the server
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists profiles_protect on public.profiles;
create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_profile();

-- ---------- enable RLS everywhere ------------------------------------
alter table public.profiles enable row level security;
alter table public.teacher_invites enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_completions enable row level security;
alter table public.questions enable row level security;
alter table public.question_keys enable row level security;
alter table public.assignments enable row level security;
alter table public.attempts enable row level security;
alter table public.student_answers enable row level security;
alter table public.diagnostic_tests enable row level security;
alter table public.assignment_submissions enable row level security;
alter table public.learning_progress enable row level security;
alter table public.learning_paths enable row level security;
alter table public.student_xp enable row level security;
alter table public.xp_events enable row level security;
alter table public.achievements enable row level security;
alter table public.student_achievements enable row level security;
alter table public.platform_settings enable row level security;

-- ---------- profiles --------------------------------------------------
create policy profiles_select on public.profiles for select
  using (public.can_see_student(id));
create policy profiles_update_own on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_admin_update on public.profiles for update
  using (public.is_admin()) with check (public.is_admin());

-- ---------- teacher invites (admin only) ------------------------------
create policy invites_admin on public.teacher_invites for all
  using (public.is_admin()) with check (public.is_admin());

-- ---------- classes ---------------------------------------------------
create policy classes_select on public.classes for select using (
  teacher_id = auth.uid() or public.is_admin() or public.is_class_member(id)
);
create policy classes_insert on public.classes for insert
  with check (teacher_id = auth.uid() and public.is_staff());
create policy classes_update on public.classes for update
  using (teacher_id = auth.uid() or public.is_admin());
create policy classes_delete on public.classes for delete
  using (teacher_id = auth.uid() or public.is_admin());

-- ---------- class members (students join through join_class()) --------
create policy members_select on public.class_members for select using (
  student_id = auth.uid() or public.is_admin() or public.is_class_teacher(class_id)
);
create policy members_delete on public.class_members for delete using (
  student_id = auth.uid() or public.is_admin() or public.is_class_teacher(class_id)
);

-- ---------- subjects & topics (public catalogue) -----------------------
create policy subjects_read on public.subjects for select using (true);
create policy subjects_admin on public.subjects for all
  using (public.is_admin()) with check (public.is_admin());

create policy topics_read on public.topics for select using (is_published or public.is_staff());
create policy topics_staff_insert on public.topics for insert with check (public.is_staff());
create policy topics_staff_update on public.topics for update using (public.is_staff());
create policy topics_admin_delete on public.topics for delete using (public.is_admin());

-- ---------- lessons ---------------------------------------------------
create policy lessons_read on public.lessons for select
  using ((is_published and auth.uid() is not null) or public.is_staff());
create policy lessons_insert on public.lessons for insert
  with check (public.is_staff() and created_by = auth.uid());
create policy lessons_update on public.lessons for update
  using (public.is_admin() or created_by = auth.uid() or (is_demo and public.is_staff()));
create policy lessons_delete on public.lessons for delete
  using (public.is_admin() or created_by = auth.uid());

create policy completions_own on public.lesson_completions for select
  using (public.can_see_student(student_id));
create policy completions_insert on public.lesson_completions for insert
  with check (student_id = auth.uid());

-- ---------- questions -------------------------------------------------
create policy questions_read on public.questions for select
  using ((status = 'published' and auth.uid() is not null) or public.is_staff());
create policy questions_insert on public.questions for insert
  with check (public.is_staff() and created_by = auth.uid());
create policy questions_update on public.questions for update
  using (public.is_admin() or created_by = auth.uid() or (is_demo and public.is_staff()));
create policy questions_delete on public.questions for delete
  using (public.is_admin() or created_by = auth.uid());

-- answer keys: staff only — students never receive them directly
create policy keys_staff on public.question_keys for all
  using (public.is_staff()) with check (public.is_staff());

-- ---------- assignments -----------------------------------------------
create policy assignments_select on public.assignments for select using (
  teacher_id = auth.uid() or public.is_admin() or public.is_class_member(class_id)
);
create policy assignments_insert on public.assignments for insert with check (
  teacher_id = auth.uid() and public.is_staff() and public.is_class_teacher(class_id)
);
create policy assignments_update on public.assignments for update
  using (teacher_id = auth.uid() or public.is_admin());
create policy assignments_delete on public.assignments for delete
  using (teacher_id = auth.uid() or public.is_admin());

create policy submissions_select on public.assignment_submissions for select using (
  public.can_see_student(student_id)
);
create policy submissions_feedback on public.assignment_submissions for update using (
  public.is_admin() or exists (select 1 from public.assignments a
    where a.id = assignment_id and a.teacher_id = auth.uid())
);

-- ---------- results & progress (written only by server functions) -----
create policy attempts_select on public.attempts for select using (public.can_see_student(student_id));
create policy answers_select on public.student_answers for select using (
  exists (select 1 from public.attempts a where a.id = attempt_id and public.can_see_student(a.student_id))
);
create policy diagnostics_select on public.diagnostic_tests for select using (public.can_see_student(student_id));
create policy progress_select on public.learning_progress for select using (public.can_see_student(student_id));

create policy paths_select on public.learning_paths for select using (public.can_see_student(student_id));
create policy paths_teacher_write on public.learning_paths for insert
  with check (public.is_admin() or public.teaches_student(student_id));
create policy paths_teacher_update on public.learning_paths for update
  using (public.is_admin() or public.teaches_student(student_id));
create policy paths_teacher_delete on public.learning_paths for delete
  using (public.is_admin() or public.teaches_student(student_id));

create policy xp_select on public.student_xp for select using (public.can_see_student(student_id));
create policy xp_events_select on public.xp_events for select using (public.can_see_student(student_id));
create policy achievements_read on public.achievements for select using (true);
create policy achievements_admin on public.achievements for all
  using (public.is_admin()) with check (public.is_admin());
create policy student_ach_select on public.student_achievements for select
  using (public.can_see_student(student_id));

-- ---------- settings --------------------------------------------------
create policy settings_read on public.platform_settings for select using (auth.uid() is not null);
create policy settings_admin on public.platform_settings for all
  using (public.is_admin()) with check (public.is_admin());
