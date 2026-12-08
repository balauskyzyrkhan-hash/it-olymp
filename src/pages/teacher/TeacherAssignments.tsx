import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckSquare, Plus, Shuffle, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  createAssignment, deleteAssignment, getAllClasses, getAssignmentsForClasses, getClassMembers, getQuestions, getSubjects,
  getSubmissions, getTeacherClasses, getTopics, saveFeedback,
} from '../../lib/api';
import { formatDate, pct, shuffle, tr } from '../../lib/localize';
import { DIFFICULTIES, type Difficulty, type Question } from '../../lib/types';
import { askConfirm, Badge, Button, Card, DemoBadge, Empty, ErrorBox, Field, Input, Loading, Modal, PageTitle, ProgressBar, Select, Textarea, useAsync } from '../../components/ui';

export default function TeacherAssignments() {
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const { data, error, loading, reload } = useAsync(async () => {
    const classes = profile!.role === 'admin' ? await getAllClasses() : await getTeacherClasses(profile!.id);
    const [assignments, subjects] = await Promise.all([getAssignmentsForClasses(classes.map((c) => c.id)), getSubjects()]);
    const [subs, members] = await Promise.all([
      getSubmissions(assignments.map((a) => a.id)),
      Promise.all(classes.map(async (c) => [c.id, await getClassMembers(c.id)] as const)),
    ]);
    return { classes, assignments, subjects, subs, members: Object.fromEntries(members) };
  }, []);

  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? ''} onRetry={reload} />;
  const open = data.assignments.find((a) => a.id === openId);

  return (
    <div className="space-y-6">
      <PageTitle title={t('nav.assignments')} action={data.classes.length > 0 && <Button onClick={() => setCreating(true)}><Plus className="h-4 w-4" />{t('assign.create')}</Button>} />
      {data.classes.length === 0 ? <Empty title={t('teacher.noClasses')} text={t('assign.needClass')} action={<Link to="/teacher/classes" className="font-black text-brand">{t('classes.create')} →</Link>} />
        : data.assignments.length === 0 ? <Empty title={t('assign.none')} text={t('assign.createHint')} mood="happy" /> : (
          <div className="grid gap-4 md:grid-cols-2">
            {data.assignments.map((a) => {
              const cls = data.classes.find((c) => c.id === a.class_id);
              const s = data.subjects.find((x) => x.id === a.subject_id);
              const total = data.members[a.class_id]?.length ?? 0;
              const done = data.subs.filter((x) => x.assignment_id === a.id);
              const toReview = done.filter((x) => x.status === 'submitted').length;
              return (
                <Card key={a.id} className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div><p className="font-black">{a.title}</p><p className="text-sm text-ink-soft">{cls?.title} · {s ? tr(s, 'name', lang) : ''} · {t('assign.questionsN', { n: a.question_ids.length })}</p></div>
                    <button aria-label={t('common.delete')} className="rounded-lg p-1 text-ink-soft hover:text-coral" onClick={async () => { if (await askConfirm(t('assign.deleteConfirm'))) { await deleteAssignment(a.id); reload(); } }}><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <p className="text-sm">{t('assign.deadline')}: {a.deadline ? formatDate(a.deadline, lang, true) : '—'}</p>
                  <div className="flex justify-between text-sm"><span>{t('assign.completed')}</span><b>{done.length}/{total}</b></div>
                  <ProgressBar value={pct(done.length, total)} color="#48C9B0" />
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="secondary" onClick={() => setOpenId(a.id)}>{t('assign.results')}</Button>
                    {toReview > 0 && <Badge color="sun">{t('teacher.toReview', { n: toReview })}</Badge>}
                  </div>
                </Card>
              );
            })}
          </div>
        )}

      {creating && <CreateAssignment classes={data.classes} onClose={() => setCreating(false)} onCreated={() => { setCreating(false); reload(); }} />}

      <Modal open={!!open} onClose={() => setOpenId(null)} title={open?.title ?? ''} wide>
        {open && <SubmissionsList members={data.members[open.class_id] ?? []} subs={data.subs.filter((s) => s.assignment_id === open.id)} onSaved={reload} />}
      </Modal>
    </div>
  );
}

