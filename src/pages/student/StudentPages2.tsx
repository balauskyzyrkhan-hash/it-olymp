import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { CheckCircle2, ClipboardList, Compass, Flag, GraduationCap, Lock, MessageSquare, PlayCircle, RefreshCw, Target, Trophy, BookOpen, Dumbbell } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart, Bar } from 'recharts';
import { useAuth } from '../../context/AuthContext';
import {
  getAssignmentsForClasses, getAttempts, getDiagnostics, getLearningPath, getLessonCompletions, getLessons, getMasterySettings,
  getOlympiadVariants, getProgress, getStudentClasses, getSubjects, getSubmissions, getTopics, joinClass, rebuildLearningPath, redeemTeacherInvite,
} from '../../lib/api';
import { formatDate, formatDuration, pct, tr } from '../../lib/localize';
import { statusColor, summarize } from '../../lib/progress';
import { DIFFICULTIES, GRADES, type Lang } from '../../lib/types';
import { LANGS } from '../../lib/i18n';
import { OlySays } from '../../components/Oly';
import { SubjectBadge } from '../../components/SubjectIcon';
import { Badge, Button, Card, Empty, ErrorBox, Field, Input, Loading, PageTitle, ProgressBar, Select, useAsync } from '../../components/ui';
import { DiagnosticCard } from './StudentPages';
import { SUBJECT_META } from '../../lib/catalog';

