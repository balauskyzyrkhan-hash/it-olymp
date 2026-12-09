-- 012 · Word flashcards (English vocabulary) with spaced repetition.
-- Decks and cards are public learning material; each student's progress is private.
-- Review schedule (Leitner boxes): box 0 → again in 10 minutes, then 1, 2, 4, 8, 16 days.
-- Safe to run more than once.

create table if not exists public.vocab_decks (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid references public.subjects(id) on delete cascade,
  grade int check (grade between 5 and 9),
  title_kz text not null, title_ru text, title_en text not null,
  category text,
  emoji text,
  order_index int not null default 0,
  is_published boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.vocab_cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references public.vocab_decks(id) on delete cascade,
  word text not null check (char_length(word) between 1 and 120),
  translation_kz text, translation_ru text,
  definition_en text, example_en text, synonym text,
  emoji text,
  difficulty int not null default 1 check (difficulty between 1 and 3),
  order_index int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists vocab_cards_deck_idx on public.vocab_cards(deck_id, order_index);

create table if not exists public.vocab_reviews (
  student_id uuid not null references public.profiles(id) on delete cascade,
  card_id uuid not null references public.vocab_cards(id) on delete cascade,
  box int not null default 0 check (box between 0 and 5),
  review_count int not null default 0,
  correct_streak int not null default 0,
  lapse_count int not null default 0,
  next_review_at timestamptz not null default now(),
  last_reviewed_at timestamptz,
  primary key (student_id, card_id)
);

alter table public.vocab_decks enable row level security;
alter table public.vocab_cards enable row level security;
alter table public.vocab_reviews enable row level security;

drop policy if exists vocab_decks_read on public.vocab_decks;
drop policy if exists vocab_decks_write on public.vocab_decks;
drop policy if exists vocab_cards_read on public.vocab_cards;
drop policy if exists vocab_cards_write on public.vocab_cards;
drop policy if exists vocab_reviews_read on public.vocab_reviews;
create policy vocab_decks_read on public.vocab_decks for select using (is_published or public.is_staff());
create policy vocab_decks_write on public.vocab_decks for all using (public.is_staff()) with check (public.is_staff());
create policy vocab_cards_read on public.vocab_cards for select
  using (exists (select 1 from public.vocab_decks d where d.id = deck_id and (d.is_published or public.is_staff())));
create policy vocab_cards_write on public.vocab_cards for all using (public.is_staff()) with check (public.is_staff());
-- progress: the student sees their own; writes only through vocab_review()
create policy vocab_reviews_read on public.vocab_reviews for select
  using (student_id = auth.uid() or public.is_admin());

-- one answer on one card: p_known = "I knew it"
create or replace function public.vocab_review(p_card uuid, p_known boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_box int; v_next timestamptz; v_xp int := 0; v_today int; v_total int;
begin
  if v_uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if not exists (select 1 from vocab_cards c join vocab_decks d on d.id = c.deck_id where c.id = p_card and d.is_published) then
    raise exception 'NOT_FOUND';
  end if;
  insert into vocab_reviews(student_id, card_id) values (v_uid, p_card) on conflict do nothing;
  update vocab_reviews set
      box = case when p_known then least(box + 1, 5) else 0 end,
      review_count = review_count + 1,
      correct_streak = case when p_known then correct_streak + 1 else 0 end,
      lapse_count = lapse_count + case when p_known or box = 0 then 0 else 1 end,
      last_reviewed_at = now()
    where student_id = v_uid and card_id = p_card
    returning box into v_box;
  v_next := now() + case v_box when 0 then interval '10 minutes' when 1 then interval '1 day' when 2 then interval '2 days'
    when 3 then interval '4 days' when 4 then interval '8 days' else interval '16 days' end;
  update vocab_reviews set next_review_at = v_next where student_id = v_uid and card_id = p_card;

  -- 1 XP for a known word, at most 40 XP a day from flashcards (only for students)
  if p_known and exists (select 1 from profiles where id = v_uid and role = 'student') then
    select coalesce(sum(amount), 0) into v_today from xp_events
      where student_id = v_uid and reason = 'vocabulary'
        and (created_at at time zone 'UTC' + interval '5 hours')::date = (now() at time zone 'UTC' + interval '5 hours')::date;
    if v_today < 40 then
      v_xp := 1;
      insert into xp_events(student_id, amount, reason) values (v_uid, v_xp, 'vocabulary');
      insert into student_xp(student_id, total_xp) values (v_uid, v_xp)
        on conflict (student_id) do update set total_xp = student_xp.total_xp + excluded.total_xp, updated_at = now()
        returning total_xp into v_total;
      update student_xp set current_level = 1 + v_total / 250 where student_id = v_uid;
    end if;
  end if;
  return jsonb_build_object('box', v_box, 'next_review_at', v_next, 'xp', v_xp);
end $$;

revoke execute on function public.vocab_review(uuid, boolean) from public, anon;
grant execute on function public.vocab_review(uuid, boolean) to authenticated;
grant select on public.vocab_decks, public.vocab_cards to anon, authenticated;
grant select on public.vocab_reviews to authenticated;
grant insert, update, delete on public.vocab_decks, public.vocab_cards to authenticated;
