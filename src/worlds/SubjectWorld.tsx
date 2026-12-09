import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { ArrowRight, CheckCircle2, Clock, Compass, FlaskConical, Map as MapIcon, Search, Sparkles, Target, Trophy, X, Layers } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDiagnostics, getLearningPath, getProgress, getSubjectBySlug, getTopics } from '../lib/api';
import { formatDate, tr } from '../lib/localize';
import { GRADES, type Progress, type Topic } from '../lib/types';
import { ErrorBox, Loading, ProgressBar, useAsync } from '../components/ui';
import { OlySays } from '../components/Oly';
import { HeroScene, TopicArt } from './art';
import { categoryColor, isWorld, worlds, type WorldSlug } from './theme';
import { bioLabs, mathTools } from '../labs/registry';
import { worldActivities } from './activities';
import { triText } from '../labs/LabViewer';

const DIFF_STYLE: Record<string, string> = {
  easy: 'bg-mint/15 text-[#178a74]', medium: 'bg-sky/15 text-[#2f7fbf]', hard: 'bg-coral/15 text-[#c4405a]', olympiad: 'bg-sun/25 text-[#a8691a]',
};

export function topicHref(topicId: string, inApp: boolean) { return inApp ? `/app/topics/${topicId}` : `/topics/${topicId}`; }

