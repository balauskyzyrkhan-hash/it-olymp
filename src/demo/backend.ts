// DEMO MODE ONLY (built with VITE_DEMO=1).
// Runs the real IT OLYMP database (same SQL schema, security rules and functions)
// inside the browser with PGlite, and answers the Supabase client's requests locally.
// Nothing leaves the browser. Not used in the normal build.
import { PGlite } from '@electric-sql/pglite';
import schema from '../../supabase/migrations/001_schema.sql?raw';
import security from '../../supabase/migrations/002_security.sql?raw';
import { helperAnswer, type HelperContext } from '../../supabase/functions/mentor/helper';
import functions from '../../supabase/migrations/003_functions.sql?raw';
import seed from '../../supabase/migrations/004_seed.sql?raw';
import olympiad56 from '../../supabase/migrations/006_olympiad_2025_grade5_6.sql?raw';
import olympiad7 from '../../supabase/migrations/006_olympiad_2025_grade7.sql?raw';
import olympiad8 from '../../supabase/migrations/006_olympiad_2025_grade8.sql?raw';
import catalog from '../../supabase/migrations/007_catalog.sql?raw';
const content = import.meta.glob(['../../supabase/migrations/008_*.sql', '../../supabase/migrations/009_*.sql', '../../supabase/migrations/010_*.sql', '../../supabase/migrations/011_*.sql', '../../supabase/migrations/012_*.sql', '../../supabase/migrations/013_*.sql'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export const DEMO_ACCOUNTS = [
  { email: 'student@demo.kz', password: 'demo1234', role: 'student' as const, name: 'Айгерим (демо)' },
  { email: 'teacher@demo.kz', password: 'demo1234', role: 'teacher' as const, name: 'Гүлнар Сапарқызы (демо)' },
  { email: 'admin@demo.kz', password: 'demo1234', role: 'admin' as const, name: 'Әкімші (демо)' },
];
const DB_NAME = 'idb://it-olymp-demo-v6';
const uuid = (): string => (typeof crypto.randomUUID === 'function' ? crypto.randomUUID()
  : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16)));

let dbPromise: Promise<PGlite> | null = null;
export let demoStatus = { stage: 'idle' as 'idle' | 'loading' | 'setup' | 'ready', persistent: false };
const listeners = new Set<() => void>();
export const onDemoStatus = (f: () => void) => { listeners.add(f); return () => listeners.delete(f); };
const setStatus = (s: Partial<typeof demoStatus>) => { demoStatus = { ...demoStatus, ...s }; listeners.forEach((f) => f()); };

