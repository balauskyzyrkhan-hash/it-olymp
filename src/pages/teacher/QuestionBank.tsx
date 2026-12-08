import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { ArrowDown, ArrowUp, Copy, Download, Eye, FileUp, ImagePlus, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { deleteQuestion, getAnswerKeys, getQuestions, getSubjects, getTopics, saveQuestion, updateQuestion, uploadMedia } from '../../lib/api';
import { optText, tr } from '../../lib/localize';
import { DIFFICULTIES, GRADES, QUESTION_TYPES, SKILLS, type Answer, type Opt, type Question, type QuestionType } from '../../lib/types';
import { TEMPLATE_EXAMPLE, TEMPLATE_HEADERS, downloadFile, parseCsv, toCsv, validateRows, type ImportRow } from '../../lib/importer';
import { QuestionView, initialAnswer } from '../../components/QuestionView';
import { askConfirm, Badge, Button, Card, DemoBadge, Empty, ErrorBox, Field, Input, Loading, Modal, PageTitle, Select, Textarea, useAsync } from '../../components/ui';

type L = 'kz' | 'ru' | 'en';
const LANG_TABS: { id: L; label: string }[] = [{ id: 'kz', label: 'Қазақша' }, { id: 'ru', label: 'Русский' }, { id: 'en', label: 'English' }];
const letters = 'abcdefghij';

export default function QuestionBank() {
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const [f, setF] = useState({ subjectId: '', grade: '', topicId: '', status: '', difficulty: '', search: '', mine: false, olympiad: false });
  const [editing, setEditing] = useState<{ q: Partial<Question>; key: Answer } | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const meta = useAsync(async () => ({ subjects: await getSubjects(true), topics: await getTopics() }), []);
  const list = useAsync(() => getQuestions({
    subjectId: f.subjectId || undefined, grade: Number(f.grade) || undefined, topicId: f.topicId || undefined, status: f.status || undefined,
    difficulty: (f.difficulty || undefined) as Question['difficulty'] | undefined, search: f.search || undefined, mine: f.mine ? profile!.id : undefined, tag: f.olympiad ? 'olymp-2025' : undefined,
  }), [JSON.stringify(f)]);

  const topicsFor = useMemo(() => (meta.data?.topics ?? []).filter((x) => (!f.subjectId || x.subject_id === f.subjectId) && (!f.grade || x.grade === Number(f.grade))), [meta.data, f.subjectId, f.grade]);
  const canEdit = (q: Question) => profile!.role === 'admin' || q.created_by === profile!.id || q.is_demo;
  const canDelete = (q: Question) => profile!.role === 'admin' || q.created_by === profile!.id;

  async function openEdit(q: Question, copy = false) {
    const keys = await getAnswerKeys([q.id]);
    const base = copy ? { ...q, id: undefined, status: 'draft' as const, is_demo: false, source: null, created_by: undefined } : q;
    setEditing({ q: base, key: keys[q.id] ?? {} });
  }

  if (meta.loading) return <Loading />;
  if (meta.error || !meta.data) return <ErrorBox message={meta.error ?? ''} />;
  const { subjects, topics } = meta.data;

  return (
    <div className="space-y-5">
      <PageTitle title={t('nav.questionBank')} subtitle={t('qb.subtitle')} action={
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setImportOpen(true)}><FileUp className="h-4 w-4" />{t('qb.import')}</Button>
          <Button onClick={() => setEditing({ q: { subject_id: f.subjectId || subjects[0]?.id, grade: Number(f.grade) || 7, topic_id: f.topicId || null, difficulty: 'medium', skill_category: 'knowledge', question_type: 'single', options: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }], status: 'draft', tags: [] }, key: { value: 'a' } })}><Plus className="h-4 w-4" />{t('qb.newQuestion')}</Button>
        </div>} />

      <Card className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
        <Select aria-label={t('practice.subject')} value={f.subjectId} onChange={(e) => setF({ ...f, subjectId: e.target.value, topicId: '' })}><option value="">{t('qb.allSubjects')}</option>{subjects.map((s) => <option key={s.id} value={s.id}>{tr(s, 'name', lang)}</option>)}</Select>
        <Select aria-label={t('common.grade')} value={f.grade} onChange={(e) => setF({ ...f, grade: e.target.value, topicId: '' })}><option value="">{t('qb.allGrades')}</option>{GRADES.map((g) => <option key={g} value={g}>{t('common.gradeN', { n: g })}</option>)}</Select>
        <Select aria-label={t('practice.topic')} value={f.topicId} onChange={(e) => setF({ ...f, topicId: e.target.value })}><option value="">{t('practice.allTopics')}</option>{topicsFor.map((x) => <option key={x.id} value={x.id}>{tr(x, 'title', lang)}</option>)}</Select>
        <Select aria-label={t('practice.difficulty')} value={f.difficulty} onChange={(e) => setF({ ...f, difficulty: e.target.value })}><option value="">{t('qb.allDifficulties')}</option>{DIFFICULTIES.map((d) => <option key={d} value={d}>{t(`difficulty.${d}`)}</option>)}</Select>
        <Select aria-label={t('qb.status')} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}><option value="">{t('qb.allStatuses')}</option>{['draft', 'published', 'archived'].map((s) => <option key={s} value={s}>{t(`qb.statuses.${s}`)}</option>)}</Select>
        <Input aria-label={t('qb.search')} placeholder={t('qb.search')} value={f.search} onChange={(e) => setF({ ...f, search: e.target.value })} />
        <div className="flex flex-col gap-1">
          <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" className="h-4 w-4 accent-brand" checked={f.mine} onChange={(e) => setF({ ...f, mine: e.target.checked })} />{t('qb.mine')}</label>
          <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" className="h-4 w-4 accent-brand" checked={f.olympiad} onChange={(e) => setF({ ...f, olympiad: e.target.checked })} />{t('qb.olympiadOnly')}</label>
        </div>
      </Card>

      {list.loading ? <Loading /> : list.error ? <ErrorBox message={list.error} onRetry={list.reload} /> : !list.data?.length ? <Empty title={t('qb.empty')} /> : (
        <div className="space-y-2">
          <p className="text-sm text-ink-soft">{t('qb.found', { n: list.data.length })}</p>
          {list.data.map((q) => {
            const s = subjects.find((x) => x.id === q.subject_id); const tp = topics.find((x) => x.id === q.topic_id);
            return (
              <Card key={q.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 font-bold">{tr(q, 'question_text', lang) || '—'}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <Badge color="gray">{s ? tr(s, 'name', lang) : ''} · {q.grade}</Badge>
                    {tp && <Badge color="sky">{tr(tp, 'title', lang)}</Badge>}
                    <Badge color="gray">{t(`qtypes.${q.question_type}`)}</Badge>
                    <Badge color={q.difficulty === 'olympiad' ? 'coral' : 'brand'}>{t(`difficulty.${q.difficulty}`)}</Badge>
                    <Badge color={q.status === 'published' ? 'mint' : q.status === 'draft' ? 'sun' : 'gray'}>{t(`qb.statuses.${q.status}`)}</Badge>
                    {q.review_status !== 'pending' && <Badge color={q.review_status === 'approved' ? 'mint' : 'coral'}>{t(`qb.review.${q.review_status}`)}</Badge>}
                    {q.is_demo && <DemoBadge />}
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  {canEdit(q) && <Button size="sm" variant="ghost" onClick={() => openEdit(q)} aria-label={t('common.edit')}><Pencil className="h-4 w-4" /></Button>}
                  <Button size="sm" variant="ghost" onClick={() => openEdit(q, true)} aria-label={t('qb.duplicate')} title={t('qb.duplicate')}><Copy className="h-4 w-4" /></Button>
                  {canEdit(q) && <Button size="sm" variant={q.status === 'published' ? 'ghost' : 'success'} onClick={async () => { await updateQuestion(q.id, { status: q.status === 'published' ? 'draft' : 'published' }); list.reload(); }}>
                    {q.status === 'published' ? t('qb.unpublish') : t('qb.publish')}</Button>}
                  {canDelete(q) && <Button size="sm" variant="ghost" aria-label={t('common.delete')} onClick={async () => { if (await askConfirm(t('qb.deleteConfirm'))) { await deleteQuestion(q.id); list.reload(); } }}><Trash2 className="h-4 w-4" /></Button>}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {editing && <QuestionEditor initial={editing.q} initialKey={editing.key} subjects={subjects} topics={topics} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); list.reload(); }} />}
      {importOpen && <ImportDialog subjects={subjects} topics={topics} onClose={() => setImportOpen(false)} onDone={() => { setImportOpen(false); list.reload(); }} />}
    </div>
  );
}

// ------------------------------------------------------------------ editor
function QuestionEditor({ initial, initialKey, subjects, topics, onClose, onSaved }: {
  initial: Partial<Question>; initialKey: Answer; subjects: Awaited<ReturnType<typeof getSubjects>>; topics: Awaited<ReturnType<typeof getTopics>>;
  onClose: () => void; onSaved: () => void;
}) {
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const [q, setQ] = useState<Partial<Question>>(initial);
  const [key, setKey] = useState<Answer>(initialKey);
  const [L, setL] = useState<L>(lang === 'kk' ? 'kz' : lang);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const type = q.question_type as QuestionType;
  const list = (Array.isArray(q.options) ? q.options : []) as Opt[];
  const sides = (!Array.isArray(q.options) && q.options ? q.options : { left: [], right: [] }) as { left: Opt[]; right: Opt[] };
  const set = (patch: Partial<Question>) => setQ({ ...q, ...patch });

  function changeType(nt: QuestionType) {
    let options: Question['options'] = []; let k: Answer = {};
    if (nt === 'single' || nt === 'multiple' || nt === 'ordering') { options = list.length ? list : ['a', 'b', 'c'].map((id) => ({ id })); k = nt === 'single' ? { value: 'a' } : nt === 'multiple' ? { values: [] } : {}; }
    if (nt === 'matching') { options = { left: [{ id: 'l1' }, { id: 'l2' }], right: [{ id: 'r1' }, { id: 'r2' }] }; }
    if (nt === 'true_false') k = { value: 'true' };
    if (nt === 'fill_blank' || nt === 'short_answer') k = { accepted: [] };
    setQ({ ...q, question_type: nt, options }); setKey(k);
  }
  const setOpt = (i: number, text: string) => set({ options: list.map((o, n) => (n === i ? { ...o, [L]: text } : o)) });
  const addOpt = () => set({ options: [...list, { id: letters[list.length] ?? `o${list.length}` }] });
  const removeOpt = (i: number) => {
    const opts = list.filter((_, n) => n !== i).map((o, n) => ({ ...o, id: letters[n] }));
    set({ options: opts });
    if (type === 'single') setKey({ value: 'a' });
    if (type === 'multiple') setKey({ values: [] });
  };
  const moveOpt = (i: number, d: number) => { const n = [...list]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; set({ options: n }); };
  const setSide = (side: 'left' | 'right', i: number, text: string) => set({ options: { ...sides, [side]: sides[side].map((o, n) => (n === i ? { ...o, [L]: text } : o)) } });

  function finalKey(): Answer {
    if (type === 'ordering') return { order: list.map((o) => o.id) };
    if (type === 'matching') return { pairs: Object.fromEntries(sides.left.map((l, i) => [l.id, sides.right[i]?.id])) };
    return key;
  }
  function validate(): string | null {
    if (!q.question_text_kz?.trim() && !q.question_text_ru?.trim() && !q.question_text_en?.trim()) return t('qb.errors.text');
    if (['single', 'multiple', 'ordering'].includes(type)) {
      if (list.length < 2) return t('qb.errors.options');
      if (list.some((o) => !optText(o, lang) || optText(o, lang) === o.id)) return t('qb.errors.optionText');
    }
    if (type === 'single' && !key.value) return t('qb.errors.correct');
    if (type === 'multiple' && !key.values?.length) return t('qb.errors.correct');
    if ((type === 'fill_blank' || type === 'short_answer') && !key.accepted?.length) return t('qb.errors.accepted');
    if (type === 'matching' && (sides.left.length < 2 || [...sides.left, ...sides.right].some((o) => optText(o, lang) === o.id))) return t('qb.errors.pairs');
    return null;
  }
  async function save(status: 'draft' | 'published') {
    const v = validate(); if (v) return setErr(v);
    setBusy(true); setErr(null);
    try { await saveQuestion({ ...q, status }, finalKey(), profile!.id); onSaved(); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  async function upload(file?: File) {
    if (!file) return;
    setUploading(true); setErr(null);
    try { set({ media_url: await uploadMedia(file) }); }
    catch (e) { const m = (e as Error).message; setErr(m === 'FILE_TYPE' ? t('qb.errors.fileType') : m === 'FILE_SIZE' ? t('qb.errors.fileSize') : m); }
    finally { setUploading(false); }
  }

  const textField = (base: 'question_text' | 'explanation') => `${base}_${L}` as keyof Question;

  return (
    <Modal open onClose={onClose} title={q.id ? t('qb.edit') : t('qb.newQuestion')} wide>
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={t('practice.subject')}><Select value={q.subject_id} onChange={(e) => set({ subject_id: e.target.value, topic_id: null })}>{subjects.map((s) => <option key={s.id} value={s.id}>{tr(s, 'name', lang)}</option>)}</Select></Field>
          <Field label={t('common.grade')}><Select value={q.grade} onChange={(e) => set({ grade: Number(e.target.value), topic_id: null })}>{GRADES.map((g) => <option key={g} value={g}>{g}</option>)}</Select></Field>
          <Field label={t('practice.topic')}><Select value={q.topic_id ?? ''} onChange={(e) => set({ topic_id: e.target.value || null })}><option value="">—</option>{topics.filter((x) => x.subject_id === q.subject_id && x.grade === q.grade).map((x) => <option key={x.id} value={x.id}>{tr(x, 'title', lang)}</option>)}</Select></Field>
          <Field label={t('practice.difficulty')}><Select value={q.difficulty} onChange={(e) => set({ difficulty: e.target.value as Question['difficulty'] })}>{DIFFICULTIES.map((d) => <option key={d} value={d}>{t(`difficulty.${d}`)}</option>)}</Select></Field>
          <Field label={t('qb.skill')}><Select value={q.skill_category} onChange={(e) => set({ skill_category: e.target.value as Question['skill_category'] })}>{SKILLS.map((s) => <option key={s} value={s}>{t(`skills.${s}`)}</option>)}</Select></Field>
          <Field label={t('qb.type')}><Select value={type} onChange={(e) => changeType(e.target.value as QuestionType)}>{QUESTION_TYPES.map((x) => <option key={x} value={x}>{t(`qtypes.${x}`)}</option>)}</Select></Field>
        </div>

        <div className="flex gap-1 rounded-2xl bg-page p-1" role="tablist" aria-label={t('common.language')}>
          {LANG_TABS.map((x) => <button key={x.id} role="tab" aria-selected={L === x.id} onClick={() => setL(x.id)} className={clsx('flex-1 rounded-xl py-1.5 text-sm font-bold', L === x.id ? 'bg-white shadow-soft text-brand' : 'text-ink-soft')}>{x.label}{(q[`question_text_${x.id}` as keyof Question] as string)?.trim() ? ' ✓' : ''}</button>)}
        </div>
        <Field label={t('qb.questionText')}><Textarea value={(q[textField('question_text')] as string) ?? ''} onChange={(e) => set({ [textField('question_text')]: e.target.value })} /></Field>

        {(type === 'single' || type === 'multiple' || type === 'ordering') && (
          <div className="space-y-2">
            <p className="text-sm font-bold">{type === 'ordering' ? t('qb.orderItems') : t('qb.options')}</p>
            {list.map((o, i) => (
              <div key={o.id} className="flex items-center gap-2">
                {type === 'single' && <input type="radio" name="correct" className="h-5 w-5 accent-mint" checked={key.value === o.id} onChange={() => setKey({ value: o.id })} aria-label={t('qb.markCorrect')} />}
                {type === 'multiple' && <input type="checkbox" className="h-5 w-5 accent-mint" checked={key.values?.includes(o.id) ?? false} aria-label={t('qb.markCorrect')}
                  onChange={(e) => setKey({ values: e.target.checked ? [...(key.values ?? []), o.id] : (key.values ?? []).filter((x) => x !== o.id) })} />}
                {type === 'ordering' && <span className="w-6 text-center font-black">{i + 1}</span>}
                <Input value={o[L] ?? ''} onChange={(e) => setOpt(i, e.target.value)} placeholder={`${o.id.toUpperCase()} (${L})`} />
                {type === 'ordering' && <><button onClick={() => moveOpt(i, -1)} aria-label={t('quiz.moveUp')}><ArrowUp className="h-4 w-4" /></button><button onClick={() => moveOpt(i, 1)} aria-label={t('quiz.moveDown')}><ArrowDown className="h-4 w-4" /></button></>}
                {list.length > 2 && <button onClick={() => removeOpt(i)} aria-label={t('common.delete')} className="text-ink-soft hover:text-coral"><Trash2 className="h-4 w-4" /></button>}
              </div>
            ))}
            {list.length < 8 && <Button size="sm" variant="ghost" onClick={addOpt}><Plus className="h-4 w-4" />{t('qb.addOption')}</Button>}
            <p className="text-xs text-ink-soft">{type === 'ordering' ? t('qb.orderHint') : t('qb.correctHint')}</p>
          </div>
        )}
        {type === 'true_false' && (
          <div className="flex gap-3">{['true', 'false'].map((v) => <label key={v} className="flex items-center gap-2 font-bold"><input type="radio" className="h-5 w-5 accent-mint" checked={key.value === v} onChange={() => setKey({ value: v })} />{t(`quiz.${v}`)}</label>)}</div>
        )}
        {(type === 'fill_blank' || type === 'short_answer') && (
          <Field label={t('qb.accepted')} hint={t('qb.acceptedHint')}>
            <Input value={(key.accepted ?? []).join(' | ')} onChange={(e) => setKey({ accepted: e.target.value.split('|').map((x) => x.trim()).filter(Boolean) })} placeholder="7 | seven" />
          </Field>
        )}
        {type === 'matching' && (
          <div className="space-y-2">
            <p className="text-sm font-bold">{t('qb.pairs')}</p>
            {sides.left.map((l, i) => (
              <div key={l.id} className="grid grid-cols-[1fr_auto_1fr_auto] items-center gap-2">
                <Input value={l[L] ?? ''} onChange={(e) => setSide('left', i, e.target.value)} placeholder={`${t('qb.left')} ${i + 1}`} />
                <span>=</span>
                <Input value={sides.right[i]?.[L] ?? ''} onChange={(e) => setSide('right', i, e.target.value)} placeholder={`${t('qb.right')} ${i + 1}`} />
                {sides.left.length > 2 ? <button aria-label={t('common.delete')} onClick={() => set({ options: { left: sides.left.filter((_, n) => n !== i).map((o, n) => ({ ...o, id: `l${n + 1}` })), right: sides.right.filter((_, n) => n !== i).map((o, n) => ({ ...o, id: `r${n + 1}` })) } })}><Trash2 className="h-4 w-4" /></button> : <span />}
              </div>
            ))}
            {sides.left.length < 8 && <Button size="sm" variant="ghost" onClick={() => set({ options: { left: [...sides.left, { id: `l${sides.left.length + 1}` }], right: [...sides.right, { id: `r${sides.right.length + 1}` }] } })}><Plus className="h-4 w-4" />{t('qb.addPair')}</Button>}
          </div>
        )}

        <Field label={t('qb.explanation')} hint={t('qb.explanationHint')}><Textarea value={(q[textField('explanation')] as string) ?? ''} onChange={(e) => set({ [textField('explanation')]: e.target.value })} /></Field>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-brand-light px-4 py-2 font-bold text-brand-dark">
            {uploading ? <Upload className="h-4 w-4 animate-pulse" /> : <ImagePlus className="h-4 w-4" />}{t('qb.media')}
            <input type="file" accept="image/*,audio/*" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
          </label>
          {q.media_url && <><a href={q.media_url} target="_blank" rel="noreferrer" className="truncate text-sm text-brand underline">{q.media_url.split('/').pop()}</a><button className="text-sm text-coral" onClick={() => set({ media_url: null })}>{t('common.delete')}</button></>}
        </div>
        <Field label={t('qb.tags')}><Input value={(q.tags ?? []).join(', ')} onChange={(e) => set({ tags: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })} /></Field>

        {err && <ErrorBox message={err} />}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={() => { const v = validate(); if (v) setErr(v); else { setErr(null); setPreview(true); } }}><Eye className="h-4 w-4" />{t('qb.preview')}</Button>
          <Button variant="secondary" onClick={() => save('draft')} loading={busy}>{t('qb.saveDraft')}</Button>
          <Button onClick={() => save('published')} loading={busy}>{t('qb.publish')}</Button>
        </div>
      </div>
      {preview && <PreviewModal q={{ ...(q as Question), id: q.id ?? 'preview' }} k={finalKey()} onClose={() => setPreview(false)} />}
    </Modal>
  );
}

function PreviewModal({ q, k, onClose }: { q: Question; k: Answer; onClose: () => void }) {
  const { t } = useTranslation();
  const { lang } = useAuth();
  const [v, setV] = useState<Answer>(initialAnswer(q));
  const [show, setShow] = useState(false);
  return (
    <Modal open onClose={onClose} title={t('qb.preview')} wide>
      <QuestionView q={q} lang={lang} value={v} onChange={setV}
        result={show ? { is_correct: false, correct_answer: k, explanation_kz: q.explanation_kz, explanation_ru: q.explanation_ru, explanation_en: q.explanation_en } : null} />
      <div className="mt-4 flex justify-end gap-2">
        {!show && <Button variant="secondary" onClick={() => setShow(true)}>{t('qb.showKey')}</Button>}
        <Button onClick={onClose}>{t('common.close')}</Button>
      </div>
      {show && tr(q, 'explanation', lang) && <p className="mt-3 rounded-2xl bg-sun/10 p-3 text-sm">{tr(q, 'explanation', lang)}</p>}
    </Modal>
  );
}

// ------------------------------------------------------------------ import
function ImportDialog({ subjects, topics, onClose, onDone }: { subjects: Awaited<ReturnType<typeof getSubjects>>; topics: Awaited<ReturnType<typeof getTopics>>; onClose: () => void; onDone: () => void }) {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const [rows, setRows] = useState<ImportRow[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  async function read(file?: File) {
    if (!file) return;
    setErr(null); setRows(null);
    try {
      let raw: string[][];
      if (/\.xlsx$/i.test(file.name)) {
        const { readSheet } = await import('read-excel-file/browser');
        const sheet = await readSheet(file);
        raw = sheet.map((r) => r.map((c) => (c === null || c === undefined ? '' : c instanceof Date ? c.toISOString().slice(0, 10) : String(c))));
      } else raw = parseCsv(await file.text());
      if (raw.length > 1001) throw new Error(t('qb.importTooMany'));
      setRows(validateRows(raw, subjects, topics));
    } catch (e) { setErr((e as Error).message); }
  }
  const valid = rows?.filter((r) => r.question) ?? [];
  const invalid = rows?.filter((r) => !r.question) ?? [];

  async function run() {
    setBusy(true); setDone(0);
    try {
      for (const r of valid) { await saveQuestion(r.question!, r.key!, profile!.id); setDone((d) => d + 1); }
      onDone();
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <Modal open onClose={onClose} title={t('qb.import')} wide>
      <div className="space-y-4">
        <p className="text-sm">{t('qb.importText')}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => downloadFile('it-olymp-questions-template.csv', toCsv([[...TEMPLATE_HEADERS], ...TEMPLATE_EXAMPLE]))}><Download className="h-4 w-4" />{t('qb.template')}</Button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-brand px-5 py-2.5 font-bold text-white">
            <FileUp className="h-4 w-4" />{t('qb.chooseFile')}
            <input type="file" accept=".csv,.xlsx,text/csv" className="sr-only" onChange={(e) => read(e.target.files?.[0])} />
          </label>
        </div>
        <details className="rounded-2xl bg-page p-3 text-sm"><summary className="cursor-pointer font-bold">{t('qb.formatHelp')}</summary><p className="mt-2 whitespace-pre-line">{t('qb.formatText')}</p></details>
        {err && <ErrorBox message={err} />}
        {rows && (
          <div className="space-y-2">
            <p className="font-bold"><span className="text-[#1f8a76]">{t('qb.validRows', { n: valid.length })}</span> · <span className="text-[#c4405a]">{t('qb.invalidRows', { n: invalid.length })}</span></p>
            {invalid.length > 0 && <ul className="max-h-40 overflow-y-auto rounded-2xl bg-coral/10 p-3 text-sm">{invalid.map((r) => <li key={r.line}>{t('qb.line', { n: r.line })}: {r.errors.join(', ')}</li>)}</ul>}
            <p className="text-xs text-ink-soft">{t('qb.importDrafts')}</p>
            <Button onClick={run} loading={busy} disabled={!valid.length}>{busy ? `${done}/${valid.length}` : t('qb.importN', { n: valid.length })}</Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