function SubmissionsList({ members, subs, onSaved }: { members: Awaited<ReturnType<typeof getClassMembers>>; subs: Awaited<ReturnType<typeof getSubmissions>>; onSaved: () => void }) {
  const { t } = useTranslation();
  const { lang } = useAuth();
  const [fb, setFb] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);
  if (!members.length) return <p className="text-ink-soft">{t('classes.noMembers')}</p>;
  return (
    <ul className="space-y-3">
      {members.map((m) => {
        const s = subs.find((x) => x.student_id === m.profile.id);
        return (
          <li key={m.profile.id} className="rounded-2xl border-2 border-black/5 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link to={`/teacher/students/${m.profile.id}`} className="font-bold hover:text-brand">{m.profile.display_name}</Link>
              {s ? <Badge color={s.status === 'reviewed' ? 'mint' : 'sun'}>{s.score}/{s.total_score} · {t(`assign.status.${s.status}`)}</Badge> : <Badge color="gray">{t('assign.notSubmitted')}</Badge>}
            </div>
            {s && (
              <div className="mt-2 space-y-2">
                <p className="text-xs text-ink-soft">{formatDate(s.submitted_at, lang, true)}</p>
                <Textarea value={fb[s.id] ?? s.teacher_feedback ?? ''} onChange={(e) => setFb({ ...fb, [s.id]: e.target.value })} placeholder={t('assign.feedbackPlaceholder')} maxLength={1000} />
                <Button size="sm" loading={saving === s.id} onClick={async () => { setSaving(s.id); try { await saveFeedback(s.id, fb[s.id] ?? s.teacher_feedback ?? ''); onSaved(); } finally { setSaving(null); } }}>{t('assign.saveFeedback')}</Button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function CreateAssignment({ classes, onClose, onCreated }: { classes: Awaited<ReturnType<typeof getTeacherClasses>>; onClose: () => void; onCreated: () => void }) {
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const [classId, setClassId] = useState(classes[0]?.id ?? '');
  const cls = classes.find((c) => c.id === classId);
  const [subjectId, setSubjectId] = useState('');
  const [grade, setGrade] = useState(cls?.grade ?? 7);
  const [topicId, setTopicId] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty | ''>('');
  const [count, setCount] = useState(10);
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [deadline, setDeadline] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (cls) setGrade(cls.grade); }, [cls]);
  const subjects = useAsync(getSubjects, []);
  useEffect(() => { if (!subjectId && subjects.data?.length) setSubjectId(subjects.data[0].id); }, [subjects.data, subjectId]);
  const topics = useAsync(async () => (subjectId ? getTopics(subjectId, grade) : []), [subjectId, grade]);
  const pool = useAsync(async () => (subjectId ? getQuestions({ subjectId, grade, status: 'published', topicId: topicId || undefined, difficulty: difficulty || undefined }) : []), [subjectId, grade, topicId, difficulty]);

  const autoPick = () => setSelected(shuffle((pool.data ?? []).map((q) => q.id)).slice(0, count));
  useEffect(() => { if (pool.data) setSelected(shuffle(pool.data.map((q) => q.id)).slice(0, count)); }, [pool.data]); // eslint-disable-line react-hooks/exhaustive-deps

  async function save() {
    if (!title.trim()) return setErr(t('assign.titleRequired'));
    if (!selected.length) return setErr(t('assign.questionsRequired'));
    if (deadline && new Date(deadline).getTime() < Date.now()) return setErr(t('assign.deadlinePast'));
    setBusy(true); setErr(null);
    try {
      await createAssignment({ teacher_id: profile!.id, class_id: classId, subject_id: subjectId, topic_id: topicId || null, title: title.trim(),
        instructions: instructions.trim() || null, question_ids: selected, deadline: deadline ? new Date(deadline).toISOString() : null });
      onCreated();
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }

  const toggle = (q: Question) => setSelected(selected.includes(q.id) ? selected.filter((x) => x !== q.id) : [...selected, q.id]);

  return (
    <Modal open onClose={onClose} title={t('assign.create')} wide>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('assign.class')}><Select value={classId} onChange={(e) => setClassId(e.target.value)}>{classes.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</Select></Field>
          <Field label={t('practice.subject')}><Select value={subjectId} onChange={(e) => { setSubjectId(e.target.value); setTopicId(''); }}>{(subjects.data ?? []).map((s) => <option key={s.id} value={s.id}>{tr(s, 'name', lang)}</option>)}</Select></Field>
          <Field label={t('common.grade')}><Select value={grade} onChange={(e) => { setGrade(Number(e.target.value)); setTopicId(''); }}>{[5, 6, 7, 8, 9].map((g) => <option key={g} value={g}>{g}</option>)}</Select></Field>
          <Field label={t('practice.topic')}><Select value={topicId} onChange={(e) => setTopicId(e.target.value)}><option value="">{t('practice.allTopics')}</option>{(topics.data ?? []).map((x) => <option key={x.id} value={x.id}>{tr(x, 'title', lang)}</option>)}</Select></Field>
          <Field label={t('practice.difficulty')}><Select value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty | '')}><option value="">{t('practice.mixed')}</option>{DIFFICULTIES.map((d) => <option key={d} value={d}>{t(`difficulty.${d}`)}</option>)}</Select></Field>
          <Field label={t('practice.count')}><Input type="number" min={1} max={60} value={count} onChange={(e) => setCount(Math.max(1, Math.min(60, Number(e.target.value))))} /></Field>
        </div>
        <Field label={t('assign.titleField')}><Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} /></Field>
        <Field label={t('assign.instructions')}><Textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} maxLength={2000} /></Field>
        <Field label={t('assign.deadline')}><Input type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></Field>
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="font-black"><CheckSquare className="mr-1 inline h-4 w-4 text-brand" />{t('assign.selected', { n: selected.length, total: pool.data?.length ?? 0 })}</p>
            <Button size="sm" variant="ghost" onClick={autoPick}><Shuffle className="h-4 w-4" />{t('assign.autoPick')}</Button>
          </div>
          {pool.loading ? <Loading /> : !pool.data?.length ? <p className="rounded-2xl bg-sun/15 p-3 text-sm">{t('assign.noPool')}</p> : (
            <ul className="max-h-72 space-y-1 overflow-y-auto rounded-2xl border-2 border-black/5 p-2">
              {pool.data.map((q) => (
                <li key={q.id}>
                  <label className="flex cursor-pointer items-start gap-2 rounded-xl p-2 hover:bg-page">
                    <input type="checkbox" className="mt-1 h-4 w-4 accent-brand" checked={selected.includes(q.id)} onChange={() => toggle(q)} />
                    <span className="flex-1 text-sm">{tr(q, 'question_text', lang)}</span>
                    <Badge color="gray">{t(`difficulty.${q.difficulty}`)}</Badge>{q.is_demo && <DemoBadge />}
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
        {err && <ErrorBox message={err} />}
        <div className="flex justify-end gap-2"><Button variant="ghost" onClick={onClose}>{t('common.cancel')}</Button><Button onClick={save} loading={busy} disabled={pool.loading}>{t('assign.publish')}</Button></div>
      </div>
    </Modal>
  );
}
