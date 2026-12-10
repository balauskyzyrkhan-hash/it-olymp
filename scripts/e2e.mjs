// End-to-end test: the real built app in Chrome, talking to the real SQL schema
// (PGlite) through a tiny in-test emulation of the Supabase REST/Auth API.
// Run: npm run test:e2e   (needs Google Chrome; set CHROME_PATH if not /usr/bin/google-chrome)
import { PGlite } from '@electric-sql/pglite';
import { chromium } from 'playwright-core';
import { readFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join, extname } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = process.env.E2E_DIST ?? '/tmp/dist-e2e';
const SHOTS = process.env.E2E_SHOTS ?? '/tmp/e2e-shots';
const API = 'https://e2e.supabase.co';
const APP = 'http://app.test';
mkdirSync(SHOTS, { recursive: true });

// ------------------------------------------------------------------ database
const db = new PGlite();
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text unique, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;`);
for (const f of readdirSync(join(ROOT, 'supabase/migrations')).filter((x) => x.endsWith('.sql') && !['005_storage.sql', '006_olympiad_2025.sql'].includes(x)).sort()) await db.exec(readFileSync(join(ROOT, 'supabase/migrations', f), 'utf8'));
await db.exec(`grant usage on schema public to anon, authenticated; grant all on all tables in schema public to anon, authenticated;
  grant execute on all functions in schema public to anon, authenticated; revoke execute on function public.award_achievement(uuid, text) from anon, authenticated;`);

let queue = Promise.resolve();
const serial = (fn) => { const p = queue.then(fn, fn); queue = p.catch(() => {}); return p; };
async function asUser(uid, fn) {
  return serial(async () => {
    await db.exec(`set role ${uid ? 'authenticated' : 'anon'}; select set_config('request.jwt.claim.sub', '${uid ?? ''}', false);`);
    try { return await fn(); } finally { await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`); }
  });
}

