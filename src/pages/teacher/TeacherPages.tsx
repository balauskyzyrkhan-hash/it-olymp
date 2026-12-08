import { Fragment, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { AlertTriangle, ArrowUpRight, BookMarked, ClipboardList, Copy, Download, Plus, RefreshCw, Rocket, School, Trash2, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  createClass, deleteClass, getAllClasses, getAnswersForStudents, getAssignmentsForClasses, getAttemptAnswers, getAttempts, getClass,
  getClassMembers, getDiagnostics, getProfile, getProgress, getQuestions, getStudentClasses, getSubjects, getSubmissions, getTeacherClasses,
  getTopics, getXp, rebuildLearningPath, regenerateJoinCode, removeMember, saveFeedback, updateClass, getSetting,
} from '../../lib/api';
import { formatDate, formatDuration, pct, tr } from '../../lib/localize';
import { summarize } from '../../lib/progress';
import { downloadFile, toCsv } from '../../lib/importer';
import { GRADES, type MasterySettings, type Progress } from '../../lib/types';
import { OlySays } from '../../components/Oly';
import { SubjectBadge } from '../../components/SubjectIcon';
import { describeAnswer } from '../../components/QuestionView';
import { askConfirm, Badge, Button, Card, Empty, ErrorBox, Field, Input, Loading, Modal, PageTitle, ProgressBar, Select, Stat, Textarea, useAsync } from '../../components/ui';

const useClasses = () => {
  const { profile } = useAuth();
  return () => (profile!.role === 'admin' ? getAllClasses() : getTeacherClasses(profile!.id));
};

// =================================================================== DASHBOARD
export function TeacherDashboard() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const loadClasses = useClasses();
  const { data, error, loading, reload } = useAsync(async () => {
    const classes = await loadClasses();
    const members = await Promise.all(classes.map((c) => getClassMembers(c.id)));
    const assignments = await getAssignmentsForClasses(classes.map((c) => c.id));
    const subs = await getSubmissions(assignments.map((a) => a.id));
    const myQuestions = await getQuestions({ mine: profile!.id });
    return { classes, members, assignments, subs, myQuestions };
  }, []);
  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? ''} onRetry={reload} />;
  const students = new Set(data.members.flat().map((m) => m.profile.id));
  const toReview = data.subs.filter((s) => s.status === 'submitted').length;

  return (
    <div className="space-y-6">
      <PageTitle title={t('teacher.welcome', { name: profile!.display_name })} subtitle={t('teacher.subtitle')} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={t('nav.classes')} value={data.classes.length} icon={<School className="h-6 w-6" />} />
        <Stat label={t('teacher.students')} value={students.size} icon={<Users className="h-6 w-6" />} color="#48C9B0" />
        <Stat label={t('nav.assignments')} value={data.assignments.length} icon={<ClipboardList className="h-6 w-6" />} color="#FF8295" />
        <Stat label={t('teacher.myQuestions')} value={data.myQuestions.length} icon={<BookMarked className="h-6 w-6" />} color="#62B9F4" />
      </div>
      {toReview > 0 && <Link to="/teacher/assignments"><Card className="flex items-center gap-3 bg-sun/15"><AlertTriangle className="h-6 w-6 text-sun" /><p className="font-bold">{t('teacher.toReview', { n: toReview })}</p></Card></Link>}
      {data.classes.length === 0 ? (
        <Empty title={t('teacher.noClasses')} text={t('teacher.noClassesText')} mood="happy" action={<Link to="/teacher/classes"><Button><Plus className="h-4 w-4" />{t('classes.create')}</Button></Link>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.classes.map((c, i) => (
            <Link key={c.id} to={`/teacher/classes/${c.id}`} className="card-lift">
              <Card>
                <div className="flex items-center justify-between"><p className="text-xl font-black">{c.title}</p><Badge>{t('common.gradeN', { n: c.grade })}</Badge></div>
                <p className="mt-1 text-ink-soft">{t('classes.membersN', { n: data.members[i].length })} · {t('classes.code')}: <b className="font-mono">{c.join_code}</b></p>
              </Card>
            </Link>
          ))}
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { to: '/teacher/assignments', l: t('assign.create'), i: ClipboardList },
          { to: '/teacher/questions', l: t('qb.newQuestion'), i: BookMarked },
          { to: '/teacher/content', l: t('nav.content'), i: Rocket },
        ].map((x) => <Link key={x.to} to={x.to}><Card className="flex items-center gap-3 font-black hover:bg-brand-light"><x.i className="h-5 w-5 text-brand" />{x.l}</Card></Link>)}
      </div>
    </div>
  );
}

