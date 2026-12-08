// AI Mentors (chat through the server-side "mentor" function; honest "not connected" state) and the Olympiad Simulator.
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { Bot, CheckCircle2, Info, KeyRound, Send, Timer, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getOlympiadVariants, getSubjects } from '../lib/api';
import { tr } from '../lib/localize';
import { Button, ErrorBox, Loading, useAsync } from '../components/ui';
import { mentorAsk, mentorHistory, mentorStatus, type MentorMessage, type MentorUsage } from '../lib/mentor';
import { supabase } from '../lib/supabase';
import { Oly } from '../components/Oly';
import { worlds, type WorldSlug } from './theme';
import { SubjectGlyph } from './art';

const SLUGS: WorldSlug[] = ['math', 'english', 'kazakh', 'history', 'biology'];

export function MentorsPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'kk' | 'ru' | 'en';
  const { profile } = useAuth();
  const [params, setParams] = useSearchParams();
  const status = useAsync(() => mentorStatus(), []);
  const subject = (SLUGS as string[]).includes(params.get('subject') ?? '') ? (params.get('subject') as WorldSlug) : null;
  const topicId = params.get('topic');
  const live = Boolean(status.data?.configured);
  const mode = status.data?.mode;
  const pick = (s: WorldSlug) => setParams(s === subject ? {} : { subject: s });
  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-[#5B3FC4] via-[#7558DB] to-[#62B9F4] p-6 text-white shadow-soft sm:p-10">
        <div className="grid items-center gap-4 md:grid-cols-[1fr_auto]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-black uppercase tracking-widest"><Bot className="h-4 w-4" />AI</p>
            <h1 className="mt-2 text-4xl font-black">{t('mentor.title')}</h1>
            <p className="mt-2 max-w-2xl text-white/90">{t('mentor.text')}</p>
          </div>
          <Oly size={130} mood="thinking" />
        </div>
      </section>
      {status.loading ? <Loading /> : !live ? (
        <div role="status" className="flex gap-3 rounded-3xl border-2 border-sun bg-sun/10 p-5">
          <KeyRound className="mt-0.5 h-6 w-6 shrink-0 text-[#a8691a]" />
          <div>
            <p className="font-black">{t('mentor.notConfigured')}</p>
            <p className="text-sm">{t('mentor.notConfiguredText')}</p>
            {profile?.role === 'admin' && <p className="mt-1 text-sm font-bold">{t('mentor.adminHint')}</p>}
          </div>
        </div>
      ) : status.data?.demo ? (
        <div role="status" className="flex gap-3 rounded-3xl border-2 border-sky bg-sky/10 p-5 text-sm"><Info className="mt-0.5 h-5 w-5 shrink-0" />{t('mentor.demoNote')}</div>
      ) : mode !== 'ai' ? (
        <div role="status" className="flex gap-3 rounded-3xl border-2 border-mint bg-mint/10 p-5 text-sm"><Info className="mt-0.5 h-5 w-5 shrink-0" /><div><p>{t('mentor.lessonNote')}</p>{profile?.role === 'admin' && <p className="mt-1 font-bold">{t('mentor.adminFree')}</p>}</div></div>
      ) : null}
      {live && <p className="font-black">{t('mentor.chooseSubject')}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {SLUGS.map((s) => (
          <button key={s} type="button" disabled={!live} onClick={() => pick(s)} aria-pressed={subject === s}
            className={clsx('overflow-hidden rounded-3xl bg-white text-left shadow-soft transition', live && 'card-lift', subject === s && 'ring-4 ring-brand')}>
            <div className="flex h-24 items-center justify-center text-white" style={{ background: worlds[s].gradient }}><SubjectGlyph slug={s} className="h-10 w-10" /></div>
            <div className="p-4">
              <p className="font-black">{t(`mentor.${s}`)}</p>
              {!live && <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-black/5 px-2 py-0.5 text-xs font-bold text-ink-soft">{t('mentor.notConfigured')}</p>}
            </div>
          </button>
        ))}
      </div>
      {live && subject && status.data && <MentorChat key={subject + (topicId ?? '')} subject={subject} topicId={topicId} lang={lang} initial={status.data} showUsage={mode !== 'local'} />}
      <div className="rounded-3xl bg-white p-5 shadow-soft">
        <p className="mb-2 font-black">{t('mentor.can')}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {['f1', 'f2', 'f3', 'f4', 'f5'].map((f) => <li key={f} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-mint" />{t(`mentor.${f}`)}</li>)}
        </ul>
      </div>
    </div>
  );
}

function MentorChat({ subject, topicId, lang, initial, showUsage }: { subject: WorldSlug; topicId: string | null; lang: 'kk' | 'ru' | 'en'; initial: MentorUsage; showUsage: boolean }) {
  const { t } = useTranslation();
  const [msgs, setMsgs] = useState<MentorMessage[]>([]);
  const [usage, setUsage] = useState<MentorUsage>(initial);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [topicTitle, setTopicTitle] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { mentorHistory(subject).then(setMsgs).catch(() => undefined); }, [subject]);
  useEffect(() => {
    if (!topicId) return;
    supabase.from('topics').select('*').eq('id', topicId).maybeSingle().then(({ data }) => setTopicTitle(data ? tr(data, 'title', lang) : null));
  }, [topicId, lang]);
  useEffect(() => { end.current?.scrollIntoView?.({ block: 'nearest' }); }, [msgs, busy]);
  const left = showUsage ? usage.daily_limit - usage.used_today : 1;
  const send = async (q: string) => {
    const question = q.trim();
    if (!question || busy) return;
    setBusy(true); setErr(null); setText('');
    setMsgs((m) => [...m, { role: 'user', content: question }]);
    const r = await mentorAsk(subject, question, lang, topicId);
    if (r.used_today !== undefined) setUsage((u) => ({ ...u, ...(r as MentorUsage) }));
    if (r.answer) setMsgs((m) => [...m, { role: 'assistant', content: r.answer! }]);
    else { setMsgs((m) => m.slice(0, -1)); setText(question); setErr(r.error ?? 'OTHER'); }
    setBusy(false);
  };
  const errText = (e: string) => t(`mentor.e${['LIMIT', 'TEST_IN_PROGRESS', 'DISABLED', 'AI_UNAVAILABLE', 'NOT_CONFIGURED'].includes(e) ? e : 'OTHER'}`);
  return (
    <section aria-label={t('mentor.ask')} className="overflow-hidden rounded-3xl bg-white shadow-soft">
      <header className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-white" style={{ background: worlds[subject].gradient }}>
        <span className="flex items-center gap-2 font-black"><Bot className="h-5 w-5" />{t(`mentor.${subject}`)}</span>
        <span className="text-xs font-bold">{topicTitle && <span className="mr-3 rounded-full bg-white/20 px-2 py-0.5">{t('mentor.topicCtx', { t: topicTitle })}</span>}{showUsage && t('mentor.used', { used: usage.used_today, limit: usage.daily_limit })}</span>
      </header>
      <div className="max-h-[28rem] space-y-3 overflow-y-auto bg-page p-4" aria-live="polite">
        <Bubble role="assistant" text={t('mentor.hello', { s: t(`mentor.${subject}`).toLowerCase() })} />
        {msgs.map((m, i) => <Bubble key={i} role={m.role} text={m.content} />)}
        {busy && <p className="text-sm font-bold text-ink-soft">{t('mentor.thinking')}</p>}
        <div ref={end} />
      </div>
      <div className="space-y-2 border-t border-black/5 p-4">
        {err && <p role="alert" className="rounded-2xl bg-coral/10 p-3 text-sm font-bold text-[#b3402f]">{errText(err)}</p>}
        {usage.blocked && !err && <p className="rounded-2xl bg-sun/10 p-3 text-sm font-bold">{t('mentor.eTEST_IN_PROGRESS')}</p>}
        <div className="flex flex-wrap gap-2">
          {['s1', 's2', 's3', 's4'].map((k) => <button key={k} type="button" disabled={busy || left <= 0} onClick={() => send(t(`mentor.${k}`))} className="rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand hover:bg-brand/20 disabled:opacity-50">{t(`mentor.${k}`)}</button>)}
        </div>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(text); }}>
          <label className="sr-only" htmlFor="mentor-input">{t('mentor.placeholder')}</label>
          <textarea id="mentor-input" rows={2} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('mentor.placeholder')}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(text); } }}
            className="min-h-[3rem] flex-1 resize-y rounded-2xl border-2 border-black/10 px-3 py-2 text-sm focus:border-brand focus:outline-none" />
          <Button type="submit" loading={busy} disabled={!text.trim() || left <= 0}><Send className="h-4 w-4" />{t('mentor.send')}</Button>
        </form>
        <p className="text-xs text-ink-soft">{t('mentor.warn')}</p>
      </div>
    </section>
  );
}