async function open(): Promise<PGlite> {
  setStatus({ stage: 'loading' });
  let db: PGlite;
  // Some hosts cannot serve the binary .data file, so the demo build also ships it
  // base64-encoded inside a .js module (assets/pglite-fs.js, made by scripts/build-demo.mjs).
  let fsBundle: Blob | undefined;
  try {
    const mod = await import(/* @vite-ignore */ new URL('./pglite-fs.js', import.meta.url).href);
    const bin = atob(mod.default as string); const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    fsBundle = new Blob([bytes]);
  } catch { /* fall back to the normal .data file */ }
  try { db = await PGlite.create(DB_NAME, { fsBundle }); setStatus({ persistent: true }); }
  catch { db = await PGlite.create({ fsBundle }); }
  const ready = (await db.query<{ t: string | null }>("select to_regclass('public.profiles')::text as t")).rows[0]?.t;
  if (!ready) {
    setStatus({ stage: 'setup' });
    await db.exec(`
      do $$ begin create role anon nologin; exception when duplicate_object then null; end $$;
      do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;
      create schema if not exists auth;
      create table auth.users (id uuid primary key, email text unique, demo_password text, raw_user_meta_data jsonb default '{}');
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;`);
    await db.exec(schema); await db.exec(security); await db.exec(functions); await db.exec(seed); await db.exec(olympiad56); await db.exec(olympiad7); await db.exec(olympiad8); await db.exec(catalog); for (const k of Object.keys(content).sort()) await db.exec(content[k]);
    await db.exec(`grant usage on schema public to anon, authenticated; grant all on all tables in schema public to anon, authenticated;
      grant execute on all functions in schema public to anon, authenticated;
      revoke execute on function public.award_achievement(uuid, text) from anon, authenticated;`);
    // demo accounts and one demo class
    const ids: Record<string, string> = {};
    for (const a of DEMO_ACCOUNTS) {
      ids[a.role] = uuid();
      await db.query('insert into auth.users(id, email, demo_password, raw_user_meta_data) values ($1,$2,$3,$4)',
        [ids[a.role], a.email, a.password, { display_name: a.name, grade: a.role === 'student' ? 7 : null, preferred_language: 'kk' }]);
      if (a.role !== 'student') await db.query('update public.profiles set role=$1, grade=null where id=$2', [a.role, ids[a.role]]);
      else await db.query("update public.profiles set selected_subjects='{math,english,kazakh,history,biology}' where id=$1", [ids.student]);
    }
    const cls = (await db.query<{ id: string }>("insert into public.classes(teacher_id, title, grade, join_code) values ($1, '7 «П» (демо)', 7, 'DEMO77') returning id", [ids.teacher])).rows[0];
    await db.query('insert into public.class_members(class_id, student_id) values ($1,$2)', [cls.id, ids.student]);
    await db.query("insert into public.teacher_invites(code, note, created_by) values ('T-DEMO2026', 'Демо-код', $1)", [ids.admin]);
  }
  setStatus({ stage: 'ready' });
  return db;
}
const getDb = () => (dbPromise ??= open().catch((e) => { dbPromise = null; setStatus({ stage: 'idle' }); throw e; }));

