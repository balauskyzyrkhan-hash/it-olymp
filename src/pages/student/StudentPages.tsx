import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import {
  BookOpen, CalendarDays, CheckCircle2, ClipboardList, Compass, Flame, Lock, Map as MapIcon, PlayCircle, RotateCcw, Sparkles, Star, Target, Trophy,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import {
  completeLesson, getAchievements, getAssignmentsForClasses, getAttempts, getDiagnostics, getLessonCompletions, getLessons,
  getMasterySettings, getProgress, getStudentAchievements, getStudentClasses, getSubjectBySlug, getSubjects, getSubmissions, getTopics, getXp,
} from '../../lib/api';
import { formatDate, pct, tr } from '../../lib/localize';
import { statusColor, summarize } from '../../lib/progress';
import { GRADES, type Progress, type Topic } from '../../lib/types';
import { OlySays } from '../../components/Oly';
import { IconByName, SubjectBadge, subjectGradient } from '../../components/SubjectIcon';
import { Badge, Button, Card, DemoBadge, Empty, ErrorBox, Loading, PageTitle, ProgressBar, Select, useAsync } from '../../components/ui';
import { HeroScene } from '../../worlds/art';
import { isWorld, worlds } from '../../worlds/theme';
import { triText } from '../../labs/LabViewer';

// =================================================================== DASHBOARD
export function StudentDashboard() {
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const uid = profile!.id; const grade = profile!.grade ?? 7;

  const { data, error, loading, reload } = useAsync(async () => {
    const [subjects, topics, progress, xp, attempts, ach, mine, classes] = await Promise.all([
      getSubjects(), getTopics(undefined, grade), getProgress(uid), getXp(uid), getAttempts(uid, { limit: 6, completed: true }),
      getAchievements(), getStudentAchievements(uid), getStudentClasses(uid),
    ]);
    const assignments = await getAssignmentsForClasses(classes.map((c) => c.id));
    const subs = await getSubmissions(assignments.map((a) => a.id), uid);
    const open = assignments.filter((a) => !subs.some((s) => s.assignment_id === a.id));
    return { subjects, topics, progress, xp, attempts, ach, mine, open };
  }, [uid, grade]);

  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? ''} onRetry={reload} />;

  const chosen = data.subjects.filter((s) => !profile!.selected_subjects?.length || profile!.selected_subjects.includes(s.slug));
  const summaries = chosen.map((s) => summarize(s, data.topics, data.progress, grade));
  const lastProgress = [...data.progress].filter((p) => p.last_activity_at && p.status !== 'mastered')
    .sort((a, b) => (b.last_activity_at ?? '').localeCompare(a.last_activity_at ?? ''))[0];
  const continueTopic = lastProgress ? data.topics.find((x) => x.id === lastProgress.topic_id) : undefined;
  const level = data.xp?.current_level ?? 1; const totalXp = data.xp?.total_xp ?? 0;
  const tip = t(`oly.tips.${new Date().getDate() % 5}`);

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <Card className="text-white" style={{ background: 'linear-gradient(135deg,#7558DB,#62B9F4)' }}>
          <OlySays size={90}>
            <p className="text-lg font-black text-ink">{t('dashboard.welcome', { name: profile!.display_name })}</p>
            <p className="text-sm text-ink-soft">{tip}</p>
          </OlySays>
        </Card>
        <Card className="flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-ink-soft">{t('common.gradeN', { n: grade })} · {t(`stages.${profile!.learning_stage}`)}</p>
              <p className="text-2xl font-black">{t('dashboard.level', { n: level })}</p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sun text-white"><Star className="h-7 w-7" /></div>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-sm font-bold"><span>{totalXp} XP</span><span className="text-ink-soft">{level * 250} XP</span></div>
            <ProgressBar value={((totalXp % 250) / 250) * 100} color="#FFB84D" label="XP" />
          </div>
          <p className="text-sm text-ink-soft"><Trophy className="mr-1 inline h-4 w-4 text-sun" />{t('dashboard.badges', { n: data.mine.length, total: data.ach.length })}</p>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Link to={continueTopic ? `/app/topics/${continueTopic.id}` : '/app/path'} className="card-lift">
          <Card className="h-full">
            <PlayCircle className="mb-2 h-8 w-8 text-brand" />
            <p className="font-black">{t('dashboard.continue')}</p>
            <p className="text-sm text-ink-soft">{continueTopic ? tr(continueTopic, 'title', lang) : t('dashboard.continueEmpty')}</p>
          </Card>
        </Link>
        <Link to="/app/quiz?type=daily" className="card-lift">
          <Card className="h-full">
            <Flame className="mb-2 h-8 w-8 text-coral" />
            <p className="font-black">{t('dashboard.dailyChallenge')}</p>
            <p className="text-sm text-ink-soft">{t('dashboard.dailyText')}</p>
          </Card>
        </Link>
        <Link to="/app/assignments" className="card-lift">
          <Card className="h-full">
            <ClipboardList className="mb-2 h-8 w-8 text-mint" />
            <p className="font-black">{t('nav.assignments')}</p>
            <p className="text-sm text-ink-soft">{data.open.length ? t('dashboard.openAssignments', { n: data.open.length }) : t('dashboard.noAssignments')}</p>
          </Card>
        </Link>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-black">{t('dashboard.chooseSubject')}</h2><Link to="/app/subjects" className="text-sm font-bold text-brand">{t('common.all')} →</Link></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {summaries.map((s) => (
            <Link key={s.subject.id} to={`/app/subjects/${s.subject.slug}`} className="card-lift">
              <Card className="h-full">
                <div className="flex items-center gap-3">
                  <SubjectBadge subject={s.subject} />
                  <div className="min-w-0"><p className="text-xs font-black uppercase tracking-widest" style={{ color: s.subject.color }}>{s.subject.brand_name}</p><p className="truncate font-black">{tr(s.subject, 'name', lang)}</p></div>
                </div>
                <div className="mt-4 mb-1 flex justify-between text-sm"><span className="text-ink-soft">{t('subject.mastered', { n: s.mastered, total: s.topics.length })}</span><b>{s.avg}%</b></div>
                <ProgressBar value={s.avg} color={s.subject.color} />
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-lg font-black">{t('dashboard.quickLinks')}</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { to: '/app/path', icon: MapIcon, label: t('nav.olympPath'), c: '#7558DB' },
              { to: '/app/practice', icon: Target, label: t('nav.practiceZone'), c: '#FF8295' },
              { to: '/app/progress', icon: Sparkles, label: t('nav.myProgress'), c: '#62B9F4' },
              { to: '/app/achievements', icon: Trophy, label: t('nav.achievements'), c: '#FFB84D' },
            ].map((l) => (
              <Link key={l.to} to={l.to} className="flex items-center gap-2 rounded-2xl bg-page p-3 font-bold hover:bg-brand-light">
                <l.icon className="h-5 w-5" style={{ color: l.c }} />{l.label}
              </Link>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="mb-3 text-lg font-black">{t('dashboard.recent')}</h2>
          {data.attempts.length === 0 ? <p className="text-ink-soft">{t('dashboard.noActivity')}</p> : (
            <ul className="divide-y divide-black/5">
              {data.attempts.map((a) => {
                const s = data.subjects.find((x) => x.id === a.subject_id);
                return (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-2">
                    <div className="flex items-center gap-2">{s && <SubjectBadge subject={s} size={32} />}<div><p className="text-sm font-bold">{t(`testTypes.${a.test_type}`)}</p><p className="text-xs text-ink-soft">{formatDate(a.completed_at, lang, true)}</p></div></div>
                    <Badge color={pct(a.score ?? 0, a.total_score ?? 0) >= 80 ? 'mint' : 'sky'}>{a.score}/{a.total_score}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

// =================================================================== MY SUBJECTS
export function MySubjects() {
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const grade = profile!.grade ?? 7;
  const { data, error, loading } = useAsync(async () => {
    const [subjects, topics, progress] = await Promise.all([getSubjects(), getTopics(undefined, grade), getProgress(profile!.id)]);
    return subjects.map((s) => summarize(s, topics, progress, grade));
  }, [grade]);
  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? ''} />;
  return (
    <div>
      <PageTitle title={t('nav.mySubjects')} subtitle={t('subject.listSubtitle', { n: grade })} />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {data.map((s) => (
          <Link key={s.subject.id} to={`/app/subjects/${s.subject.slug}`} className="card-lift group overflow-hidden rounded-4xl bg-white shadow-soft">
            {isWorld(s.subject.slug) && (
              <div className="relative h-36 overflow-hidden" style={{ background: worlds[s.subject.slug].gradient }}>
                <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-110"><HeroScene slug={s.subject.slug} /></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 text-white drop-shadow"><p className="text-xs font-black uppercase tracking-widest">{worlds[s.subject.slug].brand}</p><p className="text-2xl font-black">{tr(s.subject, 'name', lang)}</p></div>
              </div>
            )}
            <div className="space-y-2 p-5">
              <p className="text-sm text-ink-soft">{isWorld(s.subject.slug) ? triText(worlds[s.subject.slug].tagline, lang) : tr(s.subject, 'description', lang)}</p>
              <div className="flex justify-between text-sm"><span>{t('subject.mastered', { n: s.mastered, total: s.topics.length })}</span><b>{s.avg}%</b></div>
              <ProgressBar value={s.avg} color={isWorld(s.subject.slug) ? worlds[s.subject.slug].c[0] : s.subject.color} />
              {s.review > 0 && <Badge color="coral">{t('subject.toReview', { n: s.review })}</Badge>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

// =================================================================== SUBJECT OVERVIEW
export function SubjectOverview() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const [grade, setGrade] = useState(profile!.grade ?? 7);
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');

  const { data, error, loading } = useAsync(async () => {
    const subject = await getSubjectBySlug(slug ?? '');
    if (!subject) return null;
    const [topics, progress, diags] = await Promise.all([getTopics(subject.id), getProgress(profile!.id, subject.id), getDiagnostics(profile!.id, subject.id)]);
    return { subject, topics, progress, diag: diags[0] ?? null };
  }, [slug]);

  const shown = useMemo(() => {
    if (!data) return [];
    const byTopic = new Map(data.progress.map((p) => [p.topic_id, p]));
    return data.topics.filter((x) => x.grade === grade && (!category || x.category === category)
      && (!status || (byTopic.get(x.id)?.status ?? 'not_started') === status));
  }, [data, grade, category, status]);

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} />;
  if (!data) return <Empty title={t('quiz.notFound')} />;
  const { subject, progress, diag } = data;
  const byTopic = new Map(progress.map((p) => [p.topic_id, p]));
  const categories = [...new Set(data.topics.filter((x) => x.grade === grade).map((x) => x.category).filter(Boolean))] as string[];
  const ownGrade = profile!.grade ?? 7;

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-4xl p-6 text-white shadow-soft sm:p-8" style={{ background: subjectGradient(subject) }}>
        <p className="text-sm font-black uppercase tracking-widest text-white/80">{subject.brand_name}</p>
        <h1 className="text-3xl font-black sm:text-4xl">{tr(subject, 'name', lang)}</h1>
        <p className="mt-1 max-w-2xl text-white/90">{tr(subject, 'description', lang)}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {!diag
            ? <Link to={`/app/quiz?type=diagnostic&subject=${subject.slug}`}><Button variant="white"><Compass className="h-4 w-4" />{t('subject.takeDiagnostic')}</Button></Link>
            : <Link to={`/app/path/${subject.slug}`}><Button variant="white"><MapIcon className="h-4 w-4" />{t('nav.olympPath')}</Button></Link>}
          <Link to={`/app/practice?subject=${subject.slug}`}><Button variant="ghost" className="border-2 border-white/60 text-white hover:bg-white/10"><Target className="h-4 w-4" />{t('nav.practiceZone')}</Button></Link>
        </div>
      </div>

      {!diag && (
        <OlySays mood="thinking"><p className="font-bold">{t('subject.diagnosticOffer')}</p></OlySays>
      )}

      {diag && <DiagnosticCard diag={diag} topics={data.topics} color={subject.color} />}

      <Card>
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <div>
            <p className="mb-1 text-sm font-bold">{t('common.grade')}</p>
            <div className="flex gap-1">
              {GRADES.map((g) => (
                <button key={g} onClick={() => setGrade(g)} aria-pressed={grade === g}
                  className={clsx('h-10 w-10 rounded-xl font-black', grade === g ? 'bg-brand text-white' : 'bg-brand-light text-brand-dark')}>{g}</button>
              ))}
            </div>
          </div>
          {categories.length > 1 && (
            <label className="min-w-[10rem]"><span className="mb-1 block text-sm font-bold">{t('subject.category')}</span>
              <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">{t('common.all')}</option>
                {categories.map((c) => <option key={c} value={c}>{t(`categories.${c}`, { defaultValue: c })}</option>)}
              </Select>
            </label>
          )}
          <label className="min-w-[10rem]"><span className="mb-1 block text-sm font-bold">{t('subject.status')}</span>
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">{t('common.all')}</option>
              {(['not_started', 'in_progress', 'needs_review', 'mastered'] as const).map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
            </Select>
          </label>
        </div>
        {grade < ownGrade && <p className="mb-3 rounded-2xl bg-sky/10 p-3 text-sm">{t('subject.reviewEarlier')}</p>}
        {grade > ownGrade && <p className="mb-3 rounded-2xl bg-sun/15 p-3 text-sm">{t('subject.challengeHigher')}</p>}
        {shown.length === 0 ? <Empty title={t('subject.noTopics')} /> : (
          <ul className="grid gap-3 md:grid-cols-2">
            {shown.map((topic) => <TopicRow key={topic.id} topic={topic} p={byTopic.get(topic.id)} color={subject.color} />)}
          </ul>
        )}
      </Card>
    </div>
  );
}

function TopicRow({ topic, p, color }: { topic: Topic; p?: Progress; color: string }) {
  const { t } = useTranslation();
  const { lang } = useAuth();
  const st = p?.status ?? 'not_started';
  return (
    <li>
      <Link to={`/app/topics/${topic.id}`} className="block rounded-2xl border-2 border-black/5 p-4 transition hover:border-brand/40 hover:bg-brand-light/40">
        <div className="mb-2 flex items-start justify-between gap-2">
          <p className="font-black">{tr(topic, 'title', lang)}</p>
          <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold text-white" style={{ background: statusColor[st] }}>{t(`status.${st}`)}</span>
        </div>
        <ProgressBar value={p?.mastery_score ?? 0} color={color} />
        <p className="mt-1 text-xs text-ink-soft">{p ? t('subject.answersStat', { c: p.correct_answers, n: p.total_answers }) : t('subject.notStartedYet')}</p>
      </Link>
    </li>
  );
}

export function DiagnosticCard({ diag, topics, color }: { diag: NonNullable<Awaited<ReturnType<typeof getDiagnostics>>[number]>; topics: Topic[]; color: string }) {
  const { t } = useTranslation();
  const { lang } = useAuth();
  const rows = diag.topic_results.map((r) => ({ name: tr(topics.find((x) => x.id === r.topic_id), 'title', lang) || '—', percent: r.percent }));
  const weak = [...diag.topic_results].sort((a, b) => a.percent - b.percent).filter((r) => r.percent < 70).slice(0, 2)
    .map((r) => tr(topics.find((x) => x.id === r.topic_id), 'title', lang));
  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-black">{t('diagnostic.result')}</h2>
        <Badge color="brand">{diag.score}/{diag.total_questions} · {pct(diag.score, diag.total_questions)}% · {formatDate(diag.completed_at, lang)}</Badge>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-56">
          <ResponsiveContainer>
            <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} unit="%" />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `${v}%`} />
              <Bar dataKey="percent" fill={color} radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-bold">{t('diagnostic.skills')}</p>
          {diag.category_results.map((c) => (
            <div key={c.category}>
              <div className="flex justify-between text-sm"><span>{t(`skills.${c.category}`)}</span><b>{c.percent}%</b></div>
              <ProgressBar value={c.percent} color="#7558DB" />
            </div>
          ))}
          {weak.length > 0 && <p className="mt-3 rounded-2xl bg-brand-light p-3 text-sm font-bold text-brand-dark">{t('diagnostic.focusOn', { topics: weak.join(', ') })}</p>}
        </div>
      </div>
    </Card>
  );
}

// =================================================================== TOPIC PAGE
export function TopicPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const [busyLesson, setBusyLesson] = useState<string | null>(null);

  const { data, error, loading, reload } = useAsync(async () => {
    const topics = await getTopics();
    const topic = topics.find((x) => x.id === id);
    if (!topic) return null;
    const [subjects, lessons, done, progress, settings] = await Promise.all([
      getSubjects(), getLessons([topic.id]), getLessonCompletions(profile!.id), getProgress(profile!.id), getMasterySettings(profile!.id),
    ]);
    return { topic, subject: subjects.find((s) => s.id === topic.subject_id)!, lessons, done: new Set(done.map((d) => d.lesson_id)), p: progress.find((x) => x.topic_id === topic.id), settings };
  }, [id]);

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return <Empty title={t('quiz.notFound')} />;
  const { topic, subject, lessons, done, p, settings } = data;
  const challengeOpen = (p?.mastery_score ?? 0) >= settings.review_below && (p?.total_answers ?? 0) >= 3;

  async function markRead(lessonId: string) {
    setBusyLesson(lessonId);
    try { await completeLesson(profile!.id, lessonId); await reload(); } finally { setBusyLesson(null); }
  }

  return (
    <div className="space-y-6">
      <Link to={`/app/subjects/${subject.slug}`} className="text-sm font-bold text-brand">← {tr(subject, 'name', lang)}</Link>
      <PageTitle icon={<SubjectBadge subject={subject} size={56} />} title={tr(topic, 'title', lang)}
        subtitle={`${subject.brand_name} · ${t('common.gradeN', { n: topic.grade })}`} />

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-black"><BookOpen className="h-5 w-5 text-brand" />{t('topic.lessons')}</h2>
          {lessons.length === 0 ? <Empty title={t('topic.noLessons')} text={t('topic.noLessonsText')} /> : lessons.map((l) => (
            <Card key={l.id}>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-black">{tr(l, 'title', lang) || tr(topic, 'title', lang)}</h3>
                {l.is_demo && <DemoBadge />}
              </div>
              <div className="prose-lesson whitespace-pre-line">{tr(l, 'content', lang)}</div>
              {l.media_url && <img src={l.media_url} alt="" className="mt-3 max-h-80 rounded-2xl" loading="lazy" />}
              <div className="mt-3">
                {done.has(l.id)
                  ? <Badge color="mint"><CheckCircle2 className="h-3 w-3" />{t('topic.read')}</Badge>
                  : <Button size="sm" variant="secondary" loading={busyLesson === l.id} onClick={() => markRead(l.id)}>{t('topic.markRead')}</Button>}
              </div>
            </Card>
          ))}
        </div>

        <div className="space-y-4">
          <Card>
            <h2 className="mb-2 font-black">{t('topic.yourMastery')}</h2>
            <p className="text-3xl font-black" style={{ color: subject.color }}>{p?.mastery_score ?? 0}%</p>
            <ProgressBar value={p?.mastery_score ?? 0} color={subject.color} className="my-2" />
            <p className="text-sm text-ink-soft">{t('topic.masteryRule', { threshold: settings.threshold, min: settings.min_answers })}</p>
            {p && <p className="mt-2 text-sm">{t('subject.answersStat', { c: p.correct_answers, n: p.total_answers })} · <b>{t(`status.${p.status}`)}</b></p>}
          </Card>
          <Card className="space-y-3">
            <Link to={`/app/quiz?type=practice&topic=${topic.id}`} className="block"><Button className="w-full"><Target className="h-4 w-4" />{t('topic.practice')}</Button></Link>
            <Link to={`/app/quiz?type=practice&topic=${topic.id}&difficulty=easy`} className="block"><Button variant="secondary" className="w-full"><RotateCcw className="h-4 w-4" />{t('topic.easyPractice')}</Button></Link>
            {challengeOpen
              ? <Link to={`/app/quiz?type=topic_challenge&topic=${topic.id}`} className="block"><Button variant="success" className="w-full"><Trophy className="h-4 w-4" />{t('path.stages.challenge')}</Button></Link>
              : <div className="flex items-center gap-2 rounded-2xl bg-black/5 p-3 text-sm text-ink-soft"><Lock className="h-4 w-4 shrink-0" />{t('topic.challengeLocked', { n: settings.review_below })}</div>}
          </Card>
        </div>
      </div>
    </div>
  );
}

// =================================================================== ACHIEVEMENTS
export function Achievements() {
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const { data, error, loading } = useAsync(async () => {
    const [all, mine, xp] = await Promise.all([getAchievements(), getStudentAchievements(profile!.id), getXp(profile!.id)]);
    return { all, mine: new Map(mine.map((m) => [m.achievement_id, m.earned_at])), xp };
  }, []);
  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? ''} />;
  return (
    <div>
      <PageTitle title={t('nav.achievements')} subtitle={t('achievements.subtitle', { xp: data.xp?.total_xp ?? 0, level: data.xp?.current_level ?? 1 })} />
      {data.mine.size === 0 && <div className="mb-5"><OlySays mood="happy"><p className="font-bold">{t('achievements.none')}</p></OlySays></div>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.all.map((a) => {
          const earned = data.mine.get(a.id);
          return (
            <Card key={a.id} className={clsx('flex items-center gap-4', !earned && 'opacity-60')}>
              <div className={clsx('flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl', earned ? 'bg-sun text-white' : 'bg-black/5 text-ink-soft')}>
                {earned ? <IconByName name={a.icon} className="h-7 w-7" /> : <Lock className="h-6 w-6" />}
              </div>
              <div>
                <p className="font-black">{tr(a, 'title', lang)}</p>
                <p className="text-sm text-ink-soft">{tr(a, 'description', lang)}</p>
                {earned && <p className="mt-1 text-xs font-bold text-[#1f8a76]"><CalendarDays className="mr-1 inline h-3 w-3" />{formatDate(earned, lang)}</p>}
              </div>
            </Card>
          );
        })}
      </div>
      <p className="mt-5 text-sm text-ink-soft">{t('achievements.note')}</p>
    </div>
  );
}