// ------------------------------------------------------------------ auth emulation
const passwords = new Map(); // email → { id, password }
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function session(id, email, meta) {
  const now = Math.floor(Date.now() / 1000);
  const token = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: id, email, role: 'authenticated', aud: 'authenticated', exp: now + 3600 })}.sig`;
  const user = { id, email, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: meta ?? {}, created_at: new Date().toISOString() };
  return { access_token: token, token_type: 'bearer', expires_in: 3600, expires_at: now + 3600, refresh_token: 'r-' + id, user };
}
const uidFrom = (h) => { const t = (h['authorization'] ?? '').replace('Bearer ', '').split('.')[1]; try { return JSON.parse(Buffer.from(t, 'base64url')).sub; } catch { return null; } };
export async function createUser(email, password, meta) {
  const id = randomUUID();
  await serial(() => db.query('insert into auth.users(id, email, raw_user_meta_data) values ($1,$2,$3)', [id, email, meta]));
  passwords.set(email, { id, password, meta });
  return id;
}

// ------------------------------------------------------------------ REST emulation (subset of PostgREST used by the app)
const ident = (s) => { if (!/^[a-z_][a-z0-9_]*$/.test(s)) throw new Error('bad identifier ' + s); return s; };
function where(params, values) {
  const conds = [];
  for (const [k, v] of params) {
    if (['select', 'order', 'limit', 'on_conflict', 'columns'].includes(k)) continue;
    if (k === 'or') {
      const parts = v.replace(/^\(|\)$/g, '').split(',').map((p) => { const [c, op, ...rest] = p.split('.'); values.push(rest.join('.').replace(/\*/g, '%')); return `${ident(c)}::text ilike $${values.length}`; });
      conds.push(`(${parts.join(' or ')})`); continue;
    }
    const col = ident(k);
    const [op, ...rest] = v.split('.'); const val = rest.join('.');
    if (op === 'eq') { values.push(val); conds.push(`${col}::text = $${values.length}`); }
    else if (op === 'gte') { values.push(val); conds.push(`${col} >= $${values.length}`); }
    else if (op === 'in') { values.push(val.replace(/^\(|\)$/g, '').split(',').map((x) => x.replace(/^"|"$/g, ''))); conds.push(`${col}::text = any($${values.length}::text[])`); }
    else if (op === 'cs') { values.push(val.replace(/^\{|\}$/g, '').split(',').map((x) => x.replace(/^"|"$/g, ''))); conds.push(`${col} @> $${values.length}::text[]`); }
    else if (op === 'is') conds.push(`${col} is ${val === 'null' ? 'null' : val}`);
    else if (op === 'not' && rest[0] === 'is') conds.push(`${col} is not ${rest[1] === 'null' ? 'null' : rest[1]}`);
    else throw new Error('unsupported filter ' + k + '=' + v);
  }
  return conds.length ? ' where ' + conds.join(' and ') : '';
}
const orderBy = (params) => { const o = params.getAll('order'); return o.length ? ' order by ' + o.flatMap((x) => x.split(',')).map((x) => { const [c, d] = x.split('.'); return `${ident(c)} ${d === 'desc' ? 'desc' : 'asc'}`; }).join(', ') : ''; };
async function pk(table) {
  const r = await db.query(`select a.attname from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey) where i.indrelid = $1::regclass and i.indisprimary`, ['public.' + table]);
  return r.rows.map((x) => x.attname);
}

async function rest(method, url, headers, body) {
  const uid = uidFrom(headers);
  const u = new URL(url); const path = u.pathname.replace('/rest/v1/', '');
  if (path.startsWith('rpc/')) {
    const fn = ident(path.slice(4)); const args = body ? JSON.parse(body) : {};
    const keys = Object.keys(args).map(ident);
    const r = await asUser(uid, () => db.query(`select public.${fn}(${keys.map((k, i) => `${k} => $${i + 1}`).join(', ')}) as r`, keys.map((k) => (args[k] !== null && typeof args[k] === 'object' && !Array.isArray(args[k]) ? JSON.stringify(args[k]) : args[k]))));
    return { status: 200, json: r.rows[0]?.r ?? null };
  }
  const table = ident(path); const params = u.searchParams; const values = [];
  const select = params.get('select') ?? '*';
  const embed = select.match(/(\w+)\(\*\)/)?.[1];
  const prefer = headers['prefer'] ?? '';
  const wantObject = (headers['accept'] ?? '').includes('vnd.pgrst.object');
  let rows;
  if (method === 'GET' || method === 'HEAD') {
    const lim = params.get('limit');
    rows = (await asUser(uid, () => db.query(`select * from public.${table}${where(params, values)}${orderBy(params)}${lim ? ` limit ${Number(lim)}` : ''}`, values))).rows;
    if (embed) for (const r of rows) r[embed] = (await asUser(uid, () => db.query(`select * from public.${ident(embed)} where id = $1`, [r[embed.replace(/es$|s$/, '') + '_id']]))).rows[0] ?? null;
  } else if (method === 'POST') {
    const items = [].concat(JSON.parse(body));
    rows = [];
    for (const it of items) {
      const cols = Object.keys(it).map(ident);
      let sql = `insert into public.${table} (${cols.join(',')}) select ${cols.join(',')} from jsonb_populate_record(null::public.${table}, $1::jsonb)`;
      if (prefer.includes('resolution=merge-duplicates')) {
        const target = params.get('on_conflict')?.split(',').map(ident) ?? await serial(() => pk(table));
        const upd = cols.filter((c) => !target.includes(c));
        sql += ` on conflict (${target.join(',')}) do ${upd.length ? `update set ${upd.map((c) => `${c} = excluded.${c}`).join(', ')}` : 'nothing'}`;
      }
      rows.push(...(await asUser(uid, () => db.query(sql + ' returning *', [JSON.stringify(it)]))).rows);
    }
  } else if (method === 'PATCH') {
    const it = JSON.parse(body); const cols = Object.keys(it).map(ident);
    values.push(JSON.stringify(it));
    rows = (await asUser(uid, () => db.query(`update public.${table} set (${cols.join(',')}) = (select ${cols.join(',')} from jsonb_populate_record(null::public.${table}, $1::jsonb))${where(params, values)} returning *`, values))).rows;
  } else if (method === 'DELETE') {
    rows = (await asUser(uid, () => db.query(`delete from public.${table}${where(params, values)} returning *`, values))).rows;
  }
  const extra = {};
  if (prefer.includes('count=exact')) extra['content-range'] = method === 'HEAD' ? `*/${rows.length}` : `0-${rows.length - 1}/${rows.length}`;
  if (wantObject) {
    if (rows.length !== 1) return { status: 406, json: { code: 'PGRST116', message: `JSON object requested, ${rows.length} rows returned`, details: null, hint: null } };
    return { status: 200, json: rows[0], headers: extra };
  }
  if (method !== 'GET' && method !== 'HEAD' && !prefer.includes('return=representation')) return { status: 204, json: null, headers: extra };
  return { status: 200, json: rows, headers: extra };
}

// ------------------------------------------------------------------ browser
const problems = [];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
async function newPage(viewport = { width: 1280, height: 860 }) {
  const ctx = await browser.newContext({ viewport, locale: 'kk-KZ' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon|fonts\.g|net::ERR_FAILED/.test(m.text())) problems.push(`console: ${m.text()}`); });
  await ctx.route('https://fonts.googleapis.com/**', (r) => r.abort());
  await ctx.route('https://fonts.gstatic.com/**', (r) => r.abort());
  await ctx.route(APP + '/**', async (r) => {
    let p = new URL(r.request().url()).pathname; if (p === '/' || !extname(p)) p = '/index.html';
    const f = join(DIST, p);
    if (!existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const type = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml' }[extname(f)] ?? 'application/octet-stream';
    return r.fulfill({ status: 200, body: readFileSync(f), contentType: type });
  });
  await ctx.route(API + '/**', async (r) => {
    const req = r.request(); const url = req.url(); const h = req.headers();
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': 'content-range' };
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    try {
      if (url.includes('/auth/v1/')) {
        const b = req.postData() ? JSON.parse(req.postData()) : {};
        if (url.includes('/signup')) {
          if (passwords.has(b.email)) return r.fulfill({ status: 422, headers: cors, json: { msg: 'User already registered', error_code: 'user_already_exists' } });
          const id = await createUser(b.email, b.password, b.data ?? {});
          return r.fulfill({ status: 200, headers: cors, json: session(id, b.email, b.data) });
        }
        if (url.includes('grant_type=password')) {
          const u = passwords.get(b.email);
          if (!u || u.password !== b.password) return r.fulfill({ status: 400, headers: cors, json: { error: 'invalid_grant', error_description: 'Invalid login credentials', msg: 'Invalid login credentials' } });
          return r.fulfill({ status: 200, headers: cors, json: session(u.id, b.email, u.meta) });
        }
        if (url.includes('/logout')) return r.fulfill({ status: 204, headers: cors });
        if (url.includes('/user')) { const id = uidFrom(h); const e = [...passwords.entries()].find(([, v]) => v.id === id); return r.fulfill({ status: 200, headers: cors, json: session(id, e?.[0]).user }); }
        return r.fulfill({ status: 404, headers: cors, json: {} });
      }
      const res = await rest(req.method(), url, h, req.postData());
      if (res.status >= 400) problems.push(`HTTP ${res.status} ${req.method()} ${url.replace(API, '')}: ${JSON.stringify(res.json)}`);
      return r.fulfill({ status: res.status, headers: { ...cors, ...(res.headers ?? {}) }, contentType: 'application/json', body: res.json === null && res.status === 204 ? '' : JSON.stringify(res.json) });
    } catch (e) {
      problems.push(`API error ${req.method()} ${url.replace(API, '')}: ${e.message}`);
      return r.fulfill({ status: 400, headers: cors, json: { message: e.message, code: e.code ?? 'XX000', details: null, hint: null } });
    }
  });
  return page;
}

let step = 0;
const ok = (msg) => console.log(`✓ ${++step}. ${msg}`);
const shot = (page, name) => page.screenshot({ path: join(SHOTS, `${String(step).padStart(2, '0')}-${name}.png`), fullPage: true });
const go = async (page, hash) => {
  const target = `${APP}/#${hash}`;
  if (page.url() === target) await page.reload(); else await page.goto(target);
  await page.waitForLoadState('networkidle');
};

