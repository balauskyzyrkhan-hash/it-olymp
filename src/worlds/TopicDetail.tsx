import { lazy, Suspense, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { ArrowLeft, ArrowRight, BookOpen, Bot, CheckCircle2, FlaskConical, Lightbulb, ListChecks, Lock, LogIn, RotateCcw, Sparkles, Target, Trophy } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { completeLesson, getLessonCompletions, getLessons, getMasterySettings, getProgress, getQuestions, getSubjects, getTopics } from '../lib/api';
import { tr } from '../lib/localize';
import { Badge, Button, ErrorBox, Loading, ProgressBar, useAsync } from '../components/ui';
import { OlySays } from '../components/Oly';
import { TopicArt } from './art';
import { categoryColor, isWorld, worlds, type WorldSlug } from './theme';
import { labsForTopic, type BioLabId } from '../labs/registry';
import { triText } from '../labs/LabViewer';
import { worldActivities } from './activities';
import { topicHref } from './SubjectWorld';

const BioModel = lazy(() => import('../labs/LabPages').then((m) => ({ default: m.BioModel })));
const GeometryExplorer = lazy(() => import('../labs/LabPages').then((m) => ({ default: m.GeometryExplorer })));

/** Tiny, safe Markdown subset used by lessons: ## headings, - bullets, 1. lists, **bold**, blank-line paragraphs. */
function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith('**') && p.endsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>));
}
export function parseLesson(md: string) {
  const sections: { title: string | null; blocks: { kind: 'p' | 'ul' | 'ol'; items: string[] }[] }[] = [{ title: null, blocks: [] }];
  for (const raw of md.replace(/\r/g, '').split('\n')) {
    const line = raw.trimEnd();
    const cur = sections[sections.length - 1];
    if (/^##\s+/.test(line)) { sections.push({ title: line.replace(/^##\s+/, ''), blocks: [] }); continue; }
    const last = cur.blocks[cur.blocks.length - 1];
    const ul = line.match(/^\s*[-•]\s+(.*)/); const ol = line.match(/^\s*\d+[.)]\s+(.*)/);
    if (ul) { if (last?.kind === 'ul') last.items.push(ul[1]); else cur.blocks.push({ kind: 'ul', items: [ul[1]] }); continue; }
    if (ol) { if (last?.kind === 'ol') last.items.push(ol[1]); else cur.blocks.push({ kind: 'ol', items: [ol[1]] }); continue; }
    if (!line.trim()) { cur.blocks.push({ kind: 'p', items: [] }); continue; }
    if (last?.kind === 'p' && last.items.length) last.items[last.items.length - 1] += ' ' + line.trim();
    else if (last?.kind === 'p') last.items.push(line.trim()); else cur.blocks.push({ kind: 'p', items: [line.trim()] });
  }
  return sections.map((s) => ({ ...s, blocks: s.blocks.filter((b) => b.items.length) })).filter((s) => s.title || s.blocks.length);
}
const SECTION_ICON = [Sparkles, ListChecks, BookOpen, Lightbulb, CheckCircle2, Target];