// =================================================================== OLYMP PATH
export function OlympPath() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const nav = useNavigate();
  const uid = profile!.id; const grade = profile!.grade ?? 7;
  const [rebuilding, setRebuilding] = useState(false);

  const { data, error, loading, reload } = useAsync(async () => {
    const subjects = await getSubjects();
    const subject = subjects.find((s) => s.slug === slug) ?? subjects.find((s) => profile!.selected_subjects?.includes(s.slug)) ?? subjects[0];
    const [topics, progress, diags, path, attempts, settings, done] = await Promise.all([
      getTopics(subject.id), getProgress(uid, subject.id), getDiagnostics(uid, subject.id), getLearningPath(uid, subject.id),
      getAttempts(uid, { subjectId: subject.id, completed: true }), getMasterySettings(uid), getLessonCompletions(uid),
    ]);
    const gradeTopics = topics.filter((x) => x.grade === grade);
    const lessons = await getLessons(gradeTopics.map((x) => x.id));
    return { subjects, subject, topics, gradeTopics, progress, diag: diags[0] ?? null, path, attempts, settings, lessons, done: new Set(done.map((d) => d.lesson_id)) };
  }, [slug, uid, grade]);

  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? ''} onRetry={reload} />;
  const { subject, gradeTopics, progress, diag, path, attempts, settings, lessons, done } = data;
  const byTopic = new Map(progress.map((p) => [p.topic_id, p]));
  const mastered = gradeTopics.filter((x) => byTopic.get(x.id)?.status === 'mastered').length;
  const attempted = gradeTopics.filter((x) => (byTopic.get(x.id)?.total_answers ?? 0) > 0).length;
  const best = (type: string) => {
    const list = attempts.filter((a) => a.test_type === type);
    return list.length ? Math.max(...list.map((a) => pct(a.score ?? 0, a.total_score ?? 0))) : null;
  };
  const lessonsRead = lessons.filter((l) => done.has(l.id)).length;
  const sum = summarize(subject, data.topics, progress, grade);

  type Stage = { key: string; icon: typeof Compass; done: boolean; open: boolean; score: string | null; progress: number; to: string; unlock?: string };
  const stages: Stage[] = [
    { key: 'diagnostic', icon: Compass, done: !!diag, open: true, score: diag ? `${pct(diag.score, diag.total_questions)}%` : null, progress: diag ? 100 : 0, to: `/app/quiz?type=diagnostic&subject=${subject.slug}` },
    { key: 'lessons', icon: BookOpen, done: lessons.length > 0 && lessonsRead === lessons.length, open: true, score: `${lessonsRead}/${lessons.length}`, progress: pct(lessonsRead, lessons.length), to: '#topics' },
    { key: 'practice', icon: Dumbbell, done: attempted === gradeTopics.length && gradeTopics.length > 0, open: true, score: `${attempted}/${gradeTopics.length}`, progress: pct(attempted, gradeTopics.length), to: '#topics' },
    { key: 'challenge', icon: Target, done: best('topic_challenge') !== null, open: mastered >= 1, score: best('topic_challenge') !== null ? `${best('topic_challenge')}%` : null, progress: best('topic_challenge') ?? 0, to: '#topics', unlock: t('path.unlock.challenge') },
    { key: 'olympiad', icon: Trophy, done: (best('olympiad_challenge') ?? 0) >= 80, open: mastered >= 2 || (diag ? pct(diag.score, diag.total_questions) >= 80 : false), score: best('olympiad_challenge') !== null ? `${best('olympiad_challenge')}%` : null, progress: best('olympiad_challenge') ?? 0, to: `/app/quiz?type=olympiad_challenge&subject=${subject.slug}`, unlock: t('path.unlock.olympiad') },
    { key: 'final', icon: Flag, done: (best('final') ?? 0) >= settings.threshold, open: attempted === gradeTopics.length && gradeTopics.length > 0 && mastered >= Math.ceil(gradeTopics.length / 2), score: best('final') !== null ? `${best('final')}%` : null, progress: best('final') ?? 0, to: `/app/quiz?type=final&subject=${subject.slug}`, unlock: t('path.unlock.final') },
  ];
  const next = stages.find((s) => s.open && !s.done);
  const pathTopics = path.length ? path.map((p) => ({ item: p, topic: data.topics.find((x) => x.id === p.topic_id) })).filter((x) => x.topic)
    : gradeTopics.map((topic, i) => ({ item: null, topic, i }));

  return (
    <div className="space-y-6">
      <PageTitle title={t('nav.olympPath')} subtitle={t('path.subtitle')} />
      <div className="flex flex-wrap gap-2">
        {data.subjects.map((s) => (
          <button key={s.id} onClick={() => nav(`/app/path/${s.slug}`)} aria-pressed={s.id === subject.id}
            className={clsx('flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-bold transition', s.id === subject.id ? 'text-white shadow-soft' : 'bg-white text-ink-soft')}
            style={s.id === subject.id ? { background: s.color } : undefined}>
            {tr(s, 'name', lang)}
          </button>
        ))}
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3"><SubjectBadge subject={subject} /><div><p className="font-black">{subject.brand_name}</p><p className="text-sm text-ink-soft">{t('common.gradeN', { n: grade })} · {t('subject.mastered', { n: sum.mastered, total: gradeTopics.length })}</p></div></div>
          {next && <Link to={next.to.startsWith('#') ? `#${next.to.slice(1)}` : next.to} onClick={(e) => { if (next.to.startsWith('#')) { e.preventDefault(); document.getElementById('topics')?.scrollIntoView({ behavior: 'smooth' }); } }}>
            <Button><PlayCircle className="h-4 w-4" />{t('path.next')}: {t(`path.stages.${next.key}`)}</Button></Link>}
        </div>
        {/* visual learning map */}
        <ol className="relative grid gap-4 md:grid-cols-6">
          <div className="absolute left-6 top-6 hidden h-1 w-[calc(100%-3rem)] rounded bg-black/5 md:block" aria-hidden />
          {stages.map((s, i) => (
            <li key={s.key} className="relative flex gap-3 md:flex-col md:items-center md:text-center">
              <div className={clsx('z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-soft',
                s.done ? 'bg-mint text-white' : s.open ? 'bg-brand text-white' : 'bg-white text-ink-soft')}>
                {s.done ? <CheckCircle2 className="h-6 w-6" /> : s.open ? <s.icon className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
              </div>
              <div className="flex-1 md:w-full">
                <p className="text-xs font-bold text-ink-soft">{i + 1}</p>
                <p className="font-black leading-tight">{t(`path.stages.${s.key}`)}</p>
                <p className="text-xs text-ink-soft">{s.done ? t('path.completed') : s.open ? t('path.available') : s.unlock}</p>
                {s.score && <Badge color={s.done ? 'mint' : 'brand'} className="mt-1">{s.score}</Badge>}
                <ProgressBar value={s.progress} color={s.done ? '#48C9B0' : '#7558DB'} className="mt-2" />
                {s.open && !s.to.startsWith('#') && <Link to={s.to} className="mt-2 inline-block text-sm font-black text-brand">{s.done ? t('path.again') : t('path.start')} →</Link>}
              </div>
            </li>
          ))}
        </ol>
      </Card>

      {diag ? <DiagnosticCard diag={diag} topics={data.topics} color={subject.color} />
        : <OlySays mood="thinking"><p className="font-bold">{t('path.noDiagnostic')}</p><Link to={stages[0].to} className="mt-2 inline-block font-black text-brand">{t('subject.takeDiagnostic')} →</Link></OlySays>}

      <Card id="topics">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-black">{t('path.topicsTitle')}</h2>
          <Button size="sm" variant="ghost" loading={rebuilding} onClick={async () => { setRebuilding(true); try { await rebuildLearningPath(uid, subject.id); await reload(); } finally { setRebuilding(false); } }}>
            <RefreshCw className="h-4 w-4" />{t('path.rebuild')}
          </Button>
        </div>
        <div className="mb-3 flex flex-wrap gap-3 text-xs">
          {(['mastered', 'in_progress', 'needs_review', 'not_started'] as const).map((s) => <span key={s} className="flex items-center gap-1"><span className="h-3 w-3 rounded-full" style={{ background: statusColor[s] }} />{t(`status.${s}`)}</span>)}
        </div>
        <ol className="space-y-2">
          {pathTopics.map(({ item, topic }, n) => {
            const p = byTopic.get(topic!.id); const st = p?.status ?? 'not_started';
            return (
              <li key={topic!.id}>
                <Link to={`/app/topics/${topic!.id}`} className={clsx('flex items-center gap-3 rounded-2xl border-2 p-3 transition hover:bg-brand-light/40', item?.status === 'current' ? 'border-brand bg-brand-light/30' : 'border-black/5')}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-black text-white" style={{ background: statusColor[st] }}>{n + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{tr(topic, 'title', lang)}</p>
                    <ProgressBar value={p?.mastery_score ?? 0} color={subject.color} className="mt-1" />
                  </div>
                  {item?.status === 'current' && <Badge>{t('path.current')}</Badge>}
                  {st === 'needs_review' && <Badge color="coral">{t('status.needs_review')}</Badge>}
                  <span className="w-10 text-right text-sm font-black">{p?.mastery_score ?? 0}%</span>
                </Link>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-xs text-ink-soft">{t('path.reviewNote')}</p>
      </Card>
    </div>
  );
}

// =================================================================== PRACTICE ZONE
export function PracticeZone() {
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const [subject, setSubject] = useState(sp.get('subject') ?? profile!.selected_subjects?.[0] ?? 'math');
  const [grade, setGrade] = useState(profile!.grade ?? 7);
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [count, setCount] = useState(10);
  const variants = useAsync(async () => ({ list: await getOlympiadVariants(), subjects: await getSubjects() }), []);
  const { data: topics } = useAsync(async () => {
    const subs = await getSubjects();
    const s = subs.find((x) => x.slug === subject);
    return s ? getTopics(s.id, grade) : [];
  }, [subject, grade]);

  const start = () => {
    const q = new URLSearchParams({ type: 'custom', subject, grade: String(grade), count: String(count) });
    if (topic) q.set('topic', topic);
    if (difficulty) q.set('difficulty', difficulty);
    nav(`/app/quiz?${q}`);
  };

  return (
    <div className="space-y-6">
      <PageTitle title={t('nav.practiceZone')} subtitle={t('practice.subtitle')} />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="space-y-4">
          <Field label={t('practice.subject')} group>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SUBJECT_META.map((s) => (
                <button key={s.slug} onClick={() => { setSubject(s.slug); setTopic(''); }} aria-pressed={subject === s.slug}
                  className={clsx('rounded-2xl border-2 px-3 py-2 text-sm font-bold', subject === s.slug ? 'text-white' : 'border-black/10')}
                  style={subject === s.slug ? { background: s.color, borderColor: s.color } : undefined}>{tr(s, 'name', lang)}</button>
              ))}
            </div>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('common.grade')}>
              <Select value={grade} onChange={(e) => { setGrade(Number(e.target.value)); setTopic(''); }}>
                {GRADES.map((g) => <option key={g} value={g}>{t('common.gradeN', { n: g })}{g === profile!.grade ? ` (${t('practice.yourGrade')})` : ''}</option>)}
              </Select>
            </Field>
            <Field label={t('practice.difficulty')}>
              <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="">{t('practice.mixed')}</option>
                {DIFFICULTIES.map((d) => <option key={d} value={d}>{t(`difficulty.${d}`)}</option>)}
              </Select>
            </Field>
          </div>
          <Field label={t('practice.topic')}>
            <Select value={topic} onChange={(e) => setTopic(e.target.value)}>
              <option value="">{t('practice.allTopics')}</option>
              {(topics ?? []).map((x) => <option key={x.id} value={x.id}>{tr(x, 'title', lang)}</option>)}
            </Select>
          </Field>
          <Field label={t('practice.count')}>
            <Select value={count} onChange={(e) => setCount(Number(e.target.value))}>{[5, 10, 15, 20].map((n) => <option key={n} value={n}>{n}</option>)}</Select>
          </Field>
          <Button size="lg" onClick={start}><Target className="h-5 w-5" />{t('practice.start')}</Button>
        </Card>
        <div className="space-y-4">
          <Card className="text-white" style={{ background: 'linear-gradient(135deg,#FF8295,#FFB84D)' }}>
            <p className="text-xl font-black">{t('dashboard.dailyChallenge')}</p>
            <p className="mb-3 text-white/90">{t('dashboard.dailyText')}</p>
            <Link to="/app/quiz?type=daily"><Button variant="white">{t('path.start')}</Button></Link>
          </Card>
          <OlySays mood="thinking" size={70}><p className="text-sm">{t('practice.tip')}</p></OlySays>
        </div>
      </div>
      {variants.data && variants.data.list.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-xl font-black"><Trophy className="h-6 w-6 text-sun" />{t('variants.title')}</h2>
          <p className="mb-3 text-sm text-ink-soft">{t('variants.text')}</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[...variants.data.list].sort((a, b) => Number(b.grade === profile!.grade) - Number(a.grade === profile!.grade) || a.grade - b.grade).map((v) => {
              const s = variants.data!.subjects.find((x) => x.id === v.subject_id);
              return (
                <Link key={v.set} to={`/app/quiz?type=variant&set=${v.set}`} className="card-lift">
                  <Card className="flex h-full items-center gap-3">
                    {s && <SubjectBadge subject={s} size={44} />}
                    <div className="min-w-0 flex-1">
                      <p className="font-black leading-tight">{s ? tr(s, 'name', lang) : ''}{v.russianMedium ? ` (${t('variants.russianMedium')})` : ''}</p>
                      <p className="text-sm text-ink-soft">{t('common.gradeN', { n: v.grade })} · {t('variants.count', { n: v.count, p: v.points })}</p>
                    </div>
                    {v.grade === profile!.grade && <Badge>{t('practice.yourGrade')}</Badge>}
                  </Card>
                </Link>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-ink-soft">{t('variants.source')}</p>
        </section>
      )}
    </div>
  );
}

// =================================================================== ASSIGNMENTS (student)
export function StudentAssignments() {
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const [code, setCode] = useState('');
  const [joinMsg, setJoinMsg] = useState<string | null>(null);
  const [joinErr, setJoinErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const { data, error, loading, reload } = useAsync(async () => {
    const classes = await getStudentClasses(profile!.id);
    const [assignments, subjects] = await Promise.all([getAssignmentsForClasses(classes.map((c) => c.id)), getSubjects()]);
    const subs = await getSubmissions(assignments.map((a) => a.id), profile!.id);
    return { classes, assignments, subjects, subs };
  }, []);

  async function join() {
    setBusy(true); setJoinErr(null); setJoinMsg(null);
    try { await joinClass(code); setCode(''); setJoinMsg(t('classes.joined')); await reload(); }
    catch (e) { setJoinErr((e as Error).message.includes('CLASS_NOT_FOUND') ? t('classes.notFound') : (e as Error).message); }
    finally { setBusy(false); }
  }

  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? ''} onRetry={reload} />;
  const now = Date.now();
  return (
    <div className="space-y-6">
      <PageTitle title={t('nav.assignments')} subtitle={data.classes.length ? data.classes.map((c) => c.title).join(', ') : t('assign.noClass')} />
      <Card className="flex flex-wrap items-end gap-3">
        <div className="flex-1"><Field label={t('onboarding.classCode')} hint={t('onboarding.classCodeHint')}><Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={8} placeholder="ABC123" /></Field></div>
        <Button onClick={join} disabled={code.trim().length < 4} loading={busy}><GraduationCap className="h-4 w-4" />{t('classes.join')}</Button>
        {joinMsg && <p className="w-full text-sm font-bold text-[#1f8a76]">{joinMsg}</p>}
        {joinErr && <div className="w-full"><ErrorBox message={joinErr} /></div>}
      </Card>
      {data.assignments.length === 0 ? <Empty title={t('assign.none')} text={t('assign.noneText')} /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.assignments.map((a) => {
            const s = data.subjects.find((x) => x.id === a.subject_id);
            const sub = data.subs.find((x) => x.assignment_id === a.id);
            const late = a.deadline && new Date(a.deadline).getTime() < now;
            return (
              <Card key={a.id} className="space-y-3">
                <div className="flex items-start gap-3">
                  {s && <SubjectBadge subject={s} size={44} />}
                  <div className="flex-1"><p className="font-black">{a.title}</p><p className="text-sm text-ink-soft">{s ? tr(s, 'name', lang) : ''} · {t('assign.questionsN', { n: a.question_ids.length })}</p></div>
                  {sub ? <Badge color="mint">{t('assign.done')}</Badge> : late ? <Badge color="coral">{t('assign.overdue')}</Badge> : <Badge color="sun">{t('assign.todo')}</Badge>}
                </div>
                {a.instructions && <p className="whitespace-pre-line rounded-2xl bg-page p-3 text-sm">{a.instructions}</p>}
                <p className="text-sm text-ink-soft">{t('assign.deadline')}: {a.deadline ? formatDate(a.deadline, lang, true) : '—'}</p>
                {sub ? (
                  <div className="space-y-2">
                    <p className="font-bold">{t('assign.score')}: {sub.score}/{sub.total_score} ({pct(sub.score ?? 0, sub.total_score ?? 0)}%)</p>
                    {sub.teacher_feedback && <p className="rounded-2xl bg-mint/10 p-3 text-sm"><MessageSquare className="mr-1 inline h-4 w-4 text-mint" /><b>{t('assign.feedback')}:</b> {sub.teacher_feedback}</p>}
                  </div>
                ) : <Link to={`/app/quiz?type=assignment&id=${a.id}`}><Button><ClipboardList className="h-4 w-4" />{t('assign.start')}</Button></Link>}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

// =================================================================== PROGRESS
export function ProgressPage() {
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const uid = profile!.id; const grade = profile!.grade ?? 7;
  const [subjectFilter, setSubjectFilter] = useState('');
  const { data, error, loading } = useAsync(async () => {
    const [subjects, topics, progress, attempts, diags, classes] = await Promise.all([
      getSubjects(), getTopics(), getProgress(uid), getAttempts(uid, { completed: true, limit: 200 }), getDiagnostics(uid), getStudentClasses(uid),
    ]);
    const assignments = await getAssignmentsForClasses(classes.map((c) => c.id));
    const subs = await getSubmissions(assignments.map((a) => a.id), uid);
    return { subjects, topics, progress, attempts, diags, subs, assignments };
  }, [uid]);
  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? ''} />;

  const summaries = data.subjects.map((s) => summarize(s, data.topics, data.progress, grade));
  const bars = summaries.map((s) => ({ name: s.subject.brand_name, mastery: s.avg, fill: s.subject.color }));
  const att = [...data.attempts].reverse().filter((a) => !subjectFilter || a.subject_id === subjectFilter);
  const line = att.map((a) => ({ date: formatDate(a.completed_at, lang), score: pct(a.score ?? 0, a.total_score ?? 0) }));
  const totalTime = data.attempts.reduce((s, a) => s + (a.time_spent ?? 0), 0);
  const answered = data.progress.reduce((s, p) => s + p.total_answers, 0);
  const correct = data.progress.reduce((s, p) => s + p.correct_answers, 0);
  const topicRows = data.progress.filter((p) => !subjectFilter || p.subject_id === subjectFilter)
    .map((p) => ({ p, topic: data.topics.find((x) => x.id === p.topic_id), s: data.subjects.find((x) => x.id === p.subject_id) }))
    .sort((a, b) => a.p.mastery_score - b.p.mastery_score);
  const strengths = topicRows.filter((r) => r.p.status === 'mastered').slice(-5).reverse();
  const weaknesses = topicRows.filter((r) => r.p.status === 'needs_review' || (r.p.total_answers >= 3 && r.p.mastery_score < 60)).slice(0, 5);

  if (data.attempts.length === 0) return (
    <div><PageTitle title={t('nav.myProgress')} /><Empty title={t('progress.empty')} text={t('progress.emptyText')} action={<Link to="/app/path" className="font-black text-brand">{t('nav.olympPath')} →</Link>} /></div>
  );

  return (
    <div className="space-y-6">
      <PageTitle title={t('nav.myProgress')} subtitle={t('progress.subtitle')} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><p className="text-2xl font-black">{data.attempts.length}</p><p className="text-sm text-ink-soft">{t('progress.activities')}</p></Card>
        <Card><p className="text-2xl font-black">{pct(correct, answered)}%</p><p className="text-sm text-ink-soft">{t('progress.accuracy', { c: correct, n: answered })}</p></Card>
        <Card><p className="text-2xl font-black">{formatDuration(totalTime)}</p><p className="text-sm text-ink-soft">{t('progress.time')}</p></Card>
        <Card><p className="text-2xl font-black">{data.subs.length}/{data.assignments.length}</p><p className="text-sm text-ink-soft">{t('progress.assignmentsDone')}</p></Card>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-black">{t('progress.bySubject', { n: grade })}</h2>
          <div className="h-64"><ResponsiveContainer><BarChart data={bars}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} /><YAxis domain={[0, 100]} unit="%" /><Tooltip formatter={(v) => `${v}%`} /><Bar dataKey="mastery" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </Card>
        <Card>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-black">{t('progress.overTime')}</h2>
            <Select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} className="w-auto py-1.5 text-sm">
              <option value="">{t('common.all')}</option>
              {data.subjects.map((s) => <option key={s.id} value={s.id}>{tr(s, 'name', lang)}</option>)}
            </Select>
          </div>
          <div className="h-64"><ResponsiveContainer><LineChart data={line}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" tick={{ fontSize: 10 }} /><YAxis domain={[0, 100]} unit="%" /><Tooltip formatter={(v) => `${v}%`} /><Line type="monotone" dataKey="score" stroke="#7558DB" strokeWidth={3} dot={{ r: 4 }} /></LineChart></ResponsiveContainer></div>
        </Card>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card><h2 className="mb-3 font-black text-[#1f8a76]">{t('progress.strengths')}</h2>{strengths.length ? <TopicList rows={strengths} lang={lang} /> : <p className="text-ink-soft">{t('progress.noStrengths')}</p>}</Card>
        <Card><h2 className="mb-3 font-black text-[#c4405a]">{t('progress.weaknesses')}</h2>{weaknesses.length ? <TopicList rows={weaknesses} lang={lang} /> : <p className="text-ink-soft">{t('progress.noWeaknesses')}</p>}</Card>
      </div>
      <Card>
        <h2 className="mb-3 font-black">{t('progress.topicMastery')}</h2>
        <TopicList rows={topicRows} lang={lang} />
      </Card>
      {data.diags.length > 0 && (
        <Card>
          <h2 className="mb-3 font-black">{t('progress.diagnostics')}</h2>
          <ul className="divide-y divide-black/5">{data.diags.map((d) => {
            const s = data.subjects.find((x) => x.id === d.subject_id);
            return <li key={d.id} className="flex justify-between py-2"><span>{s ? tr(s, 'name', lang) : ''} · {formatDate(d.completed_at, lang)}</span><b>{pct(d.score, d.total_questions)}%</b></li>;
          })}</ul>
        </Card>
      )}
    </div>
  );
}

function TopicList({ rows, lang }: { rows: { p: { mastery_score: number; status: string; topic_id: string }; topic?: { id: string }; s?: { color: string } }[]; lang: Lang }) {
  return (
    <ul className="space-y-2">
      {rows.map(({ p, topic, s }) => (
        <li key={p.topic_id}>
          <Link to={`/app/topics/${p.topic_id}`} className="block hover:opacity-80">
            <div className="flex justify-between text-sm"><span className="font-bold">{tr(topic, 'title', lang)}</span><span>{p.mastery_score}%</span></div>
            <ProgressBar value={p.mastery_score} color={s?.color ?? statusColor[p.status]} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

// =================================================================== PROFILE (students and teachers)
export function ProfilePage() {
  const { t } = useTranslation();
  const { profile, saveProfile, setLang, lang, refreshProfile } = useAuth();
  const [name, setName] = useState(profile!.display_name);
  const [grade, setGrade] = useState(profile!.grade ?? 7);
  const [subjects, setSubjects] = useState<string[]>(profile!.selected_subjects ?? []);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [invite, setInvite] = useState('');
  const isStudent = profile!.role === 'student';

  async function save() {
    if (name.trim().length < 2) return setErr(t('auth.errors.name'));
    setBusy(true); setErr(null); setMsg(null);
    try {
      await saveProfile(isStudent ? { display_name: name.trim(), grade, selected_subjects: subjects } : { display_name: name.trim() });
      setMsg(t('common.saved'));
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  async function redeem() {
    setErr(null);
    try { await redeemTeacherInvite(invite); await refreshProfile(); setMsg(t('profile.nowTeacher')); }
    catch { setErr(t('auth.errors.inviteRejected')); }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageTitle title={t('nav.profile')} subtitle={`${t(`roles.${profile!.role}`)}${isStudent ? ` · ${t(`stages.${profile!.learning_stage}`)}` : ''}`} />
      <Card className="space-y-4">
        <Field label={t('auth.displayName')} hint={t('auth.displayNameHint')}><Input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} /></Field>
        {isStudent && (
          <>
            <Field label={t('common.grade')} hint={t('profile.gradeHint')} group>
              <div className="flex gap-2">{GRADES.map((g) => <button key={g} onClick={() => setGrade(g)} aria-pressed={grade === g} className={clsx('h-11 w-11 rounded-xl font-black', grade === g ? 'bg-brand text-white' : 'bg-brand-light text-brand-dark')}>{g}</button>)}</div>
            </Field>
            <Field label={t('onboarding.subjects')} group>
              <div className="flex flex-wrap gap-2">{SUBJECT_META.map((s) => {
                const on = subjects.includes(s.slug);
                return <button key={s.slug} onClick={() => setSubjects(on ? subjects.filter((x) => x !== s.slug) : [...subjects, s.slug])} aria-pressed={on}
                  className={clsx('rounded-xl border-2 px-3 py-1.5 text-sm font-bold', on ? 'border-brand bg-brand-light' : 'border-black/10')}>{tr(s, 'name', lang)}</button>;
              })}</div>
            </Field>
          </>
        )}
        <Field label={t('common.language')} group>
          <div className="flex gap-2">{LANGS.map((l) => <button key={l.code} onClick={() => setLang(l.code)} aria-pressed={lang === l.code} className={clsx('rounded-xl px-3 py-1.5 font-bold', lang === l.code ? 'bg-brand text-white' : 'bg-brand-light text-brand-dark')}>{l.label}</button>)}</div>
        </Field>
        {msg && <p className="font-bold text-[#1f8a76]">{msg}</p>}
        {err && <ErrorBox message={err} />}
        <Button onClick={save} loading={busy}>{t('common.save')}</Button>
      </Card>
      {isStudent && (
        <Card className="space-y-3">
          <h2 className="font-black">{t('profile.teacherCode')}</h2>
          <p className="text-sm text-ink-soft">{t('profile.teacherCodeText')}</p>
          <div className="flex gap-2"><Input value={invite} onChange={(e) => setInvite(e.target.value.toUpperCase())} placeholder="T-XXXXXXXX" /><Button variant="secondary" onClick={redeem} disabled={invite.length < 4}>{t('profile.redeem')}</Button></div>
        </Card>
      )}
      <Card className="text-sm text-ink-soft"><p>{t('profile.privacy')}</p></Card>
    </div>
  );
}