async function answerAll(page, mode) {
  for (let i = 0; i < 40; i++) {
    if (await page.locator('text=/\\d+ \\/ \\d+ · \\d+%/').count()) break;
    const input = page.locator('main input[placeholder]').first();
    if (await input.count() && await input.isEditable()) await input.fill('7');
    const opts = page.locator('main [aria-pressed]');
    if (await opts.count()) await opts.first().click();
    const selects = page.locator('main select');
    for (let s = 0; s < await selects.count(); s++) await selects.nth(s).selectOption({ index: 1 });
    if (mode === 'learn') {
      const check = page.getByRole('button', { name: /Тексеру|Check|Проверить/ });
      if (await check.isEnabled()) await check.click();
      await page.waitForTimeout(150);
    }
    const finish = page.getByRole('button', { name: /^(Аяқтау|Finish|Завершить)$/ }).last();
    const next = page.getByRole('button', { name: /Келесі|Next|Далее/ }).last();
    if (await finish.count() && await finish.isVisible()) {
      await finish.click();
      const confirm = page.getByRole('dialog').getByRole('button', { name: /^(Аяқтау|Finish|Завершить)$/ });
      if (await confirm.count()) await confirm.click();
      await page.waitForTimeout(400);
    } else if (await next.count() && await next.isVisible()) { await next.click(); await page.waitForTimeout(100); }
  }
  await page.waitForSelector('text=/XP/');
}