// =================================================================== CLASSES
export function ClassesPage() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const nav = useNavigate();
  const loadClasses = useClasses();
  const { data, error, loading, reload } = useAsync(loadClasses, []);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [grade, setGrade] = useState(7);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function create() {
    if (title.trim().length < 1) return setErr(t('classes.titleRequired'));
    setBusy(true); setErr(null);
    try { const c = await createClass(profile!.id, title.trim(), grade); setOpen(false); nav(`/teacher/classes/${c.id}`); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <div>
      <PageTitle title={t('nav.classes')} action={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" />{t('classes.create')}</Button>} />
      {loading ? <Loading /> : error ? <ErrorBox message={error} onRetry={reload} /> : !data?.length ? <Empty title={t('teacher.noClasses')} text={t('teacher.noClassesText')} /> : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.map((c) => (
            <Link key={c.id} to={`/teacher/classes/${c.id}`} className="card-lift"><Card>
              <p className="text-xl font-black">{c.title}</p>
              <p className="text-ink-soft">{t('common.gradeN', { n: c.grade })} · {t('classes.code')}: <b className="font-mono">{c.join_code}</b></p>
            </Card></Link>
          ))}
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title={t('classes.create')}>
        <div className="space-y-4">
          <Field label={t('classes.title')}><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="7 «А»" maxLength={40} /></Field>
          <Field label={t('common.grade')}><Select value={grade} onChange={(e) => setGrade(Number(e.target.value))}>{GRADES.map((g) => <option key={g} value={g}>{g}</option>)}</Select></Field>
          {err && <ErrorBox message={err} />}
          <Button onClick={create} loading={busy} className="w-full">{t('common.create')}</Button>
        </div>
      </Modal>
    </div>
  );
}

// =================================================================== CLASS DETAIL
export function ClassDetail() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { lang } = useAuth();
  const nav = useNavigate();
  const [subjectId, setSubjectId] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data, error, loading, reload, setData } = useAsync(async () => {
    const cls = await getClass(id ?? '');
    if (!cls) return null;
    const [members, subjects, topics, assignments, global] = await Promise.all([
      getClassMembers(cls.id), getSubjects(), getTopics(undefined, cls.grade), getAssignmentsForClasses([cls.id]), getSetting<MasterySettings>('mastery'),
    ]);
    const ids = members.map((m) => m.profile.id);
    const [progress, subs, answers] = await Promise.all([getProgress(ids), getSubmissions(assignments.map((a) => a.id)), getAnswersForStudents(ids)]);
    const wrongIds = [...new Set(answers.filter((a) => !a.is_correct).map((a) => a.question_id))];
    const questions = wrongIds.length ? await getQuestions({ ids: wrongIds.slice(0, 300) }) : [];
    const settings: MasterySettings = { threshold: cls.mastery_threshold ?? global?.threshold ?? 80, min_answers: cls.min_answers ?? global?.min_answers ?? 6, review_below: global?.review_below ?? 50 };
    return { cls, members, subjects, topics, assignments, progress, subs, answers, questions, settings };
  }, [id]);

  const subject = data?.subjects.find((s) => s.id === subjectId) ?? data?.subjects[0];
  const rows = useMemo(() => {
    if (!data || !subject) return [];
    return data.members.map((m) => {
      const pr = data.progress.filter((p) => p.student_id === m.profile.id);
      const sum = summarize(subject, data.topics, pr, data.cls.grade);
      const all = data.subjects.map((s) => summarize(s, data.topics, pr, data.cls.grade).avg);
      const last = pr.map((p) => p.last_activity_at ?? '').sort().pop();
      return { m, pr, sum, overall: Math.round(all.reduce((a, b) => a + b, 0) / Math.max(all.length, 1)), last };
    });
  }, [data, subject]);

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data || !subject) return <Empty title={t('quiz.notFound')} />;
  const { cls, settings } = data;
  const gradeTopics = data.topics.filter((x) => x.subject_id === subject.id);
  const support = rows.filter((r) => r.sum.started > 0 && (r.sum.review >= 2 || r.sum.avg < settings.review_below));
  const ready = rows.filter((r) => r.sum.mastered >= Math.min(3, gradeTopics.length) && r.sum.avg >= settings.threshold);
  const classAvg = rows.length ? Math.round(rows.reduce((s, r) => s + r.sum.avg, 0) / rows.length) : 0;

  // common mistakes = questions most often answered wrong by this class
  const stats = new Map<string, { wrong: number; total: number }>();
  for (const a of data.answers) { const s = stats.get(a.question_id) ?? { wrong: 0, total: 0 }; s.total++; if (!a.is_correct) s.wrong++; stats.set(a.question_id, s); }
  const mistakes = [...stats.entries()].filter(([, s]) => s.wrong >= 1 && s.total >= 2)
    .map(([qid, s]) => ({ q: data.questions.find((x) => x.id === qid), ...s })).filter((x) => x.q && x.q.subject_id === subject.id)
    .sort((a, b) => b.wrong / b.total - a.wrong / a.total).slice(0, 6);

  function exportCsv() {
    const header = [t('auth.displayName'), ...gradeTopics.map((x) => tr(x, 'title', lang)), t('teacher.average')];
    const body = rows.map((r) => [r.m.profile.display_name, ...gradeTopics.map((x) => r.pr.find((p) => p.topic_id === x.id)?.mastery_score ?? ''), r.sum.avg]);
    downloadFile(`${cls.title}-${subject!.slug}.csv`, toCsv([header, ...body]));
  }

  return (
    <div className="space-y-6">
      <Link to="/teacher/classes" className="text-sm font-bold text-brand">← {t('nav.classes')}</Link>
      <PageTitle title={cls.title} subtitle={`${t('common.gradeN', { n: cls.grade })} · ${t('classes.membersN', { n: data.members.length })}`}
        action={<div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setSettingsOpen(true)}>{t('classes.settings')}</Button>
          <Button variant="ghost" onClick={async () => { if (await askConfirm(t('classes.deleteConfirm'))) { await deleteClass(cls.id); nav('/teacher/classes'); } }}><Trash2 className="h-4 w-4" /></Button>
        </div>} />

      <Card className="flex flex-wrap items-center justify-between gap-4 bg-brand-light/60">
        <div>
          <p className="text-sm font-bold text-brand-dark">{t('classes.joinCodeLabel')}</p>
          <p className="font-mono text-4xl font-black tracking-widest">{cls.join_code}</p>
          <p className="text-sm text-ink-soft">{t('classes.joinCodeHelp')}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="white" onClick={() => { navigator.clipboard?.writeText(cls.join_code); setCopied(true); setTimeout(() => setCopied(false), 1500); }}><Copy className="h-4 w-4" />{copied ? t('common.copied') : t('common.copy')}</Button>
          <Button variant="white" onClick={async () => { const code = await regenerateJoinCode(cls.id); setData({ ...data, cls: { ...cls, join_code: code } }); }}><RefreshCw className="h-4 w-4" />{t('classes.newCode')}</Button>
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        {data.subjects.map((s) => (
          <button key={s.id} onClick={() => setSubjectId(s.id)} aria-pressed={s.id === subject.id}
            className={clsx('rounded-2xl px-3 py-2 text-sm font-bold', s.id === subject.id ? 'text-white' : 'bg-white text-ink-soft')} style={s.id === subject.id ? { background: s.color } : undefined}>{tr(s, 'name', lang)}</button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label={t('teacher.classAverage')} value={`${classAvg}%`} color={subject.color} icon={<Users className="h-6 w-6" />} />
        <Stat label={t('teacher.needSupport')} value={support.length} color="#FF8295" icon={<AlertTriangle className="h-6 w-6" />} />
        <Stat label={t('teacher.readyAdvanced')} value={ready.length} color="#48C9B0" icon={<ArrowUpRight className="h-6 w-6" />} />
      </div>

      {data.members.length === 0 ? <Empty title={t('classes.noMembers')} text={t('classes.noMembersText')} /> : (
        <Card className="overflow-x-auto">
          <div className="mb-3 flex items-center justify-between gap-2"><h2 className="font-black">{t('teacher.topicMastery')}</h2><Button size="sm" variant="secondary" onClick={exportCsv}><Download className="h-4 w-4" />CSV</Button></div>
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="text-left text-ink-soft">
              <th className="p-2">{t('teacher.student')}</th>
              {gradeTopics.map((x) => <th key={x.id} className="p-2 font-semibold" title={tr(x, 'title', lang)}><span className="line-clamp-2 max-w-[8rem]">{tr(x, 'title', lang)}</span></th>)}
              <th className="p-2">{t('teacher.average')}</th><th className="p-2">{t('teacher.lastActive')}</th><th />
            </tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.m.profile.id} className="border-t border-black/5">
                  <td className="p-2 font-bold"><Link to={`/teacher/students/${r.m.profile.id}`} className="hover:text-brand">{r.m.profile.display_name}</Link></td>
                  {gradeTopics.map((x) => <MasteryCell key={x.id} p={r.pr.find((p) => p.topic_id === x.id)} />)}
                  <td className="p-2 font-black">{r.sum.avg}%</td>
                  <td className="p-2 text-ink-soft">{formatDate(r.last, lang)}</td>
                  <td className="p-2"><button className="rounded-lg p-1 text-ink-soft hover:bg-coral/10 hover:text-coral" title={t('classes.remove')} aria-label={t('classes.remove')}
                    onClick={async () => { if (await askConfirm(t('classes.removeConfirm', { name: r.m.profile.display_name }))) { await removeMember(r.m.memberId); reload(); } }}><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              ))}
              <tr className="border-t-2 border-black/10 bg-page font-bold">
                <td className="p-2">{t('teacher.classAverage')}</td>
                {gradeTopics.map((x) => {
                  const ps = rows.map((r) => r.pr.find((p) => p.topic_id === x.id)).filter(Boolean) as Progress[];
                  return <td key={x.id} className="p-2">{ps.length ? `${Math.round(ps.reduce((s, p) => s + p.mastery_score, 0) / ps.length)}%` : '—'}</td>;
                })}
                <td className="p-2">{classAvg}%</td><td colSpan={2} />
              </tr>
            </tbody>
          </table>
          <p className="mt-2 text-xs text-ink-soft">{t('teacher.masteryLegend', { threshold: settings.threshold, min: settings.min_answers })}</p>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-black text-[#c4405a]">{t('teacher.needSupport')}</h2>
          {support.length ? <ul className="space-y-1">{support.map((r) => <li key={r.m.profile.id}><Link className="font-bold hover:text-brand" to={`/teacher/students/${r.m.profile.id}`}>{r.m.profile.display_name}</Link> <span className="text-sm text-ink-soft">· {r.sum.avg}% · {t('subject.toReview', { n: r.sum.review })}</span></li>)}</ul> : <p className="text-ink-soft">{t('teacher.nobody')}</p>}
        </Card>
        <Card>
          <h2 className="mb-3 font-black text-[#1f8a76]">{t('teacher.readyAdvanced')}</h2>
          {ready.length ? <ul className="space-y-1">{ready.map((r) => <li key={r.m.profile.id}><Link className="font-bold hover:text-brand" to={`/teacher/students/${r.m.profile.id}`}>{r.m.profile.display_name}</Link> <span className="text-sm text-ink-soft">· {r.sum.avg}%</span></li>)}</ul> : <p className="text-ink-soft">{t('teacher.nobody')}</p>}
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 font-black">{t('teacher.commonMistakes')}</h2>
        {mistakes.length === 0 ? <p className="text-ink-soft">{t('teacher.noMistakes')}</p> : (
          <ul className="space-y-3">{mistakes.map((m) => (
            <li key={m.q!.id}>
              <div className="flex justify-between gap-3 text-sm"><span className="font-bold">{tr(m.q!, 'question_text', lang)}</span><span className="whitespace-nowrap text-[#c4405a]">{pct(m.wrong, m.total)}% ✗ ({m.wrong}/{m.total})</span></div>
              <ProgressBar value={pct(m.wrong, m.total)} color="#FF8295" />
            </li>
          ))}</ul>
        )}
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between"><h2 className="font-black">{t('nav.assignments')}</h2><Link to="/teacher/assignments" className="text-sm font-bold text-brand">{t('assign.create')} →</Link></div>
        {data.assignments.length === 0 ? <p className="text-ink-soft">{t('assign.none')}</p> : (
          <ul className="space-y-2">{data.assignments.map((a) => {
            const done = data.subs.filter((s) => s.assignment_id === a.id).length;
            return <li key={a.id}><div className="flex justify-between text-sm"><span className="font-bold">{a.title}</span><span>{done}/{data.members.length}</span></div><ProgressBar value={pct(done, data.members.length)} color="#48C9B0" /></li>;
          })}</ul>
        )}
      </Card>

      <ClassSettings open={settingsOpen} onClose={() => setSettingsOpen(false)} cls={cls} onSaved={(c) => { setData({ ...data, cls: c }); reload(); }} />
    </div>
  );
}