export async function resetDemo() {
  try { const db = await getDb(); await db.close(); } catch { /* ignore */ }
  try { indexedDB.deleteDatabase('/pglite/it-olymp-demo-v6'); } catch { /* ignore */ }
  try { Object.keys(localStorage).filter((k) => k.startsWith('sb-')).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
  location.reload();
}

// one query at a time, with the right user identity for Row Level Security
let queue: Promise<unknown> = Promise.resolve();
/** auth emulation runs as the database owner (like the real auth server) */
function asSystem<T>(fn: (db: PGlite) => Promise<T>): Promise<T> {
  const run = async () => fn(await getDb());
  const p = queue.then(run, run);
  queue = p.catch(() => undefined);
  return p;
}
function asUser<T>(uid: string | null, fn: (db: PGlite) => Promise<T>): Promise<T> {
  const run = async () => {
    const db = await getDb();
    const safe = uid && /^[0-9a-f-]{36}$/.test(uid) ? uid : '';
    await db.exec(`set role ${safe ? 'authenticated' : 'anon'}; select set_config('request.jwt.claim.sub', '${safe}', false);`);
    try { return await fn(db); } finally { await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);"); }
  };
  const p = queue.then(run, run);
  queue = p.catch(() => undefined);
  return p;
}

// ------------------------------------------------------------------ auth
const b64 = (o: unknown) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
function session(id: string, email: string, meta: unknown) {
  const now = Math.floor(Date.now() / 1000);
  const token = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: id, email, role: 'authenticated', aud: 'authenticated', exp: now + 86400 })}.demo`;
  const user = { id, email, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: meta ?? {}, created_at: new Date().toISOString() };
  return { access_token: token, token_type: 'bearer', expires_in: 86400, expires_at: now + 86400, refresh_token: 'demo-' + id, user };
}
function uidFrom(h: Headers) {
  const part = (h.get('authorization') ?? '').replace('Bearer ', '').split('.')[1];
  try { return JSON.parse(decodeURIComponent(escape(atob(part.replace(/-/g, '+').replace(/_/g, '/'))))).sub as string; } catch { return null; }
}

// ------------------------------------------------------------------ REST (the subset of PostgREST the app uses)
const ident = (s: string) => { if (!/^[a-z_][a-z0-9_]*$/.test(s)) throw new Error('bad identifier'); return s; };
function where(params: URLSearchParams, values: unknown[]) {
  const conds: string[] = [];
  for (const [k, v] of params) {
    if (['select', 'order', 'limit', 'on_conflict', 'columns'].includes(k)) continue;
    if (k === 'or') {
      const parts = v.replace(/^\(|\)$/g, '').split(',').map((p) => { const [c, , ...rest] = p.split('.'); values.push(rest.join('.').replace(/\*/g, '%')); return `${ident(c)}::text ilike $${values.length}`; });
      conds.push(`(${parts.join(' or ')})`); continue;
    }
    const col = ident(k); const [op, ...rest] = v.split('.'); const val = rest.join('.');
    if (op === 'eq') { values.push(val); conds.push(`${col}::text = $${values.length}`); }
    else if (op === 'gte') { values.push(val); conds.push(`${col} >= $${values.length}`); }
    else if (op === 'in') { values.push(val.replace(/^\(|\)$/g, '').split(',').map((x) => x.replace(/^"|"$/g, ''))); conds.push(`${col}::text = any($${values.length}::text[])`); }
    else if (op === 'cs') { values.push(val.replace(/^\{|\}$/g, '').split(',').map((x) => x.replace(/^"|"$/g, ''))); conds.push(`${col} @> $${values.length}::text[]`); }
    else if (op === 'is') conds.push(`${col} is ${val === 'null' ? 'null' : val === 'true' ? 'true' : 'false'}`);
    else if (op === 'not' && rest[0] === 'is') conds.push(`${col} is not null`);
    else throw new Error('unsupported filter');
  }
  return conds.length ? ' where ' + conds.join(' and ') : '';
}
const orderBy = (p: URLSearchParams) => { const o = p.getAll('order'); return o.length ? ' order by ' + o.flatMap((x) => x.split(',')).map((x) => { const [c, d] = x.split('.'); return `${ident(c)} ${d === 'desc' ? 'desc' : 'asc'}`; }).join(', ') : ''; };
const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(status === 204 ? null : JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });

async function rest(method: string, url: URL, headers: Headers, body: string | null): Promise<Response> {
  const uid = uidFrom(headers); const path = url.pathname.replace('/rest/v1/', '');
  if (path.startsWith('rpc/')) {
    const fn = ident(path.slice(4)); const args = body ? JSON.parse(body) : {};
    const keys = Object.keys(args).map(ident);
    const r = await asUser(uid, (db) => db.query<{ r: unknown }>(`select public.${fn}(${keys.map((k, i) => `${k} => $${i + 1}`).join(', ')}) as r`,
      keys.map((k) => (args[k] !== null && typeof args[k] === 'object' && !Array.isArray(args[k]) ? JSON.stringify(args[k]) : args[k]))));
    return json(200, r.rows[0]?.r ?? null);
  }
  const table = ident(path); const params = url.searchParams; const values: unknown[] = [];
  const embed = (params.get('select') ?? '').match(/(\w+)\(\*\)/)?.[1];
  const prefer = headers.get('prefer') ?? '';
  const wantObject = (headers.get('accept') ?? '').includes('vnd.pgrst.object');
  let rows: Record<string, unknown>[] = [];
  if (method === 'GET' || method === 'HEAD') {
    const lim = params.get('limit');
    rows = (await asUser(uid, (db) => db.query<Record<string, unknown>>(`select * from public.${table}${where(params, values)}${orderBy(params)}${lim ? ` limit ${Number(lim)}` : ''}`, values))).rows;
    if (embed) for (const r of rows) r[embed] = (await asUser(uid, (db) => db.query(`select * from public.${ident(embed)} where id = $1`, [r[embed.replace(/es$|s$/, '') + '_id']]))).rows[0] ?? null;
  } else if (method === 'POST') {
    for (const it of [].concat(JSON.parse(body ?? '[]')) as Record<string, unknown>[]) {
      const cols = Object.keys(it).map(ident);
      let sql = `insert into public.${table} (${cols.join(',')}) select ${cols.join(',')} from jsonb_populate_record(null::public.${table}, $1::jsonb)`;
      if (prefer.includes('resolution=merge-duplicates')) {
        const target = params.get('on_conflict')?.split(',').map(ident) ?? (await asSystem((db) => db.query<{ attname: string }>(
          'select a.attname from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey) where i.indrelid = $1::regclass and i.indisprimary', ['public.' + table]))).rows.map((x) => x.attname);
        const upd = cols.filter((c) => !target.includes(c));
        sql += ` on conflict (${target.join(',')}) do ${upd.length ? `update set ${upd.map((c) => `${c} = excluded.${c}`).join(', ')}` : 'nothing'}`;
      }
      rows.push(...(await asUser(uid, (db) => db.query<Record<string, unknown>>(sql + ' returning *', [JSON.stringify(it)]))).rows);
    }
  } else if (method === 'PATCH') {
    const it = JSON.parse(body ?? '{}'); const cols = Object.keys(it).map(ident);
    values.push(JSON.stringify(it));
    rows = (await asUser(uid, (db) => db.query<Record<string, unknown>>(`update public.${table} set (${cols.join(',')}) = (select ${cols.join(',')} from jsonb_populate_record(null::public.${table}, $1::jsonb))${where(params, values)} returning *`, values))).rows;
  } else if (method === 'DELETE') {
    rows = (await asUser(uid, (db) => db.query<Record<string, unknown>>(`delete from public.${table}${where(params, values)} returning *`, values))).rows;
  }
  const extra: Record<string, string> = {};
  if (prefer.includes('count=exact')) extra['content-range'] = method === 'HEAD' ? `*/${rows.length}` : `0-${Math.max(rows.length - 1, 0)}/${rows.length}`;
  if (wantObject) return rows.length === 1 ? json(200, rows[0], extra) : json(406, { code: 'PGRST116', message: `JSON object requested, ${rows.length} rows returned`, details: null, hint: null });
  if (method !== 'GET' && method !== 'HEAD' && !prefer.includes('return=representation')) return json(204, null, extra);
  return json(200, rows, extra);
}

// ------------------------------------------------------------------ AI mentor (demo: no AI, the free lesson helper answers)
async function demoMentor(uid: string | null, body: string | null): Promise<Response> {
  if (!uid) return json(200, { error: 'NOT_AUTHENTICATED' });
  const b = body ? JSON.parse(body) : {};
  const usage = async () => (await asSystem((db) => db.query<{ r: Record<string, unknown> }>('select public.mentor_usage($1) r', [uid]))).rows[0].r;
  if (b.action === 'status') return json(200, { configured: true, demo: true, mode: 'lesson', ...(await usage()) });
  if (b.action === 'history') {
    const r = await asSystem((db) => db.query('select role, content, created_at, topic_id from public.mentor_messages where user_id=$1 and subject_slug=$2 order by created_at desc limit 30', [uid, String(b.subject ?? '')]));
    return json(200, { messages: r.rows.reverse() });
  }
  if (b.action !== 'ask') return json(200, { error: 'BAD_REQUEST' });
  const question = typeof b.message === 'string' ? b.message.replace(/\s+/g, ' ').trim() : '';
  if (!question || question.length > 1000) return json(200, { error: 'BAD_MESSAGE' });
  const u = await usage();
  if (!u.enabled) return json(200, { error: 'DISABLED', ...u });
  if (u.blocked) return json(200, { error: 'TEST_IN_PROGRESS', ...u });
  if (Number(u.used_today) >= Number(u.daily_limit)) return json(200, { error: 'LIMIT', ...u });
  const topic = typeof b.topic_id === 'string' && /^[0-9a-f-]{36}$/i.test(b.topic_id) ? b.topic_id : null;
  const ctx = (await asSystem((db) => db.query<{ r: HelperContext }>('select public.mentor_context($1, $2, $3, $4) r', [uid, String(b.subject ?? ''), topic, String(b.lang ?? 'kk')]))).rows[0].r;
  const answer = helperAnswer(ctx, question, String(b.lang ?? 'kk'));
  const after = (await asSystem((db) => db.query<{ r: Record<string, unknown> }>('select public.mentor_save($1, $2, $3, $4, $5) r', [uid, String(b.subject), topic, question, answer]))).rows[0].r;
  return json(200, { answer, mode: 'lesson', ...after });
}

/** fetch() replacement given to the Supabase client in demo mode */
export async function demoFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const req = new Request(input, init);
  const url = new URL(req.url); const body = ['GET', 'HEAD'].includes(req.method) ? null : await req.text();
  try {
    if (url.pathname.startsWith('/auth/v1/')) {
      const b = body ? JSON.parse(body) : {};
      if (url.pathname.endsWith('/signup')) {
        const exists = await asSystem((db) => db.query('select 1 from auth.users where email=$1', [b.email]));
        if (exists.rows.length) return json(422, { msg: 'User already registered', error_code: 'user_already_exists' });
        const id = uuid();
        await asSystem((db) => db.query('insert into auth.users(id, email, demo_password, raw_user_meta_data) values ($1,$2,$3,$4)', [id, b.email, b.password, b.data ?? {}]));
        return json(200, session(id, b.email, b.data));
      }
      if (url.pathname.endsWith('/token')) {
        const u = (await asSystem((db) => db.query<{ id: string; demo_password: string; raw_user_meta_data: unknown }>('select * from auth.users where email=$1', [b.email]))).rows[0];
        if (url.searchParams.get('grant_type') === 'refresh_token') {
          const id = String(b.refresh_token ?? '').replace('demo-', '');
          const r = (await asSystem((db) => db.query<{ id: string; email: string; raw_user_meta_data: unknown }>('select * from auth.users where id::text=$1', [id]))).rows[0];
          return r ? json(200, session(r.id, r.email, r.raw_user_meta_data)) : json(400, { error: 'invalid_grant', msg: 'Invalid refresh token' });
        }
        if (!u || u.demo_password !== b.password) return json(400, { error: 'invalid_grant', error_description: 'Invalid login credentials', msg: 'Invalid login credentials' });
        return json(200, session(u.id, b.email, u.raw_user_meta_data));
      }
      if (url.pathname.endsWith('/logout')) return json(204, null);
      if (url.pathname.endsWith('/user') && req.method === 'PUT') {
        const id = uidFrom(req.headers);
        if (b.password) await asSystem((db) => db.query('update auth.users set demo_password=$1 where id::text=$2', [b.password, id]));
        const r = (await asSystem((db) => db.query<{ id: string; email: string }>('select * from auth.users where id::text=$1', [id]))).rows[0];
        return json(200, session(r.id, r.email, {}).user);
      }
      if (url.pathname.endsWith('/user')) {
        const r = (await asSystem((db) => db.query<{ id: string; email: string }>('select * from auth.users where id::text=$1', [uidFrom(req.headers)]))).rows[0];
        return r ? json(200, session(r.id, r.email, {}).user) : json(401, { msg: 'Not logged in' });
      }
      if (url.pathname.endsWith('/recover')) return json(200, {});
      return json(404, { msg: 'Not available in demo mode' });
    }
    if (url.pathname === '/functions/v1/mentor') return await demoMentor(uidFrom(req.headers), body);
    if (url.pathname.startsWith('/storage/')) return json(400, { message: 'File upload is not available in the demo. Use it after connecting Supabase.' });
    return await rest(req.method, url, req.headers, body);
  } catch (e) {
    const err = e as { message: string; code?: string };
    return json(400, { message: err.message, code: err.code ?? 'XX000', details: null, hint: null });
  }
}
