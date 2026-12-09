// Runs all migrations in an in-memory Postgres (PGlite) with a minimal Supabase
// "auth" stub, then exercises the student / teacher / admin flows and RLS.
// Run: node scripts/test-db.mjs
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';

process.on('unhandledRejection', (e) => { console.error('✗ ERROR:', e.message, '|', e.where ?? '', '|', e.query ?? ''); process.exit(1); });
const db = new PGlite();
const file = (f) => readFileSync(new URL('../supabase/migrations/' + f, import.meta.url), 'utf8');

await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
`);
for (const f of readdirSync(new URL('../supabase/migrations/', import.meta.url)).filter((x) => x.endsWith('.sql') && !['005_storage.sql', '006_olympiad_2025.sql'].includes(x)).sort()) {
  try { await db.exec(file(f)); } catch (e) { console.error("✗", f, e.message, e.position ?? "", e.where ?? ""); process.exit(1); }
  console.log('✓ applied', f);
}
// Supabase grants these by default
await db.exec(`
  grant usage on schema public to anon, authenticated;
  grant all on all tables in schema public to anon, authenticated;
  grant execute on all functions in schema public to anon, authenticated;
  revoke execute on function public.award_achievement(uuid, text) from anon, authenticated;
  revoke execute on function public.mentor_save(uuid, text, uuid, text, text, boolean) from anon, authenticated;
  revoke execute on function public.discard_attempt(uuid) from anon;
  revoke execute on function public.close_stale_attempts(interval) from anon;