function MasteryCell({ p }: { p?: Progress }) {
  if (!p) return <td className="p-2 text-ink-soft">—</td>;
  const c = p.status === 'mastered' ? 'bg-mint/20 text-[#1f8a76]' : p.status === 'needs_review' ? 'bg-coral/15 text-[#c4405a]' : 'bg-sky/15 text-[#2a7cb8]';
  return <td className="p-2"><span className={clsx('rounded-lg px-2 py-0.5 font-bold', c)} title={`${p.correct_answers}/${p.total_answers}`}>{p.mastery_score}%</span></td>;
}

function ClassSettings({ open, onClose, cls, onSaved }: { open: boolean; onClose: () => void; cls: Awaited<ReturnType<typeof getClass>> & object; onSaved: (c: typeof cls) => void }) {
  const { t } = useTranslation();
  const [title, setTitle] = useState(cls.title);
  const [threshold, setThreshold] = useState(cls.mastery_threshold?.toString() ?? '');
  const [minAnswers, setMinAnswers] = useState(cls.min_answers?.toString() ?? '');
  const [err, setErr] = useState<string | null>(null);
  async function save() {
    const th = threshold ? Number(threshold) : null; const mn = minAnswers ? Number(minAnswers) : null;
    if (th !== null && (th < 50 || th > 100)) return setErr(t('classes.thresholdRange'));
    if (mn !== null && (mn < 3 || mn > 50)) return setErr(t('classes.minRange'));
    try { onSaved(await updateClass(cls.id, { title, mastery_threshold: th, min_answers: mn })); onClose(); }
    catch (e) { setErr((e as Error).message); }
  }
  return (
    <Modal open={open} onClose={onClose} title={t('classes.settings')}>
      <div className="space-y-4">
        <Field label={t('classes.title')}><Input value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label={t('classes.threshold')} hint={t('classes.thresholdHint')}><Input type="number" min={50} max={100} value={threshold} onChange={(e) => setThreshold(e.target.value)} placeholder="80" /></Field>
        <Field label={t('classes.minAnswers')} hint={t('classes.minAnswersHint')}><Input type="number" min={3} max={50} value={minAnswers} onChange={(e) => setMinAnswers(e.target.value)} placeholder="6" /></Field>
        {err && <ErrorBox message={err} />}
        <Button onClick={save} className="w-full">{t('common.save')}</Button>
      </div>
    </Modal>
  );
}