export function LessonBody({ md, color }: { md: string; color: string }) {
  const sections = parseLesson(md);
  return (
    <div className="space-y-4">
      {sections.map((s, i) => {
        const Icon = SECTION_ICON[i % SECTION_ICON.length];
        return (
          <section key={i} className="rounded-3xl bg-white p-5 shadow-soft">
            {s.title && <h3 className="mb-2 flex items-center gap-2 text-lg font-black"><span className="flex h-8 w-8 items-center justify-center rounded-xl text-white" style={{ background: color }}><Icon className="h-4 w-4" /></span>{s.title}</h3>}
            {s.blocks.map((b, j) => b.kind === 'p'
              ? b.items.map((p, k) => <p key={`${j}-${k}`} className="mb-2 leading-relaxed">{inline(p)}</p>)
              : b.kind === 'ul'
                ? <ul key={j} className="mb-2 space-y-1.5">{b.items.map((x, k) => <li key={k} className="flex gap-2"><span className="mt-2 h-2 w-2 shrink-0 rounded-full" style={{ background: color }} /><span>{inline(x)}</span></li>)}</ul>
                : <ol key={j} className="mb-2 space-y-1.5">{b.items.map((x, k) => <li key={k} className="flex gap-2"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black text-white" style={{ background: color }}>{k + 1}</span><span>{inline(x)}</span></li>)}</ol>)}
          </section>
        );
      })}
    </div>
  );
}

export default function TopicDetail() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'kk' | 'ru' | 'en';
  const { profile } = useAuth();
  const student = profile?.role === 'student' ? profile : null;
  const inApp = !!profile;
  const [busy, setBusy] = useState<string | null>(null);

  const { data, error, loading, reload } = useAsync(async () => {
    const all = (await getTopics()).filter((x) => x.is_published || x.id === id);
    const topic = all.find((x) => x.id === id);
    if (!topic) return null;
    const subjects = await getSubjects();
    const subject = subjects.find((s) => s.id === topic.subject_id)!;
    const siblings = all.filter((x) => x.subject_id === topic.subject_id && x.grade === topic.grade && x.is_published);
    const [lessons, done, progress, settings, questions] = await Promise.all([
      getLessons([topic.id]),
      student ? getLessonCompletions(student.id) : Promise.resolve([]),
      student ? getProgress(student.id, subject.id) : Promise.resolve([]),
      student ? getMasterySettings(student.id) : Promise.resolve(null),
      inApp ? getQuestions({ topicId: topic.id, status: 'published' }) : Promise.resolve([]),
    ]);
    return { topic, subject, siblings, lessons, done: new Set(done.map((d) => d.lesson_id)), p: progress.find((x) => x.topic_id === topic.id), settings, qCount: questions.length };
  }, [id, student?.id]);

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <ErrorBox message={t('quiz.notFound')} />;
  const { topic, subject, siblings, lessons, done, p, settings, qCount } = data;
  const slug = (isWorld(subject.slug) ? subject.slug : 'math') as WorldSlug;
  const w = worlds[slug];
  const color = w.c[0];
  const idx = siblings.findIndex((x) => x.id === topic.id);
  const prev = siblings[idx - 1]; const next = siblings[idx + 1];
  const labs = labsForTopic(topic.code);
  const bioLab = labs.find((l) => l.href.includes('/bio/'));
  const geoLab = labs.find((l) => l.href.endsWith('/math/geometry'));
  const acts = worldActivities(slug, inApp).filter((a) => a.id !== 'olympiad');
  const worldHref = `${inApp ? '/app' : ''}/subjects/${subject.slug}?grade=${topic.grade}`;
  const challengeOpen = !!settings && (p?.mastery_score ?? 0) >= settings.review_below && (p?.total_answers ?? 0) >= 3;

  async function markRead(lessonId: string) {
    if (!student) return;
    setBusy(lessonId);
    try { await completeLesson(student.id, lessonId); await reload(); } finally { setBusy(null); }
  }

  return (
    <div className="space-y-6">
      <Link to={worldHref} className="inline-flex items-center gap-1 text-sm font-black" style={{ color }}><ArrowLeft className="h-4 w-4" />{t('world.backTo', { s: tr(subject, 'name', lang) })}</Link>

      {/* hero: 3D model where we have one, otherwise the illustration */}
      <section className="overflow-hidden rounded-4xl bg-white shadow-soft">
        <div className="grid lg:grid-cols-[1fr_1.1fr]">
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <div className="mb-2 flex flex-wrap gap-1.5">
              <span className="rounded-full px-2.5 py-0.5 text-xs font-black text-white" style={{ background: color }}>{w.brand}</span>
              <span className="rounded-full bg-page px-2.5 py-0.5 text-xs font-black">{t('common.gradeN', { n: topic.grade })}</span>
              {topic.category && <span className="rounded-full px-2.5 py-0.5 text-xs font-black text-white" style={{ background: categoryColor[topic.category] ?? color }}>{t(`categories.${topic.category}`, { defaultValue: topic.category })}</span>}
              <span className="rounded-full bg-page px-2.5 py-0.5 text-xs font-black">{t(`difficulty.${topic.difficulty}`)}</span>
            </div>
            <h1 className="text-3xl font-black leading-tight sm:text-4xl">{tr(topic, 'title', lang)}</h1>
            <p className="mt-2 text-lg text-ink-soft">{tr(topic, 'description', lang)}</p>
            {student && (
              <div className="mt-4 max-w-sm">
                <div className="flex justify-between text-sm font-bold"><span>{t('topic.yourMastery')}</span><span style={{ color }}>{p?.mastery_score ?? 0}%</span></div>
                <ProgressBar value={p?.mastery_score ?? 0} color={color} className="mt-1" />
                <p className="mt-1 text-xs text-ink-soft">{t(`status.${p?.status ?? 'not_started'}`)}{p ? ` · ${t('subject.answersStat', { c: p.correct_answers, n: p.total_answers })}` : ''}</p>
              </div>
            )}
          </div>
          <div className="relative min-h-[260px]" style={{ background: w.c[3] }}>
            {bioLab ? (
              <Suspense fallback={<Loading />}><div className="p-3"><BioModel id={bioLab.href.split('/').pop() as BioLabId} color={bioLab.color} compact /></div></Suspense>
            ) : geoLab ? (
              <Suspense fallback={<Loading />}><div className="p-3"><GeometryExplorer compact /></div></Suspense>
            ) : <TopicArt code={topic.code} category={topic.category} subject={slug} className="h-full min-h-[260px]" />}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* lesson */}
        <div className="space-y-4">
          <h2 className="flex items-center gap-2 text-2xl font-black"><BookOpen className="h-6 w-6" style={{ color }} />{t('world.lesson')}</h2>
          {lessons.length === 0 ? (
            <OlySays mood="thinking"><p className="font-bold">{t('world.lessonSoon')}</p><p className="text-sm text-ink-soft">{t('world.lessonSoonText')}</p></OlySays>
          ) : lessons.map((l) => (
            <div key={l.id} className="space-y-3">
              {lessons.length > 1 && <h3 className="font-black">{tr(l, 'title', lang) || tr(topic, 'title', lang)}</h3>}
              <LessonBody md={tr(l, 'content', lang)} color={color} />
              {l.media_url && <img src={l.media_url} alt="" className="max-h-80 rounded-2xl" loading="lazy" />}
              {student && (done.has(l.id)
                ? <Badge color="mint"><CheckCircle2 className="h-3 w-3" />{t('topic.read')}</Badge>
                : <Button size="sm" variant="secondary" loading={busy === l.id} onClick={() => markRead(l.id)}>{t('topic.markRead')}</Button>)}
            </div>
          ))}
        </div>

        {/* practice + activities */}
        <aside className="space-y-4">
          <div className="space-y-3 rounded-3xl bg-white p-5 shadow-soft">
            <h2 className="flex items-center gap-2 text-lg font-black"><Target className="h-5 w-5" style={{ color }} />{t('world.practiceTitle')}</h2>
            {!inApp ? (<>
              <p className="text-sm text-ink-soft">{t('world.loginToPractice')}</p>
              <Link to="/login" className="block"><Button className="w-full"><LogIn className="h-4 w-4" />{t('nav.login')}</Button></Link>
            </>) : !student ? <p className="text-sm text-ink-soft">{t('world.questionsCount', { n: qCount })}</p> : qCount === 0 ? (
              <p className="rounded-2xl bg-page p-3 text-sm">{t('world.noQuestionsYet')}</p>
            ) : (<>
              <p className="text-sm text-ink-soft">{t('world.questionsCount', { n: qCount })}</p>
              <Link to={`/app/quiz?type=practice&topic=${topic.id}`} className="block"><Button className="w-full"><Target className="h-4 w-4" />{t('topic.practice')}</Button></Link>
              <Link to={`/app/quiz?type=practice&topic=${topic.id}&difficulty=easy`} className="block"><Button variant="secondary" className="w-full"><RotateCcw className="h-4 w-4" />{t('topic.easyPractice')}</Button></Link>
              {challengeOpen
                ? <Link to={`/app/quiz?type=topic_challenge&topic=${topic.id}`} className="block"><Button variant="success" className="w-full"><Trophy className="h-4 w-4" />{t('world.topicQuiz')}</Button></Link>
                : <div className="flex items-center gap-2 rounded-2xl bg-black/5 p-3 text-sm text-ink-soft"><Lock className="h-4 w-4 shrink-0" />{t('topic.challengeLocked', { n: settings?.review_below ?? 60 })}</div>}
              {settings && <p className="text-xs text-ink-soft">{t('topic.masteryRule', { threshold: settings.threshold, min: settings.min_answers })}</p>}
            </>)}
          </div>

          {inApp && isWorld(subject.slug) && (
            <Link to={`/app/mentors?subject=${subject.slug}&topic=${topic.id}`} className="card-lift flex items-center gap-3 rounded-3xl bg-white p-4 shadow-soft">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl text-white" style={{ background: w.gradient }}><Bot className="h-5 w-5" /></span>
              <span className="flex-1 font-black">{t('mentor.ask')}</span><ArrowRight className="h-4 w-4 text-ink-soft" />
            </Link>
          )}

          {(labs.length > 0 || acts.length > 0) && (
            <div className="space-y-2 rounded-3xl bg-white p-5 shadow-soft">
              <h2 className="flex items-center gap-2 text-lg font-black"><FlaskConical className="h-5 w-5" style={{ color }} />{t('world.interactive')}</h2>
              {labs.map((l) => (
                <Link key={l.id} to={(inApp ? '/app' : '') + l.href} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-page">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl text-2xl" style={{ background: `${l.color}33` }} aria-hidden>{l.emoji}</span>
                  <span className="flex-1"><span className="block font-black">{triText(l.title, lang)}</span><span className="text-xs font-bold text-ink-soft">{l.href.includes('/bio/') || l.id === 'geometry' ? '3D · ' : ''}{t('labs.tryNow')}</span></span>
                  <ArrowRight className="h-4 w-4 text-ink-soft" />
                </Link>
              ))}
              {labs.length === 0 && acts.map((a) => (
                <Link key={a.id} to={a.href} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-page">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl text-2xl" style={{ background: `${a.color}33` }} aria-hidden>{a.emoji}</span>
                  <span className="flex-1 font-black">{t(a.title)}</span><ArrowRight className="h-4 w-4 text-ink-soft" />
                </Link>
              ))}
            </div>
          )}
        </aside>
      </div>

      {/* navigation between topics */}
      <nav className="grid gap-3 sm:grid-cols-3" aria-label={t('world.topicNav')}>
        {prev ? <Link to={topicHref(prev.id, inApp)} className="card-lift rounded-3xl bg-white p-4 shadow-soft"><span className="flex items-center gap-1 text-xs font-black uppercase text-ink-soft"><ArrowLeft className="h-3 w-3" />{t('world.prevTopic')}</span><span className="font-black">{tr(prev, 'title', lang)}</span></Link> : <span />}
        <Link to={worldHref} className="card-lift flex items-center justify-center rounded-3xl p-4 text-center font-black text-white shadow-soft" style={{ background: w.gradient }}>{t('world.backToSubject')}</Link>
        {next ? <Link to={topicHref(next.id, inApp)} className={clsx('card-lift rounded-3xl bg-white p-4 text-right shadow-soft')}><span className="flex items-center justify-end gap-1 text-xs font-black uppercase text-ink-soft">{t('world.nextTopic')}<ArrowRight className="h-3 w-3" /></span><span className="font-black">{tr(next, 'title', lang)}</span></Link> : <span />}
      </nav>
    </div>
  );
}