export default function SubjectWorld() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'kk' | 'ru' | 'en';
  const { profile } = useAuth();
  const student = profile?.role === 'student' ? profile : null;
  const inApp = !!profile;
  const [params, setParams] = useSearchParams();
  const grade = Number(params.get('grade')) || student?.grade || 5;
  const setGrade = (g: number) => setParams((p) => { p.set('grade', String(g)); return p; }, { replace: true });
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [diff, setDiff] = useState('');
  const [status, setStatus] = useState('');

  const { data, error, loading, reload } = useAsync(async () => {
    const subject = await getSubjectBySlug(slug ?? '');
    if (!subject) return null;
    const [topics, progress, diags, path] = await Promise.all([
      getTopics(subject.id), student ? getProgress(student.id, subject.id) : Promise.resolve([] as Progress[]),
      student ? getDiagnostics(student.id, subject.id) : Promise.resolve([]), student ? getLearningPath(student.id, subject.id) : Promise.resolve([]),
    ]);
    return { subject, topics: topics.filter((x) => x.is_published), progress, diag: diags[0] ?? null, path };
  }, [slug, student?.id]);

  const byTopic = useMemo(() => new Map((data?.progress ?? []).map((p) => [p.topic_id, p])), [data]);
  const gradeTopics = useMemo(() => (data?.topics ?? []).filter((x) => x.grade === grade), [data, grade]);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return gradeTopics.filter((x) => (!cat || x.category === cat) && (!diff || x.difficulty === diff)
      && (!status || (byTopic.get(x.id)?.status ?? 'not_started') === status)
      && (!s || [x.title_kz, x.title_ru, x.title_en, x.description_kz, x.description_ru, x.description_en].some((v) => v?.toLowerCase().includes(s))));
  }, [gradeTopics, q, cat, diff, status, byTopic]);

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data || !isWorld(slug)) return <ErrorBox message={t('quiz.notFound')} />;
  const w = worlds[slug as WorldSlug];
  const { subject, diag, path } = data;
  const categories = [...new Set(gradeTopics.map((x) => x.category).filter(Boolean))] as string[];
  const mastered = gradeTopics.filter((x) => byTopic.get(x.id)?.status === 'mastered').length;
  const started = gradeTopics.filter((x) => (byTopic.get(x.id)?.total_answers ?? 0) > 0).length;
  const recent = data.progress.filter((p) => p.last_activity_at).sort((a, b) => (b.last_activity_at! > a.last_activity_at! ? 1 : -1))
    .map((p) => ({ p, topic: data.topics.find((x) => x.id === p.topic_id) })).filter((x) => x.topic).slice(0, 3) as { p: Progress; topic: Topic }[];
  const current = path.find((x) => x.status === 'current');
  const recommended = (current && data.topics.find((x) => x.id === current.topic_id))
    ?? gradeTopics.find((x) => byTopic.get(x.id)?.status !== 'mastered');
  const labs = slug === 'biology' ? bioLabs.map((l) => ({ ...l, href: `${inApp ? '/app' : ''}/labs/bio/${l.id}` }))
    : slug === 'math' ? mathTools.map((l) => ({ ...l, href: `${inApp ? '/app' : ''}/labs/math/${l.id}` })) : [];
  const acts = worldActivities(slug as WorldSlug, inApp);
  const filtersOn = !!(q || cat || diff || status);

  return (
    <div className="space-y-8">
      {/* ---------------- hero */}
      <section className="relative overflow-hidden rounded-4xl text-white shadow-soft" style={{ background: w.gradient }}>
        <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="grid items-center gap-4 p-6 sm:p-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="relative z-10">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-black uppercase tracking-widest">{w.brand}</p>
            <h1 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">{tr(subject, 'name', lang)}</h1>
            <p className="mt-2 text-lg font-bold text-white/95">{triText(w.tagline, lang)}</p>
            <p className="mt-2 max-w-xl text-white/85">{triText(w.intro, lang)}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href="#topics" className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 font-black text-ink shadow-soft hover:bg-white/90"><Compass className="h-4 w-4" />{t('world.explore')}</a>
              {student && !diag && <Link to={`/app/quiz?type=diagnostic&subject=${subject.slug}`} className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/70 px-5 py-2 font-black hover:bg-white/10"><Sparkles className="h-4 w-4" />{t('subject.takeDiagnostic')}</Link>}
              {student && diag && <Link to={`/app/path/${subject.slug}`} className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/70 px-5 py-2 font-black hover:bg-white/10"><MapIcon className="h-4 w-4" />{t('nav.olympPath')}</Link>}
              {slug === 'english' && <Link to={inApp ? '/app/flashcards' : '/flashcards'} className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/70 px-5 py-2 font-black hover:bg-white/10"><Layers className="h-4 w-4" />{t('cards.worldLink')}</Link>}
              {!inApp && <Link to="/register" className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/70 px-5 py-2 font-black hover:bg-white/10">{t('world.startFree')}</Link>}
            </div>
          </div>
          <div className="relative h-56 sm:h-72"><HeroScene slug={slug as WorldSlug} /></div>
        </div>
        {/* grade selector */}
        <div className="relative z-10 flex flex-wrap items-center gap-2 border-t border-white/15 bg-black/10 px-6 py-3 sm:px-10">
          <span className="mr-1 text-sm font-black uppercase tracking-wider text-white/80">{t('common.grade')}</span>
          {GRADES.map((g) => (
            <button key={g} onClick={() => setGrade(g)} aria-pressed={grade === g}
              className={clsx('h-10 min-w-10 rounded-xl px-3 font-black transition', grade === g ? 'bg-white text-ink shadow-soft' : 'bg-white/15 hover:bg-white/25')}>{g}</button>
          ))}
          <span className="ml-auto text-sm font-bold text-white/85">{t('world.topicsInGrade', { n: gradeTopics.length, g: grade })}</span>
        </div>
      </section>

      {/* ---------------- progress / recommended / recent */}
      {student && (
        <section className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-3xl bg-white p-5 shadow-soft">
            <p className="text-xs font-black uppercase tracking-wider text-ink-soft">{t('world.progress', { g: grade })}</p>
            <p className="mt-1 text-3xl font-black" style={{ color: w.c[0] }}>{mastered}<span className="text-lg text-ink-soft"> / {gradeTopics.length}</span></p>
            <ProgressBar value={gradeTopics.length ? (100 * mastered) / gradeTopics.length : 0} color={w.c[0]} className="my-2" />
            <p className="text-sm text-ink-soft">{t('world.progressText', { m: mastered, s: started })}</p>
          </div>
          <div className="rounded-3xl p-5 text-white shadow-soft" style={{ background: `linear-gradient(135deg, ${w.c[0]}, ${w.c[1]})` }}>
            <p className="text-xs font-black uppercase tracking-wider text-white/80">{t('world.recommended')}</p>
            {recommended ? (<>
              <p className="mt-1 text-xl font-black">{tr(recommended, 'title', lang)}</p>
              <p className="text-sm text-white/85">{t('common.gradeN', { n: recommended.grade })}{current ? ` · ${t('world.fromPath')}` : ''}</p>
              <Link to={topicHref(recommended.id, true)} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-black text-ink">{t('world.exploreTopic')}<ArrowRight className="h-4 w-4" /></Link>
            </>) : <p className="mt-2 flex items-center gap-2 font-bold"><Trophy className="h-5 w-5" />{t('world.allMastered')}</p>}
          </div>
          <div className="rounded-3xl bg-white p-5 shadow-soft">
            <p className="text-xs font-black uppercase tracking-wider text-ink-soft">{t('world.recent')}</p>
            {recent.length === 0 ? <p className="mt-2 text-sm text-ink-soft">{t('world.noRecent')}</p> : (
              <ul className="mt-2 space-y-2">
                {recent.map(({ p, topic }) => (
                  <li key={p.id}><Link to={topicHref(topic.id, true)} className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-page">
                    <Clock className="h-4 w-4 shrink-0 text-ink-soft" /><span className="flex-1 truncate font-bold">{tr(topic, 'title', lang)}</span>
                    <span className="text-xs text-ink-soft">{formatDate(p.last_activity_at, lang)}</span></Link></li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
      {student && !diag && <OlySays mood="thinking"><p className="font-bold">{t('subject.diagnosticOffer')}</p><Link to={`/app/quiz?type=diagnostic&subject=${subject.slug}`} className="mt-2 inline-flex items-center gap-1 font-black text-brand">{t('subject.takeDiagnostic')}<ArrowRight className="h-4 w-4" /></Link></OlySays>}

      {/* ---------------- interactive activities */}
      {(labs.length > 0 || acts.length > 0) && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-2xl font-black"><FlaskConical className="h-6 w-6" style={{ color: w.c[0] }} />{t('world.activities')}</h2>
          <div className="flex snap-x gap-3 overflow-x-auto pb-2">
            {[...labs.map((l) => ({ key: l.id, href: l.href, emoji: l.emoji, color: l.color, title: triText(l.title, lang), text: triText(l.text, lang), badge: slug === 'biology' || l.id === 'geometry' ? '3D' : '' })), ...acts.map((a) => ({ key: a.id, href: a.href, emoji: a.emoji, color: a.color, title: t(a.title), text: t(a.text), badge: '' }))].map((a) => (
              <Link key={a.key} to={a.href} className="card-lift group relative w-64 shrink-0 snap-start overflow-hidden rounded-3xl bg-white shadow-soft">
                <div className="flex h-24 items-center justify-center" style={{ background: `radial-gradient(circle at 30% 30%, #fff, ${a.color}66 60%, ${a.color})` }}>
                  <span className="text-5xl transition-transform group-hover:scale-110" aria-hidden>{a.emoji}</span>
                  {a.badge && <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-xs font-black">{a.badge}</span>}
                </div>
                <div className="p-4"><p className="font-black">{a.title}</p><p className="mt-1 line-clamp-2 text-sm text-ink-soft">{a.text}</p></div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ---------------- topics */}
      <section id="topics" className="scroll-mt-24">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-black">{t('world.topicsTitle', { g: grade })}</h2>
          <label className="relative w-full sm:w-72">
            <span className="sr-only">{t('world.search')}</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('world.search')}
              className="w-full rounded-2xl border-2 border-black/10 bg-white py-2.5 pl-9 pr-3 outline-none focus:border-brand" />
          </label>
        </div>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <button onClick={() => setCat('')} aria-pressed={!cat} className={clsx('rounded-full px-3 py-1.5 text-sm font-bold', !cat ? 'bg-ink text-white' : 'bg-white shadow-soft')}>{t('common.all')}</button>
          {categories.map((c) => (
            <button key={c} onClick={() => setCat(cat === c ? '' : c)} aria-pressed={cat === c}
              className={clsx('rounded-full px-3 py-1.5 text-sm font-bold transition', cat === c ? 'text-white' : 'bg-white shadow-soft')}
              style={cat === c ? { background: categoryColor[c] } : undefined}>{t(`categories.${c}`, { defaultValue: c })}</button>
          ))}
          <span className="mx-1 hidden h-6 w-px bg-black/10 sm:block" />
          <select value={diff} onChange={(e) => setDiff(e.target.value)} aria-label={t('world.difficulty')} className="rounded-full border-2 border-black/10 bg-white px-3 py-1.5 text-sm font-bold">
            <option value="">{t('world.anyDifficulty')}</option>
            {(['easy', 'medium', 'hard', 'olympiad'] as const).map((d) => <option key={d} value={d}>{t(`difficulty.${d}`)}</option>)}
          </select>
          {student && (
            <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t('subject.status')} className="rounded-full border-2 border-black/10 bg-white px-3 py-1.5 text-sm font-bold">
              <option value="">{t('world.anyStatus')}</option>
              {(['not_started', 'in_progress', 'needs_review', 'mastered'] as const).map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
            </select>
          )}
          {filtersOn && <button onClick={() => { setQ(''); setCat(''); setDiff(''); setStatus(''); }} className="inline-flex items-center gap-1 text-sm font-bold text-brand"><X className="h-4 w-4" />{t('world.clear')}</button>}
        </div>
        {student && grade < (student.grade ?? grade) && <p className="mb-3 rounded-2xl bg-sky/10 p-3 text-sm">{t('subject.reviewEarlier')}</p>}
        {student && grade > (student.grade ?? grade) && <p className="mb-3 rounded-2xl bg-sun/15 p-3 text-sm">{t('subject.challengeHigher')}</p>}
        {shown.length === 0 ? (
          <OlySays mood="thinking"><p className="font-bold">{t('world.nothingFound')}</p></OlySays>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((topic) => {
              const p = byTopic.get(topic.id);
              const st = p?.status ?? 'not_started';
              return (
                <li key={topic.id}>
                  <Link to={topicHref(topic.id, inApp)} className="card-lift group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-soft focus-visible:outline focus-visible:outline-4 focus-visible:outline-brand/40">
                    <TopicArt code={topic.code} category={topic.category} subject={slug as WorldSlug} />
                    <div className="flex flex-1 flex-col p-4">
                      <div className="mb-1 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full px-2 py-0.5 text-xs font-black text-white" style={{ background: categoryColor[topic.category ?? ''] ?? w.c[0] }}>{t(`categories.${topic.category}`, { defaultValue: topic.category ?? '' })}</span>
                        <span className={clsx('rounded-full px-2 py-0.5 text-xs font-black', DIFF_STYLE[topic.difficulty])}>{t(`difficulty.${topic.difficulty}`)}</span>
                        {st === 'mastered' && <CheckCircle2 className="h-4 w-4 text-mint" aria-label={t('status.mastered')} />}
                      </div>
                      <h3 className="text-lg font-black leading-snug">{tr(topic, 'title', lang)}</h3>
                      <p className="mt-1 flex-1 text-sm text-ink-soft">{tr(topic, 'description', lang)}</p>
                      {student && (
                        <div className="mt-3">
                          <ProgressBar value={p?.mastery_score ?? 0} color={w.c[0]} />
                          <p className="mt-1 text-xs font-bold text-ink-soft">{t(`status.${st}`)}{p ? ` · ${p.mastery_score}%` : ''}</p>
                        </div>
                      )}
                      <span className="mt-3 inline-flex items-center gap-1 font-black" style={{ color: w.c[0] }}>{t('world.exploreTopic')}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {student && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-5 shadow-soft">
          <p className="font-bold">{t('world.practiceCta')}</p>
          <Link to={`/app/practice?subject=${subject.slug}`} className="inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 font-black text-white" style={{ background: w.c[0] }}><Target className="h-4 w-4" />{t('nav.practiceZone')}</Link>
        </section>
      )}
    </div>
  );
}