// =================================================================== STUDENT REPORT
export function StudentReport() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { lang } = useAuth();
  const [openAttempt, setOpenAttempt] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);

  const { data, error, loading, reload } = useAsync(async () => {
    const p = await getProfile(id ?? '');
    if (!p) return null;
    const [subjects, topics, progress, xp, attempts, diags, classes] = await Promise.all([
      getSubjects(), getTopics(), getProgress(p.id), getXp(p.id), getAttempts(p.id, { completed: true, limit: 50 }), getDiagnostics(p.id), getStudentClasses(p.id),
    ]);
    const assignments = await getAssignmentsForClasses(classes.map((c) => c.id));
    const subs = await getSubmissions(assignments.map((a) => a.id), p.id);
    return { p, subjects, topics, progress, xp, attempts, diags, assignments, subs };
  }, [id]);

  const review = useAsync(async () => {
    if (!openAttempt || !data) return null;
    const att = data.attempts.find((a) => a.id === openAttempt)!;
    const [answers, qs] = await Promise.all([getAttemptAnswers(openAttempt), getQuestions({ ids: att.question_ids })]);
    return { answers, qs: att.question_ids.map((qid) => qs.find((q) => q.id === qid)).filter(Boolean) };
  }, [openAttempt]);

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} />;
  if (!data) return <Empty title={t('quiz.notFound')} />;
  const { p } = data; const grade = p.grade ?? 7;

  return (
    <div className="space-y-6">
      <PageTitle title={p.display_name} subtitle={`${t('common.gradeN', { n: grade })} · ${t(`stages.${p.learning_stage}`)} · ${data.xp?.total_xp ?? 0} XP`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {data.subjects.map((s) => {
          const sum = summarize(s, data.topics, data.progress, grade);
          return (
            <Card key={s.id} className="space-y-2">
              <div className="flex items-center gap-2"><SubjectBadge subject={s} size={32} /><p className="text-sm font-black">{tr(s, 'name', lang)}</p></div>
              <p className="text-2xl font-black">{sum.avg}%</p>
              <ProgressBar value={sum.avg} color={s.color} />
              <p className="text-xs text-ink-soft">{t('subject.mastered', { n: sum.mastered, total: sum.topics.length })}</p>
              <button className="text-xs font-bold text-brand" onClick={async () => { await rebuildLearningPath(p.id, s.id); setMsg(t('teacher.pathRebuilt')); }}>{t('path.rebuild')}</button>
            </Card>
          );
        })}
      </div>
      {msg && <p className="font-bold text-[#1f8a76]">{msg}</p>}

      <Card>
        <h2 className="mb-3 font-black">{t('progress.diagnostics')}</h2>
        {data.diags.length === 0 ? <p className="text-ink-soft">{t('teacher.noDiagnostics')}</p> : (
          <ul className="space-y-3">{data.diags.map((d) => {
            const s = data.subjects.find((x) => x.id === d.subject_id);
            return (
              <li key={d.id}>
                <p className="font-bold">{s ? tr(s, 'name', lang) : ''} · {pct(d.score, d.total_questions)}% · {formatDate(d.completed_at, lang)}</p>
                <div className="mt-1 flex flex-wrap gap-2">{d.topic_results.map((r) => <Badge key={r.topic_id} color={r.percent >= 80 ? 'mint' : r.percent >= 50 ? 'sky' : 'coral'}>{tr(data.topics.find((x) => x.id === r.topic_id), 'title', lang)}: {r.percent}%</Badge>)}</div>
              </li>
            );
          })}</ul>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 font-black">{t('nav.assignments')}</h2>
        {data.subs.length === 0 ? <p className="text-ink-soft">{t('teacher.noSubmissions')}</p> : (
          <ul className="space-y-4">{data.subs.map((s) => {
            const a = data.assignments.find((x) => x.id === s.assignment_id);
            return (
              <li key={s.id} className="space-y-2 rounded-2xl border-2 border-black/5 p-3">
                <div className="flex flex-wrap justify-between gap-2"><b>{a?.title}</b><span>{s.score}/{s.total_score} · {formatDate(s.submitted_at, lang, true)}</span></div>
                {s.attempt_id && <button className="text-sm font-bold text-brand" onClick={() => setOpenAttempt(s.attempt_id)}>{t('teacher.reviewAnswers')}</button>}
                <Textarea value={feedback[s.id] ?? s.teacher_feedback ?? ''} onChange={(e) => setFeedback({ ...feedback, [s.id]: e.target.value })} placeholder={t('assign.feedbackPlaceholder')} maxLength={1000} />
                <Button size="sm" onClick={async () => { await saveFeedback(s.id, feedback[s.id] ?? s.teacher_feedback ?? ''); reload(); }}>{t('assign.saveFeedback')}</Button>
              </li>
            );
          })}</ul>
        )}
      </Card>

      <Card className="overflow-x-auto">
        <h2 className="mb-3 font-black">{t('teacher.activity')}</h2>
        {data.attempts.length === 0 ? <p className="text-ink-soft">{t('dashboard.noActivity')}</p> : (
          <table className="w-full min-w-[520px] text-sm">
            <thead><tr className="text-left text-ink-soft"><th className="p-2">{t('teacher.date')}</th><th className="p-2">{t('practice.subject')}</th><th className="p-2">{t('teacher.type')}</th><th className="p-2">{t('assign.score')}</th><th className="p-2">{t('progress.time')}</th><th /></tr></thead>
            <tbody>{data.attempts.map((a) => (
              <Fragment key={a.id}>
                <tr className="border-t border-black/5">
                  <td className="p-2">{formatDate(a.completed_at, lang, true)}</td>
                  <td className="p-2">{tr(data.subjects.find((s) => s.id === a.subject_id), 'name', lang)}</td>
                  <td className="p-2">{t(`testTypes.${a.test_type}`)}</td>
                  <td className="p-2 font-bold">{a.score}/{a.total_score}</td>
                  <td className="p-2">{formatDuration(a.time_spent)}</td>
                  <td className="p-2"><button className="font-bold text-brand" onClick={() => setOpenAttempt(a.id)}>{t('teacher.reviewAnswers')}</button></td>
                </tr>
              </Fragment>
            ))}</tbody>
          </table>
        )}
      </Card>

      <Modal open={!!openAttempt} onClose={() => setOpenAttempt(null)} title={t('teacher.reviewAnswers')} wide>
        {review.loading ? <Loading /> : review.data && (
          <ol className="space-y-3">{review.data.qs.map((q, n) => {
            const a = review.data!.answers.find((x) => x.question_id === q!.id);
            return (
              <li key={q!.id} className={clsx('rounded-2xl border-2 p-3', a?.is_correct ? 'border-mint/50' : 'border-coral/40')}>
                <p className="font-bold">{n + 1}. {tr(q, 'question_text', lang)}</p>
                <p className="text-sm">{t('quiz.yourAnswer')}: {a ? describeAnswer(q!, a.answer, lang, t) : t('quiz.notAnswered')} {a && (a.is_correct ? '✓' : '✗')}</p>
                {a?.time_spent ? <p className="text-xs text-ink-soft">{formatDuration(a.time_spent)}</p> : null}
              </li>
            );
          })}</ol>
        )}
      </Modal>
      <OlySays size={60} mood="thinking"><p className="text-sm">{t('teacher.reportNote')}</p></OlySays>
    </div>
  );
}