function Bubble({ role, text }: { role: 'user' | 'assistant'; text: string }) {
  return (
    <div className={clsx('flex', role === 'user' ? 'justify-end' : 'justify-start')}>
      <p className={clsx('max-w-[85%] whitespace-pre-wrap rounded-3xl px-4 py-2 text-sm shadow-soft', role === 'user' ? 'bg-brand text-white' : 'bg-white')}>
        {text.replace(/^- /gm, '• ').split(/(\*\*[^*\n]+\*\*)/g).map((part, i) => (part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part))}
      </p>
    </div>
  );
}

export function SimulatorPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'kk' | 'ru' | 'en';
  const { profile } = useAuth();
  const [subject, setSubject] = useState('');
  const { data, error, loading, reload } = useAsync(async () => ({ list: await getOlympiadVariants(), subjects: await getSubjects() }), []);
  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? ''} onRetry={reload} />;
  const subj = (id: string) => data.subjects.find((x) => x.id === id);
  const list = [...data.list].filter((v) => !subject || subj(v.subject_id)?.slug === subject)
    .sort((a, b) => Number(b.grade === profile?.grade) - Number(a.grade === profile?.grade) || a.grade - b.grade);
  const present = SLUGS.filter((s) => data.list.some((v) => subj(v.subject_id)?.slug === s));
  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-[#FF8295] via-[#FFB84D] to-[#F6C766] p-6 text-white shadow-soft sm:p-10">
        <Trophy className="pointer-events-none absolute -right-4 -top-4 h-48 w-48 opacity-20" />
        <h1 className="text-4xl font-black">{t('sim.title')}</h1>
        <p className="mt-2 max-w-2xl text-white/95">{t('sim.text')}</p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-sm font-bold"><Timer className="h-4 w-4" />{t('sim.note')}</p>
      </section>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t('sim.filter')}>
        <button onClick={() => setSubject('')} aria-pressed={!subject} className={clsx('rounded-full px-3 py-1.5 text-sm font-bold', !subject ? 'bg-ink text-white' : 'bg-white shadow-soft')}>{t('common.all')}</button>
        {present.map((s) => {
          const row = data.subjects.find((x) => x.slug === s);
          return <button key={s} onClick={() => setSubject(s)} aria-pressed={subject === s} className={clsx('rounded-full px-3 py-1.5 text-sm font-bold', subject === s ? 'text-white' : 'bg-white shadow-soft')} style={subject === s ? { background: worlds[s].c[0] } : undefined}>{row ? tr(row, 'name', lang) : s}</button>;
        })}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((v) => {
          const s = subj(v.subject_id); const slug = (s?.slug ?? 'math') as WorldSlug;
          return (
            <Link key={v.set} to={`/app/quiz?type=variant&set=${v.set}`} className="card-lift overflow-hidden rounded-3xl bg-white shadow-soft">
              <div className="flex items-center gap-3 p-4 text-white" style={{ background: worlds[slug]?.gradient }}>
                <SubjectGlyph slug={slug} className="h-8 w-8" />
                <div><p className="font-black leading-tight">{s ? tr(s, 'name', lang) : ''}</p><p className="text-sm text-white/85">{t('common.gradeN', { n: v.grade })}{v.russianMedium ? ` · ${t('variants.russianMedium')}` : ''}</p></div>
              </div>
              <div className="flex items-center justify-between p-4">
                <p className="text-sm font-bold text-ink-soft">{t('variants.count', { n: v.count, p: v.points })}</p>
                {v.grade === profile?.grade && <span className="rounded-full bg-brand-light px-2 py-0.5 text-xs font-black text-brand-dark">{t('practice.yourGrade')}</span>}
              </div>
            </Link>
          );
        })}
      </div>
      <p className="text-xs text-ink-soft">{t('variants.pointsNote')} {t('variants.source')}</p>
    </div>
  );
}