`);

let pass = 0;
const ok = (cond, msg) => { if (!cond) { console.error('✗ FAIL:', msg); process.exitCode = 1; } else { pass++; console.log('✓', msg); } };

const ADMIN = '00000000-0000-0000-0000-00000000000a';
const TEACHER = '00000000-0000-0000-0000-00000000000b';
const S1 = '00000000-0000-0000-0000-000000000001';
const S2 = '00000000-0000-0000-0000-000000000002';

async function as(uid, fn) {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false);`);
  try { return await fn(); } finally { await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`); }
}
const one = async (sql, p) => (await db.query(sql, p)).rows[0];
const all = async (sql, p) => (await db.query(sql, p)).rows;
const fails = async (fn) => { try { await fn(); return false; } catch { return true; } };

// users
await db.query(`insert into auth.users(id, raw_user_meta_data) values
  ($1, '{"display_name":"Admin"}'), ($2, '{"display_name":"Aigerim","grade":"7","preferred_language":"ru"}'),
  ($3, '{"display_name":"Dana","grade":"7"}')`, [ADMIN, S1, S2]);
await db.query(`update public.profiles set role='admin' where id=$1`, [ADMIN]);
const s1p = await one(`select * from profiles where id=$1`, [S1]);
ok(s1p.role === 'student' && s1p.grade === 7 && s1p.preferred_language === 'ru', 'new user gets student profile with grade and language');

// teacher invite → teacher registration
const code = await as(ADMIN, async () => (await one(`select public.create_teacher_invite('test') c`)).c);
ok(/^T-/.test(code), 'admin creates teacher invite');
ok(await as(S1, () => fails(() => db.query(`select public.create_teacher_invite()`))), 'student cannot create invites');
await db.query(`insert into auth.users(id, raw_user_meta_data) values ($1, $2)`, [TEACHER, { display_name: 'Teacher', teacher_invite: code }]);
ok((await one(`select role from profiles where id=$1`, [TEACHER])).role === 'teacher', 'registration with invite code creates teacher');
await db.query(`insert into auth.users(id, raw_user_meta_data) values ('00000000-0000-0000-0000-0000000000cc', $1)`, [{ teacher_invite: code }]);
ok((await one(`select role from profiles where id='00000000-0000-0000-0000-0000000000cc'`)).role === 'student', 'invite code cannot be reused');

// role protection
ok(await as(S1, () => fails(() => db.query(`update profiles set role='admin' where id=$1`, [S1]))), 'student cannot promote self');
await as(S1, () => db.query(`update profiles set display_name='Aika', grade=8 where id=$1`, [S1]));
ok((await one(`select display_name, grade from profiles where id=$1`, [S1])).display_name === 'Aika', 'student can edit own profile');
await db.query(`update profiles set grade=7 where id=$1`, [S1]);

// catalogue
const subjects = await as(S1, () => all(`select slug from subjects order by order_index`));
ok(subjects.length === 5, 'five subjects visible');
const math = await one(`select id from subjects where slug='math'`);
const qs = await as(S1, () => all(`select id, question_type from questions where subject_id=$1 and grade=7 and status='published'`, [math.id]));
ok(qs.filter((x) => true).length >= 6, 'grade 7 math has published questions');
ok((await as(S1, () => all(`select * from question_keys`))).length === 0, 'students cannot read answer keys');
ok((await as(TEACHER, () => all(`select * from question_keys`))).length >= 150, 'teachers can read answer keys');

// class & join
const cls = await as(TEACHER, () => one(`insert into classes(teacher_id, title, grade) values ($1, '7 П', 7) returning id, join_code`, [TEACHER]));
ok(cls.join_code.length === 6, 'class gets a join code');
await as(S1, () => db.query(`select public.join_class($1)`, [cls.join_code.toLowerCase()]));
ok((await as(TEACHER, () => all(`select * from class_members where class_id=$1`, [cls.id]))).length === 1, 'student joins class by code');
ok((await as(TEACHER, () => all(`select id from profiles where role='student'`))).length === 1, 'teacher sees only own students');
ok((await as(S2, () => all(`select id from profiles`))).length === 1, 'student sees only own profile');
ok(await as(TEACHER, () => fails(() => db.query(`select public.join_class($1)`, [cls.join_code]))), 'teacher cannot join as student');

// diagnostic attempt
const keyRows = await all(`select q.id, q.question_type, k.correct_answer, q.topic_id from questions q join question_keys k on k.question_id=q.id where q.subject_id=$1 and q.grade=7 and q.is_demo and 'demo' = any(q.tags)`, [math.id]);
const ids = keyRows.map((r) => r.id);
const att = await as(S1, () => one(`select public.start_attempt($1, 'diagnostic', $2::uuid[]) id`, [math.id, ids]));
ok(!!att.id, 'diagnostic attempt started');
ok(await as(S1, () => fails(() => db.query(`update attempts set score=99 where id=$1`, [att.id]))) ||
   (await one(`select score from attempts where id=$1`, [att.id])).score === null, 'student cannot write own score');
let correctCount = 0;
for (const [i, r] of keyRows.entries()) {
  const right = i % 3 !== 0; // answer 2 of every 3 correctly
  let ans = r.correct_answer;
  if (r.question_type === 'fill_blank' || r.question_type === 'short_answer') ans = { text: right ? r.correct_answer.accepted[0] : 'zzz' };
  else if (!right) ans = { value: 'nope', values: [], order: [], pairs: {} };
  const res = await as(S1, () => one(`select public.submit_answer($1, $2, $3, 10) r`, [att.id, r.id, ans]));
  if (res.r.is_correct) correctCount++;
  ok(res.r.is_correct === right, `graded ${r.question_type} (${right ? 'correct' : 'wrong'})`);
}
// re-submitting a different answer must not change grading
const first = keyRows[0];
const again = await as(S1, () => one(`select public.submit_answer($1, $2, $3) r`, [att.id, first.id, first.correct_answer]));
ok(again.r.is_correct === false, 'answer cannot be changed after submission');
ok(await as(S2, () => fails(() => db.query(`select public.submit_answer($1, $2, '{}')`, [att.id, first.id]))), 'other student cannot answer my attempt');

const fin = await as(S1, () => one(`select public.finish_attempt($1) r`, [att.id]));
ok(fin.r.score === correctCount && fin.r.total === 6, `finish_attempt scores ${fin.r.score}/${fin.r.total}`);
const diag = await as(S1, () => one(`select * from diagnostic_tests where student_id=$1`, [S1]));
ok(diag && diag.topic_results.length === 3, 'diagnostic report with per-topic results');
ok(diag.category_results.length > 0, 'diagnostic report with skill categories');
const path = await as(S1, () => all(`select * from learning_paths where student_id=$1 order by sequence_order`, [S1]));
const g7 = (await one(`select count(*)::int n from topics where subject_id=$1 and grade=7 and is_published`, [math.id])).n;
ok(path.length === g7 && g7 === 11 && path.filter((p) => p.status === 'current').length === 1, `learning path covers all ${g7} grade-7 topics with one current topic`);
const prog = await as(S1, () => all(`select * from learning_progress where student_id=$1`, [S1]));
ok(prog.length === 3 && prog.every((p) => p.status !== 'mastered'), 'mastery not granted from a single attempt');
const xp = await as(S1, () => one(`select * from student_xp where student_id=$1`, [S1]));
ok(xp.total_xp === correctCount * 10 + 20, `XP awarded (${xp.total_xp})`);
ok((await as(TEACHER, () => all(`select * from attempts where student_id=$1`, [S1]))).length === 1, 'teacher sees student attempt');
ok((await as(S2, () => all(`select * from attempts`))).length === 0, 'other students cannot see attempts');

// practice until mastery on one topic
const topic = keyRows[1].topic_id;
const tq = keyRows.filter((r) => r.topic_id === topic);
for (let round = 0; round < 4; round++) {
  const a = await as(S1, () => one(`select public.start_attempt($1, 'practice', $2::uuid[], $3) id`, [math.id, tq.map((r) => r.id), topic]));
  for (const r of tq) {
    const ans = r.question_type === 'fill_blank' || r.question_type === 'short_answer' ? { text: r.correct_answer.accepted[0] } : r.correct_answer;
    await as(S1, () => db.query(`select public.submit_answer($1, $2, $3)`, [a.id, r.id, ans]));
  }
  await as(S1, () => db.query(`select public.finish_attempt($1)`, [a.id]));
}
const tp = await one(`select * from learning_progress where student_id=$1 and topic_id=$2`, [S1, topic]);
ok(tp.status === 'mastered', `topic mastered after repeated success (${tp.mastery_score}% over ${tp.total_answers} answers)`);

// assignment
const asg = await as(TEACHER, () => one(`insert into assignments(teacher_id, class_id, subject_id, title, question_ids) values ($1,$2,$3,'HW',$4::uuid[]) returning id`, [TEACHER, cls.id, math.id, ids.slice(0, 3)]));
ok((await as(S1, () => all(`select * from assignments`))).length === 1, 'class member sees assignment');
ok((await as(S2, () => all(`select * from assignments`))).length === 0, 'non-member does not see assignment');
const aa = await as(S1, () => one(`select public.start_attempt($1, 'assignment', '{}'::uuid[], null, $2) id`, [math.id, asg.id]));
await as(S1, () => db.query(`select public.finish_attempt($1)`, [aa.id]));
const sub = await as(TEACHER, () => one(`select * from assignment_submissions where assignment_id=$1`, [asg.id]));
ok(sub && sub.total_score === 3, 'assignment submission recorded');
await as(TEACHER, () => db.query(`update assignment_submissions set teacher_feedback='Жақсы!', status='reviewed' where id=$1`, [sub.id]));
ok((await as(S1, () => one(`select teacher_feedback from assignment_submissions where id=$1`, [sub.id]))).teacher_feedback === 'Жақсы!', 'teacher feedback visible to student');
ok(await as(S1, () => fails(() => db.query(`select public.start_attempt($1, 'assignment', '{}'::uuid[], null, $2)`, [math.id, asg.id]))), 'assignment cannot be submitted twice');

// teacher question bank
const nq = await as(TEACHER, () => one(`insert into questions(subject_id, grade, question_type, question_text_kz, created_by) values ($1, 7, 'single', 'Test?', $2) returning id`, [math.id, TEACHER]));
await as(TEACHER, () => db.query(`insert into question_keys values ($1, '{"value":"a"}')`, [nq.id]));
ok((await as(S1, () => all(`select id from questions where id=$1`, [nq.id]))).length === 0, 'draft question hidden from students');
await as(TEACHER, () => db.query(`update questions set status='published' where id=$1`, [nq.id]));
ok((await as(S1, () => all(`select id from questions where id=$1`, [nq.id]))).length === 1, 'published question visible to students');

// settings
ok(await as(TEACHER, () => fails(async () => { const r = await db.query(`update platform_settings set value='{}' where key='mastery'`); if (!r.affectedRows) throw new Error('none'); })), 'teacher cannot change global settings');
await as(TEACHER, () => db.query(`update classes set mastery_threshold=90 where id=$1`, [cls.id]));
ok((await one(`select public.mastery_settings($1) m`, [S1])).m.threshold === 90, 'class-level mastery threshold overrides global');
ok((await as(ADMIN, () => all(`select id from profiles`))).length >= 4, 'admin sees all users');
await as(ADMIN, () => db.query(`update profiles set role='teacher' where id=$1`, [S2]));
ok((await one(`select role from profiles where id=$1`, [S2])).role === 'teacher', 'admin can change roles');


// every demo question must be gradable with its own key (checks all answer formats)
const S3 = '00000000-0000-0000-0000-000000000003';
await db.query(`insert into auth.users(id, raw_user_meta_data) values ($1, '{"grade":"9"}')`, [S3]);
const allQ = await all(`select q.id, q.subject_id, q.question_type, k.correct_answer from questions q join question_keys k on k.question_id=q.id where q.is_demo and 'demo' = any(q.tags)`);
const bySubject = {};
for (const r of allQ) (bySubject[r.subject_id] ||= []).push(r);
let allRight = 0; const types = new Set();
for (const [sid, list] of Object.entries(bySubject)) {
  const a = await as(S3, () => one(`select public.start_attempt($1, 'practice', $2::uuid[]) id`, [sid, list.map((r) => r.id)]));
  for (const r of list) {
    const ans = r.question_type === 'fill_blank' || r.question_type === 'short_answer' ? { text: ' ' + r.correct_answer.accepted[0].toUpperCase() + ' ' } : r.correct_answer;
    const res = await as(S3, () => one(`select public.submit_answer($1, $2, $3) r`, [a.id, r.id, ans]));
    if (res.r.is_correct) allRight++; else console.error('  not graded correct:', r.id, r.question_type);
    types.add(r.question_type);
  }
}
ok(allRight === 150, `all 150 demo questions grade correctly with their keys (types: ${[...types].join(', ')})`);

// practice bank (008): every key is gradable, a wrong choice is rejected, 15+ questions per topic
const bank = await all(`select q.id, q.subject_id, q.question_type, q.options, k.correct_answer from questions q join question_keys k on k.question_id=q.id where 'practice-bank' = any(q.tags)`);
let bankOk = 0, wrongOk = 0, wrongTried = 0;
const bankBySubject = {};
for (const r of bank) (bankBySubject[r.subject_id] ||= []).push(r);
for (const [sid, list] of Object.entries(bankBySubject)) {
  for (let i = 0; i < list.length; i += 50) {
    const chunk = list.slice(i, i + 50);
    const a = await as(S3, () => one(`select public.start_attempt($1, 'practice', $2::uuid[]) id`, [sid, chunk.map((r) => r.id)]));
    for (const r of chunk) {
      const right = r.question_type === 'fill_blank' ? { text: r.correct_answer.accepted[0] } : r.correct_answer;
      const res = await as(S3, () => one(`select public.submit_answer($1, $2, $3) r`, [a.id, r.id, right]));
      if (res.r.is_correct) bankOk++; else console.error('  bank key not graded correct:', r.id);
    }
    // a second attempt answers single-choice questions wrongly
    const singles = chunk.filter((r) => r.question_type === 'single');
    if (singles.length) {
      const b = await as(S3, () => one(`select public.start_attempt($1, 'practice', $2::uuid[]) id`, [sid, singles.map((r) => r.id)]));
      for (const r of singles) {
        const wrong = r.options.find((o) => o.id !== r.correct_answer.value);
        const res = await as(S3, () => one(`select public.submit_answer($1, $2, $3) r`, [b.id, r.id, { value: wrong.id }]));
        wrongTried++; if (!res.r.is_correct) wrongOk++;
      }
    }
  }
}
ok(bank.length > 0 && bankOk === bank.length, `practice bank: all ${bank.length} questions grade correctly with their keys`);
ok(wrongOk === wrongTried, `practice bank: a wrong option is rejected in all ${wrongTried} single-choice questions`);
const thin = await all(`select s.slug, t.code, count(q.id)::int n from topics t join subjects s on s.id=t.subject_id left join questions q on q.topic_id=t.id and q.status='published'
  where t.is_published and s.slug in (select distinct s2.slug from questions q2 join subjects s2 on s2.id=q2.subject_id where 'practice-bank' = any(q2.tags)) group by 1,2 having count(q.id) < 15`);
ok(thin.length === 0, `practice bank: every topic of the covered subjects has 15+ published questions${thin.length ? ' — short: ' + thin.map((r) => r.code + '(' + r.n + ')').join(' ') : ''}`);
const noLesson = await all(`select t.code from topics t where t.is_published and not exists (select 1 from lessons l where l.topic_id=t.id and l.is_published)`);
ok(noLesson.length === 0, `every published topic has a published lesson${noLesson.length ? ' — missing: ' + noLesson.map((r) => r.code).join(' ') : ''}`);
const mult = allQ.find((r) => r.question_type === 'multiple');
const a2 = await as(S3, () => one(`select public.start_attempt($1, 'practice', $2::uuid[]) id`, [mult.subject_id, [mult.id]]));
const reversed = { values: [...mult.correct_answer.values].reverse() };
ok((await as(S3, () => one(`select public.submit_answer($1, $2, $3) r`, [a2.id, mult.id, reversed]))).r.is_correct, 'multiple-select ignores order of choices');

// olympiad papers: every published question has a key that points to one of its options
const oly = await all(`select q.id, q.options, q.status, k.correct_answer from questions q left join question_keys k on k.question_id=q.id where 'olymp-2025' = any(q.tags)`);
const pub = oly.filter((r) => r.status === 'published');
ok(oly.length === 570, `570 olympiad questions imported (${pub.length} published, ${oly.length - pub.length} waiting for keys)`);
ok(pub.every((r) => r.correct_answer && r.options.some((o) => o.id === r.correct_answer.value)), 'every published olympiad key matches an option');
ok(oly.filter((r) => r.status === 'draft').every((r) => !r.correct_answer), 'drafts are exactly the questions without keys');
const sets = await all(`select t as set, sum(substring(p from 8)::int)::int pts from questions q, unnest(q.tags) t, unnest(q.tags) p where 'olymp-2025' = any(q.tags) and q.status='published' and t ~ '^[a-z]+_[0-9]$' and p like 'points-%' group by t`);
ok(sets.every((r) => r.pts === 50), `each published paper is worth 50 points (${sets.length} papers)`);
// ---- topic catalogue (007)
const cat = await all(`select s.slug, t.grade, count(*)::int n from topics t join subjects s on s.id=t.subject_id where t.is_published and coalesce(t.code, '') not like 'e_-oe-%' group by 1,2 order by 1,2`);
const per = Object.fromEntries(cat.map((r) => [`${r.slug}${r.grade}`, r.n]));
ok(per.math5 === 11 && per.english5 === 16 && per.kazakh5 === 15 && per.history5 === 8 && per.biology9 === 11 && cat.reduce((a, r) => a + r.n, 0) === 283, 'catalogue: 283 published topics, grade counts as in the TZ');
ok((await one(`select count(*)::int n from topics where is_published and (code is null or description_kz is null or description_ru is null or description_en is null)`)).n === 0, 'every published topic has a code and descriptions in kz/ru/en');
ok((await one(`select count(*)::int n from questions q join topics t on t.id=q.topic_id where not t.is_published`)).n === 0, 'no question is left on a hidden topic');
ok((await one(`select count(*)::int n from questions where is_demo and 'demo' = any(tags)`)).n === 150, 'all 150 demo questions kept after the catalogue migration');
const bioL = await all(`select t.code, count(*)::int n from lessons l join topics t on t.id=l.topic_id join subjects s on s.id=t.subject_id where s.slug='biology' and l.is_published group by 1`);
ok(bioL.length === 49 && bioL.every((r) => r.n === 1), 'every biology topic has exactly one published structured lesson');
await db.exec(`set role anon; select set_config('request.jwt.claim.sub', '', false);`);
const guest = await all(`select l.id from lessons l join topics t on t.id=l.topic_id where t.code='b6-cell'`);
const guestQ = await all(`select id from question_keys limit 1`).catch(() => null);
await db.exec(`reset role;`);
ok(guest.length === 1, 'a guest can read a published lesson on a public topic page');
ok(!guestQ || guestQ.length === 0, 'a guest still cannot read answer keys');

// AI mentor: usage, limit, privacy, pause during tests, lesson context
const M1 = '00000000-0000-0000-0000-0000000000e1';
await db.query(`insert into auth.users(id, raw_user_meta_data) values ($1, '{"grade":"7"}')`, [M1]);
const mu = await as(M1, () => one(`select public.mentor_usage() r`));
ok(mu.r.enabled === true && mu.r.daily_limit === 30 && mu.r.used_today === 0 && mu.r.blocked === false, 'mentor: default limit 30 a day, nothing used yet');
ok(await as(M1, () => fails(() => one(`select public.mentor_usage($1) r`, [S1]))), 'mentor: a student cannot read another student’s usage');
ok(await as(M1, () => fails(() => one(`select public.mentor_save($1,'math',null,'q','a') r`, [M1]))), 'mentor: a student cannot write mentor messages directly (only the server can)');
ok(await as(M1, () => fails(() => db.query(`insert into mentor_messages(user_id, subject_slug, role, content) values ($1,'math','user','x')`, [M1]))), 'mentor: no direct inserts into mentor_messages');
const kTopic = await one(`select id from topics where code='h7-khanate'`);
const ctx = await as(M1, () => one(`select public.mentor_context($1,'history',$2,'ru') r`, [M1, kTopic.id]));
ok(ctx.r.grade === 7 && ctx.r.topic_title.includes('Казахского ханства') && ctx.r.lesson.includes('1465'), 'mentor: context has the grade, topic title and its lesson in the chosen language');
const noTopic = await as(M1, () => one(`select public.mentor_context($1,'biology',null,'kk') r`, [M1]));
ok(noTopic.r.subject_name && noTopic.r.topic_title === null && noTopic.r.lesson === null, 'mentor: a question without a chosen topic works (subject only)');
ok(ctx.r.practice?.text && ctx.r.practice.options.length >= 2 && !JSON.stringify(ctx.r.practice).match(/correct|value|accepted/), 'mentor: context offers a practice question without its answer key');
await db.query(`update platform_settings set value='{"enabled": true, "daily_limit": 2}' where key='mentor'`);
await one(`select public.mentor_save($1,'history',$2,'Когда?','Подсказка…') r`, [M1, kTopic.id]);
const u2 = await one(`select public.mentor_save($1,'history',$2,'Кто?','Подсказка…', true) r`, [M1, kTopic.id]);
ok(u2.r.school_ai_used_today === 1 && u2.r.school_ai_daily_limit === 80, 'mentor: AI answers count towards the school-wide free quota, lesson-helper answers do not');
ok(u2.r.used_today === 2 && await fails(() => one(`select public.mentor_save($1,'history',null,'Ещё?','…') r`, [M1])), 'mentor: the daily limit is enforced on the server');
const mine = await as(M1, () => all(`select role from mentor_messages where user_id=$1 order by created_at`, [M1]));
const theirs = await as(S1, () => all(`select id from mentor_messages where user_id=$1`, [M1]));
ok(mine.length === 4 && mine[0].role === 'user' && mine[1].role === 'assistant' && theirs.length === 0, 'mentor: a student reads only their own conversation');
const hist = await one(`select id from subjects where slug='history'`);
const hq = await one(`select id from questions where topic_id=$1 and status='published' limit 1`, [kTopic.id]);
const matt = await one(`insert into attempts(student_id, subject_id, test_type, question_ids) values ($1,$2,'topic_challenge',$3::uuid[]) returning id`, [M1, hist.id, [hq.id]]);
ok((await as(M1, () => one(`select public.mentor_usage() r`))).r.blocked === false, 'mentor: an opened but untouched (abandoned) challenge does not block the mentor');
await db.query(`insert into student_answers(attempt_id, question_id, answer, is_correct) values ($1,$2,'{}',false)`, [matt.id, hq.id]);
ok((await as(M1, () => one(`select public.mentor_usage() r`))).r.blocked === true, 'mentor: paused while the student is answering a topic challenge');
await db.query(`update platform_settings set value='{"enabled": true, "daily_limit": 30}' where key='mentor'`);

// unfinished attempts: discarded when left empty, closed automatically when stale
const A1 = '00000000-0000-0000-0000-0000000000f1';
await db.query(`insert into auth.users(id, raw_user_meta_data) values ($1, '{"grade":"7"}')`, [A1]);
const aq = (await all(`select id from questions where topic_id=$1 and status='published' order by id limit 3`, [kTopic.id])).map((r) => r.id);
const startA = () => as(A1, async () => (await one(`select public.start_attempt($1,'olympiad_challenge',$2::uuid[]) id`, [hist.id, aq])).id);
const e1 = await startA();
ok(await as(S1, async () => (await one(`select public.discard_attempt($1) r`, [e1])).r) === false, 'attempts: another student cannot discard my attempt');
ok(await as(A1, async () => (await one(`select public.discard_attempt($1) r`, [e1])).r) === true
   && !(await one(`select 1 x from attempts where id=$1`, [e1])), 'attempts: a test left without answers is removed');
const e2 = await startA();
await as(A1, () => db.query(`select public.submit_answer($1,$2,'{"value":"zzz"}'::jsonb, 30)`, [e2, aq[0]]));
ok(await as(A1, async () => (await one(`select public.discard_attempt($1) r`, [e2])).r) === false, 'attempts: an attempt with answers is never discarded');
const e3 = await startA(); // empty, will go stale
await db.query(`update attempts set started_at = now() - interval '5 hours' where id = any($1::uuid[])`, [[e2, e3]]);
await db.query(`update student_answers set created_at = now() - interval '4 hours' where attempt_id=$1`, [e2]);
const xpBefore = (await one(`select coalesce((select total_xp from student_xp where student_id=$1),0) x`, [A1])).x;
const e4 = await startA(); // starting something new closes the stale ones
const c2 = await one(`select completed_at, score, total_score, time_spent from attempts where id=$1`, [e2]);
ok(c2.completed_at && c2.total_score === 3 && c2.time_spent === 30 && new Date(c2.completed_at) < new Date(Date.now() - 3.5 * 3600e3),
   'attempts: a stale attempt with answers is scored (unanswered = wrong) and dated to its last answer');
ok(!(await one(`select 1 x from attempts where id=$1`, [e3])), 'attempts: a stale empty attempt is removed');
ok((await one(`select completed_at from attempts where id=$1`, [e4])).completed_at === null
   && (await one(`select total_xp x from student_xp where student_id=$1`, [A1])).x > xpBefore, 'attempts: the new attempt stays open; answered work still earns XP');
const sasg = await one(`insert into attempts(student_id, subject_id, test_type, question_ids, started_at) values ($1,$2,'assignment',$3::uuid[], now() - interval '5 hours') returning id`, [A1, hist.id, aq]);
await db.query(`insert into student_answers(attempt_id, question_id, answer, is_correct, created_at) values ($1,$2,'{}',true, now() - interval '4 hours')`, [sasg.id, aq[0]]);
await startA();
ok((await one(`select completed_at from attempts where id=$1`, [sasg.id])).completed_at === null, 'attempts: teacher assignments are never closed automatically');

// word flashcards (012) and the OLYMP ENGLISH content (013)
const V1 = '00000000-0000-0000-0000-0000000000c1';
const V2 = '00000000-0000-0000-0000-0000000000c2';
await db.query(`insert into auth.users(id, raw_user_meta_data) values ($1, '{"grade":"6"}'), ($2, '{"grade":"6"}')`, [V1, V2]);
const vc = await one(`select (select count(*)::int from vocab_decks) d, (select count(*)::int from vocab_cards) c, (select count(*)::int from vocab_cards where translation_ru is null or translation_kz is null) noTr`);
ok(vc.d === 22 && vc.c === 132 && vc.notr === 0, 'flashcards: 22 decks and 132 words from OLYMP ENGLISH, each with Kazakh and Russian translation');
const card = (await one(`select id from vocab_cards where word = 'eagle'`)).id;
await db.exec(`set role anon; select set_config('request.jwt.claim.sub', '', false);`);
const anonDecks = (await one(`select count(*)::int n from vocab_decks`)).n;
const anonRev = await fails(() => db.query(`select public.vocab_review($1, true)`, [card]));
await db.exec(`reset role;`);
ok(anonDecks === 22 && anonRev, 'flashcards: guests can read the decks but cannot save answers');
const r1 = await as(V1, () => one(`select public.vocab_review($1, true) r`, [card]));
const r2 = await as(V1, () => one(`select public.vocab_review($1, true) r`, [card]));
ok(r1.r.box === 1 && r2.r.box === 2 && r1.r.xp === 1, 'flashcards: "I knew it" moves the word up a box and gives 1 XP');
const r3 = await as(V1, () => one(`select public.vocab_review($1, false) r`, [card]));
const rv = await one(`select box, lapse_count, review_count, next_review_at < now() + interval '15 minutes' soon from vocab_reviews where student_id=$1 and card_id=$2`, [V1, card]);
ok(r3.r.box === 0 && rv.lapse_count === 1 && rv.review_count === 3 && rv.soon, 'flashcards: "I didn\'t know" brings the word back within minutes');
ok((await as(V2, () => one(`select count(*)::int n from vocab_reviews`))).n === 0, 'flashcards: a student sees only their own progress');
ok(await as(V1, () => fails(() => db.query(`insert into vocab_reviews(student_id, card_id, box) values ($1, $2, 5)`, [V1, card]))), 'flashcards: progress can only be written through vocab_review()');
ok(await as(V1, () => fails(() => db.query(`insert into vocab_cards(deck_id, word) select deck_id, 'hack' from vocab_cards limit 1`))), 'flashcards: students cannot add cards');
const many = (await all(`select id from vocab_cards where word <> 'eagle' limit 60`)).map((x) => x.id);
for (const c of many) await as(V1, () => db.query(`select public.vocab_review($1, true)`, [c]));
ok((await one(`select coalesce(sum(amount),0)::int x from xp_events where student_id=$1 and reason='vocabulary'`, [V1])).x === 40, 'flashcards: at most 40 XP a day from words');
const oe = await one(`select count(*)::int n, count(*) filter (where status='published')::int pub,
  count(*) filter (where not exists (select 1 from question_keys k where k.question_id = q.id))::int nokey from questions q where 'olymp-english' = any(tags)`);
ok(oe.n === 136 && oe.pub === 136 && oe.nokey === 0, 'OLYMP ENGLISH: 136 questions moved in, published, each with an answer key');
const oeT = await one(`select count(*)::int n, count(*) filter (where not exists (select 1 from lessons l where l.topic_id = t.id))::int nolesson from topics t where code like 'e_-oe-%'`);
ok(oeT.n === 8 && oeT.nolesson === 0, 'OLYMP ENGLISH: 8 new topics for grades 6–7, each with its lesson');
const oeQ = await one(`select q.grade = t.grade ok from questions q join topics t on t.id = q.topic_id where 'olymp-english' = any(q.tags) and q.grade <> t.grade limit 1`);
ok(!oeQ, 'OLYMP ENGLISH: every question sits in a topic of its own grade');
const fb = await one(`select id from questions where 'olymp-english' = any(tags) and question_type='fill_blank' and question_text_en like '%(buy)%'`);
const fbOk = await one(`select public.grade_answer('fill_blank', (select correct_answer from question_keys where question_id=$1), '{"text":" Bought "}'::jsonb) r`, [fb.id]);
ok(fbOk.r === true, 'OLYMP ENGLISH: typed answers are checked (case and spaces ignored)');

console.log(`\n${pass} checks passed${process.exitCode ? ' — SOME FAILED' : ''}`);