try {
  // ---------------- public pages
  const pub = await newPage();
  await go(pub, '/'); await pub.waitForSelector('text=IT OLYMP');
  if (!(await pub.textContent('body')).includes('Білім ал')) throw new Error('Kazakh default not shown');
  ok('Landing page in Kazakh (default language)'); await shot(pub, 'landing-kk');
  await pub.getByRole('button', { name: 'РУС' }).first().click();
  await pub.waitForSelector('text=Учись. Практикуйся');
  ok('Language switch to Russian'); await shot(pub, 'landing-ru');
  const mobile = await newPage({ width: 390, height: 844 });
  await go(mobile, '/'); ok('Landing on mobile'); await shot(mobile, 'landing-mobile');

  // ---------------- teacher invite + admin
  const adminId = await createUser('admin@test.kz', 'password123', { display_name: 'Admin' });
  await serial(() => db.query(`update profiles set role='admin' where id=$1`, [adminId]));
  const invite = 'T-E2ETEST1';
  await serial(() => db.query(`insert into teacher_invites(code, created_by) values ($1, $2)`, [invite, adminId]));

  // ---------------- student registration → onboarding → dashboard
  const st = await newPage({ width: 390, height: 844 });
  await go(st, '/register?grade=7');
  await st.getByLabel(/Көрсетілетін аты/).fill('Айгерим');
  await st.getByLabel('E-mail').fill('aigerim@test.kz');
  await st.getByLabel('Құпиясөз').fill('password123');
  await st.locator('input[type=checkbox]').check();
  await st.getByRole('button', { name: 'Тіркелу' }).last().click();
  await st.waitForURL(/onboarding/); ok('Student registers with grade 7');
  await st.getByRole('button', { name: 'Бастадық!' }).click();
  await st.waitForSelector('text=Сәлем, Айгерим!'); await st.waitForLoadState('networkidle');
  ok('Onboarding → student dashboard'); await shot(st, 'student-dashboard-mobile');

  // ---------------- diagnostic
  await go(st, '/app/subjects/math'); await st.waitForSelector('text=MATH WORLD');
  ok('Subject overview'); await shot(st, 'subject-math');
  await st.getByRole('link', { name: /Диагностикадан өту/ }).first().click();
  await st.waitForSelector('text=/Сұрақ 1 \\//');
  await shot(st, 'diagnostic-question');
  await answerAll(st, 'test');
  ok('Diagnostic test finished'); await shot(st, 'diagnostic-result');
  const diag = await serial(() => db.query('select * from diagnostic_tests'));
  if (diag.rows.length !== 1) throw new Error('diagnostic not saved');
  ok(`Diagnostic saved in DB (${diag.rows[0].score}/${diag.rows[0].total_questions})`);
  await go(st, '/app/path/math'); await st.getByRole('heading', { name: 'OLYMP PATH' }).waitFor();
  ok('OLYMP PATH with learning map'); await shot(st, 'olymp-path');

  // ---------------- topic lesson + practice (learn mode)
  const topic = (await serial(() => db.query(`select t.id from topics t join subjects s on s.id=t.subject_id where s.slug='math' and t.grade=7 order by t.order_index limit 1`))).rows[0].id;
  await go(st, `/app/topics/${topic}`); await st.getByRole('button', { name: /Оқылды деп белгілеу/ }).click();
  await st.waitForSelector('text=/^Оқылды$/'); ok('Lesson marked as read'); await shot(st, 'topic-page');
  await go(st, `/app/quiz?type=practice&topic=${topic}`);
  await st.waitForSelector('text=/Сұрақ 1 \\//'); await answerAll(st, 'learn');
  ok('Topic practice with instant feedback'); await shot(st, 'practice-result');
  await go(st, '/app/progress'); await st.waitForLoadState('networkidle'); ok('Progress page with charts'); await shot(st, 'progress');
  await go(st, '/app/practice'); await st.waitForSelector('text=Олимпиада нұсқалары'); await shot(st, 'olympiad-variants');
  await go(st, '/app/quiz?type=variant&set=math_7'); await st.waitForSelector('text=/Сұрақ 1 \\//'); await shot(st, 'variant-math7-q1');
  await st.getByRole('button', { name: /Келесі/ }).click(); await st.waitForSelector('text=/Сұрақ 2 \\//');
  await go(st, '/app/quiz?type=variant&set=biology_7'); await st.waitForSelector('text=/Сұрақ 1 \\//'); await shot(st, 'variant-bio7-q1');
  await answerAll(st, 'test'); await st.waitForSelector('text=/Ұпай: 50 ішінен \\d+/');
  ok('Olympiad paper: full biology 7 variant with olympiad scoring (out of 50)'); await shot(st, 'variant-result');
  const openOly = (await serial(() => db.query(`select count(*)::int n from attempts a where a.test_type='olympiad_challenge' and a.completed_at is null`))).rows[0].n;
  if (openOly !== 0) throw new Error('left olympiad papers should not stay open, got ' + openOly);
  ok('A paper left without answers is not kept as an open attempt');

  // ---------------- redesign: subject worlds, labs, activities, simulator
  await go(st, '/app/subjects/biology?grade=6'); await st.waitForSelector('text=BIOLAB 3D'); await st.waitForSelector('text=Өсімдік жасушасы');
  const g6 = await st.locator('#topics li').count(); if (g6 !== 9) throw new Error('grade 6 biology should show 9 topics, got ' + g6);
  await st.getByPlaceholder('Тақырып іздеу…').fill('фотосинтез'); await st.waitForFunction(() => document.querySelectorAll('#topics li').length === 1);
  ok('Biology world: grade 6 shows its 9 topics; search filters them'); await shot(st, 'world-biology');
  await st.locator('#topics li a').first().click(); await st.waitForSelector('text=Сабақ мақсаттары');
  ok('Topic page shows the structured lesson'); await shot(st, 'topic-photosynthesis');
  await go(st, '/app/labs/bio/heart'); await st.getByRole('button', { name: 'Сол қарынша' }).click();
  await st.waitForSelector('text=Жүректің ең қалың қабырғалы бөлігі'); ok('3D heart: selecting a part shows its explanation'); await shot(st, 'lab-heart');
  await go(st, '/app/activities/word-structure'); await st.getByRole('button', { name: 'Тексеру' }).click(); await st.waitForSelector('text=түбір');
  ok('Kazakh word-structure activity checks the answer');
  await go(st, '/app/simulator'); await st.getByRole('heading', { name: 'Олимпиада тренажері' }).waitFor(); await st.waitForSelector('text=/30 тапсырма · 50 ұпай/');
  ok('Olympiad simulator lists real papers');
  await go(st, '/app/subjects/biology?grade=6'); await st.locator('#topics li a').first().click(); await st.waitForSelector('text=Сабақ мақсаттары');
  await st.getByRole('link', { name: 'Тәлімгерден сұра' }).click(); await st.waitForSelector('text=Тегін сабақ көмекшісі қосулы');
  await st.locator('#mentor-input').fill('Түсіндірші'); await st.getByRole('button', { name: 'Жіберу' }).click();
  await st.waitForSelector('text=/Сабақ көмекшісі \\(ЖИ-сіз, тегін\\)/');
  ok('Free mentor without AI: answers from the topic lesson (no server function, no key)'); await shot(st, 'mentor-free');
  await go(st, '/app/subjects/english'); await st.getByRole('link', { name: 'Сөз карточкалары' }).first().click();
  await st.getByRole('heading', { name: 'Сөз карточкалары' }).waitFor(); await st.getByRole('link', { name: /Жануарлар мен табиғат/ }).first().click();
  const deckId = st.url().split('/').pop();
  const first = (await serial(() => db.query(`select translation_kz from vocab_cards where deck_id = $1 order by order_index limit 1`, [deckId]))).rows[0].translation_kz;
  await st.getByRole('button', { name: 'Аудармасын көру' }).click(); await st.getByText(first, { exact: true }).waitFor();
  await st.getByRole('button', { name: 'Білдім' }).click(); await st.waitForSelector('text=2 / 6');
  const vr = (await serial(() => db.query(`select box from vocab_reviews`))).rows;
  if (vr.length !== 1 || vr[0].box !== 1) throw new Error('flashcard answer not saved: ' + JSON.stringify(vr));
  const cardIds = (await serial(() => db.query(`select id from vocab_cards`))).rows.map((r) => r.id);
  const missing = cardIds.filter((id) => !existsSync(join(DIST, 'audio/vocab', id + '.mp3')) || !existsSync(join(DIST, 'audio/vocab', id + '-ex.mp3')));
  if (missing.length) throw new Error('flashcards without recorded audio: ' + missing.length);
  ok('Word flashcards: English world → deck → flip (translation) → "I knew it" saved; every word has recorded audio'); await shot(st, 'flashcards');

  // ---------------- teacher registration with invite, class, assignment
  const te = await newPage();
  await go(te, '/register?role=teacher');
  await te.getByLabel(/Көрсетілетін аты/).fill('Гүлнар Сапарқызы');
  await te.getByLabel('E-mail').fill('teacher@test.kz');
  await te.getByLabel('Құпиясөз').fill('password123');
  await te.getByLabel(/шақыру коды/).fill(invite);
  await te.locator('input[type=checkbox]').check();
  await te.getByRole('button', { name: 'Тіркелу' }).last().click();
  await te.waitForURL(/#\/teacher/); await te.waitForLoadState('networkidle');
  ok('Teacher registers with invitation code'); await shot(te, 'teacher-dashboard');
  await go(te, '/teacher/classes'); await te.getByRole('button', { name: 'Сынып құру' }).first().click();
  await te.getByLabel('Сынып атауы').fill('7 «П»'); await te.getByRole('dialog').getByRole('button', { name: 'Құру' }).click();
  await te.waitForURL(/classes\/.+/); await te.waitForLoadState('networkidle');
  const code = (await serial(() => db.query('select join_code from classes'))).rows[0].join_code;
  ok(`Class created with join code ${code}`);

  await go(st, '/app/assignments'); await st.getByPlaceholder('ABC123').fill(code);
  await st.getByRole('button', { name: 'Сыныпқа қосылу' }).click(); await st.waitForSelector('text=Сен сыныпқа қосылдың!');
  ok('Student joins the class with the code');

  await go(te, '/teacher/assignments'); await te.getByRole('button', { name: 'Жаңа тапсырма' }).first().click();
  await te.getByRole('dialog').getByLabel('Атауы').fill('Үй жұмысы: теңдеулер');
  await te.waitForSelector('text=/Таңдалды: [1-9]/');
  await te.getByRole('dialog').getByRole('button', { name: 'Тапсырма беру' }).click();
  await te.waitForSelector('text=Үй жұмысы: теңдеулер'); ok('Teacher creates an assignment'); await shot(te, 'teacher-assignments');

  await go(st, '/app/assignments'); await st.getByRole('button', { name: 'Тапсырманы бастау' }).click();
  await st.waitForSelector('text=/Сұрақ 1 \\//'); await answerAll(st, 'test');
  ok('Student completes the assignment');
  await go(te, '/teacher/assignments'); await te.getByRole('button', { name: 'Нәтижелер мен пікірлер' }).click();
  await te.getByRole('dialog').locator('textarea').fill('Жарайсың! Бөлшектерді қайтала.');
  await te.getByRole('dialog').getByRole('button', { name: 'Пікірді сақтау' }).click();
  await te.waitForTimeout(500); ok('Teacher writes feedback');
  await go(st, '/app/assignments'); await st.waitForSelector('text=Бөлшектерді қайтала'); ok('Student sees teacher feedback');

  const classId = (await serial(() => db.query('select id from classes'))).rows[0].id;
  await go(te, `/teacher/classes/${classId}`); await te.waitForSelector('text=Тақырыптарды меңгеру');
  ok('Class analytics: topic mastery, support, common mistakes'); await shot(te, 'class-analytics');
  const sid = (await serial(() => db.query(`select id from profiles where display_name='Айгерим'`))).rows[0].id;
  await go(te, `/teacher/students/${sid}`); await te.waitForLoadState('networkidle'); ok('Individual student report'); await shot(te, 'student-report');

  // ---------------- question bank
  await go(te, '/teacher/questions'); await te.waitForSelector('text=/\\d+ сұрақ/');
  await te.getByRole('button', { name: 'Жаңа сұрақ' }).click();
  const dlg = te.getByRole('dialog');
  await dlg.getByLabel('Сұрақ мәтіні').fill('5 + 7 = ?');
  const optInputs = dlg.locator('input[placeholder$="(kz)"]');
  for (let i = 0; i < 4; i++) await optInputs.nth(i).fill(['12', '11', '13', '57'][i]);
  await dlg.getByRole('button', { name: 'Алдын ала қарау' }).click();
  await te.getByRole('button', { name: 'Дұрыс жауапты көрсету' }).click(); await shot(te, 'question-preview');
  await te.getByRole('dialog').last().getByRole('button', { name: 'Жабу' }).last().click();
  await dlg.getByRole('button', { name: 'Жоба ретінде сақтау' }).click();
  await te.waitForSelector('text=5 + 7 = ?');
  const nq = (await serial(() => db.query(`select q.status, k.correct_answer from questions q join question_keys k on k.question_id=q.id where q.question_text_kz='5 + 7 = ?'`))).rows[0];
  if (nq?.status !== 'draft' || nq.correct_answer.value !== 'a') throw new Error('question not saved correctly');
  ok('Teacher creates a question (draft, key saved securely)'); await shot(te, 'question-bank');

  // ---------------- admin
  const ad = await newPage();
  await go(ad, '/login'); await ad.getByLabel('E-mail').fill('admin@test.kz'); await ad.getByLabel('Құпиясөз').fill('password123');
  await ad.getByRole('button', { name: 'Кіру' }).last().click(); await ad.waitForURL(/#\/admin/); await ad.waitForLoadState('networkidle');
  ok('Admin dashboard'); await shot(ad, 'admin');
  await go(ad, '/admin/settings'); await ad.waitForSelector('text=Меңгеру ережелері'); ok('Admin settings'); await shot(ad, 'admin-settings');

  // ---------------- security checks through the app's API
  const leak = await asUser(sid, () => db.query('select count(*)::int n from question_keys'));
  if (leak.rows[0].n !== 0) throw new Error('student can read answer keys!');
  ok('Student cannot read answer keys');
  await go(st, '/teacher'); await st.waitForURL(/#\/app/); ok('Student is redirected away from the teacher cabinet');
  await go(st, '/app/profile'); await st.getByRole('button', { name: 'English', exact: true }).click(); await st.getByRole('heading', { name: 'My Profile' }).waitFor();
  const lang = (await serial(() => db.query(`select preferred_language from profiles where id=$1`, [sid]))).rows[0].preferred_language;
  if (lang !== 'en') throw new Error('language not saved');
  ok('Language preference saved in the profile');
  await go(st, '/app'); await st.waitForSelector('text=Hello, Айгерим!'); await shot(st, 'dashboard-en');
} catch (e) {
  console.error('✗ FAILED at step', step + 1, '-', e.message);
  process.exitCode = 1;
} finally {
  await browser.close();
  const uniq = [...new Set(problems)];
  if (uniq.length) { console.log('\nProblems seen during the run:'); uniq.forEach((p) => console.log(' •', p.slice(0, 400))); }
  console.log(`\n${step} steps passed · screenshots in ${SHOTS}`);
}
