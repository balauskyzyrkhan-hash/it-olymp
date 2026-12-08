import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, Eye, EyeOff, Pencil, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getLessons, getSubjects, getTopics, saveLesson, saveTopic } from '../../lib/api';
import { tr } from '../../lib/localize';
import { GRADES, type Lesson, type Topic } from '../../lib/types';
import { Badge, Button, Card, DemoBadge, Empty, ErrorBox, Field, Input, Loading, Modal, PageTitle, Select, Textarea, useAsync } from '../../components/ui';

/** Teachers organise topics by grade and write lessons in three languages */
export default function ContentPage() {
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const [subjectId, setSubjectId] = useState('');
  const [grade, setGrade] = useState(7);
  const [topicEdit, setTopicEdit] = useState<Partial<Topic> | null>(null);
  const [lessonEdit, setLessonEdit] = useState<Partial<Lesson> | null>(null);

  const subjects = useAsync(() => getSubjects(true), []);
  const sid = subjectId || subjects.data?.[0]?.id || '';
  const data = useAsync(async () => {
    if (!sid) return { topics: [], lessons: [] };
    const topics = await getTopics(sid, grade);
    return { topics, lessons: await getLessons(topics.map((x) => x.id)) };
  }, [sid, grade]);

  if (subjects.loading) return <Loading />;
  if (subjects.error) return <ErrorBox message={subjects.error} />;
  const canEditLesson = (l: Lesson) => profile!.role === 'admin' || l.created_by === profile!.id || l.is_demo;

  return (
    <div className="space-y-5">
      <PageTitle title={t('nav.content')} subtitle={t('content.subtitle')}
        action={<Button onClick={() => setTopicEdit({ subject_id: sid, grade, order_index: (data.data?.topics.length ?? 0) + 1, is_published: true, difficulty: 'medium' })}><Plus className="h-4 w-4" />{t('content.newTopic')}</Button>} />
      <Card className="flex flex-wrap gap-3">
        <Select className="w-auto" value={sid} onChange={(e) => setSubjectId(e.target.value)} aria-label={t('practice.subject')}>{(subjects.data ?? []).map((s) => <option key={s.id} value={s.id}>{tr(s, 'name', lang)}</option>)}</Select>
        <div className="flex gap-1">{GRADES.map((g) => <button key={g} onClick={() => setGrade(g)} aria-pressed={grade === g} className={`h-11 w-11 rounded-xl font-black ${grade === g ? 'bg-brand text-white' : 'bg-brand-light text-brand-dark'}`}>{g}</button>)}</div>
      </Card>
      {data.loading ? <Loading /> : data.error ? <ErrorBox message={data.error} /> : !data.data?.topics.length ? <Empty title={t('subject.noTopics')} /> : (
        <div className="space-y-3">
          {data.data.topics.map((topic) => {
            const lessons = data.data!.lessons.filter((l) => l.topic_id === topic.id);
            return (
              <Card key={topic.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-black">{topic.order_index}. {tr(topic, 'title', lang)}</p>
                    <p className="text-xs text-ink-soft">{topic.title_kz} · {topic.title_ru} · {topic.title_en}</p>
                  </div>
                  <div className="flex gap-1">
                    {!topic.is_published && <Badge color="gray">{t('content.hidden')}</Badge>}
                    <Button size="sm" variant="ghost" aria-label={t('common.edit')} onClick={() => setTopicEdit(topic)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="sm" variant="ghost" aria-label={topic.is_published ? t('content.hide') : t('content.show')} title={topic.is_published ? t('content.hide') : t('content.show')}
                      onClick={async () => { await saveTopic({ id: topic.id, is_published: !topic.is_published }); data.reload(); }}>
                      {topic.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button>
                    <Button size="sm" variant="secondary" onClick={() => setLessonEdit({ topic_id: topic.id, is_published: true, lesson_type: 'text', order_index: lessons.length + 1 })}><BookOpen className="h-4 w-4" />{t('content.addLesson')}</Button>
                  </div>
                </div>
                {lessons.length > 0 && (
                  <ul className="space-y-1">{lessons.map((l) => (
                    <li key={l.id} className="flex items-center justify-between gap-2 rounded-xl bg-page px-3 py-2 text-sm">
                      <span className="line-clamp-1">{tr(l, 'content', lang)}</span>
                      <span className="flex shrink-0 items-center gap-1">{l.is_demo && <DemoBadge />}{!l.is_published && <Badge color="gray">{t('content.hidden')}</Badge>}
                        {canEditLesson(l) && <button aria-label={t('common.edit')} onClick={() => setLessonEdit(l)}><Pencil className="h-4 w-4" /></button>}</span>
                    </li>
                  ))}</ul>
                )}
              </Card>
            );
          })}
        </div>
      )}
      {topicEdit && <TopicEditor initial={topicEdit} onClose={() => setTopicEdit(null)} onSaved={() => { setTopicEdit(null); data.reload(); }} />}
      {lessonEdit && <LessonEditor initial={lessonEdit} onClose={() => setLessonEdit(null)} onSaved={() => { setLessonEdit(null); data.reload(); }} />}
    </div>
  );
}

function TopicEditor({ initial, onClose, onSaved }: { initial: Partial<Topic>; onClose: () => void; onSaved: () => void }) {
  const { t } = useTranslation();
  const [v, setV] = useState(initial);
  const [err, setErr] = useState<string | null>(null);
  async function save() {
    if (!v.title_kz?.trim() || !v.title_ru?.trim() || !v.title_en?.trim()) return setErr(t('content.titlesRequired'));
    try { await saveTopic(v); onSaved(); } catch (e) { setErr((e as Error).message); }
  }
  return (
    <Modal open onClose={onClose} title={v.id ? t('content.editTopic') : t('content.newTopic')}>
      <div className="space-y-3">
        <Field label="Қазақша"><Input value={v.title_kz ?? ''} onChange={(e) => setV({ ...v, title_kz: e.target.value })} /></Field>
        <Field label="Русский"><Input value={v.title_ru ?? ''} onChange={(e) => setV({ ...v, title_ru: e.target.value })} /></Field>
        <Field label="English"><Input value={v.title_en ?? ''} onChange={(e) => setV({ ...v, title_en: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('content.order')}><Input type="number" min={1} value={v.order_index ?? 1} onChange={(e) => setV({ ...v, order_index: Number(e.target.value) })} /></Field>
          <Field label={t('subject.category')}><Input value={v.category ?? ''} onChange={(e) => setV({ ...v, category: e.target.value || null })} /></Field>
        </div>
        {err && <ErrorBox message={err} />}
        <Button className="w-full" onClick={save}>{t('common.save')}</Button>
      </div>
    </Modal>
  );
}

function LessonEditor({ initial, onClose, onSaved }: { initial: Partial<Lesson>; onClose: () => void; onSaved: () => void }) {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const [v, setV] = useState(initial);
  const [err, setErr] = useState<string | null>(null);
  async function save() {
    if (!v.content_kz?.trim() && !v.content_ru?.trim() && !v.content_en?.trim()) return setErr(t('content.contentRequired'));
    try { await saveLesson(v.id ? v : { ...v, created_by: profile!.id }); onSaved(); } catch (e) { setErr((e as Error).message); }
  }
  return (
    <Modal open onClose={onClose} title={v.id ? t('content.editLesson') : t('content.addLesson')} wide>
      <div className="space-y-3">
        {(['kz', 'ru', 'en'] as const).map((l) => (
          <div key={l} className="grid gap-2 rounded-2xl bg-page p-3">
            <p className="text-sm font-black">{l === 'kz' ? 'Қазақша' : l === 'ru' ? 'Русский' : 'English'}</p>
            <Input placeholder={t('content.lessonTitle')} value={(v[`title_${l}`] as string) ?? ''} onChange={(e) => setV({ ...v, [`title_${l}`]: e.target.value })} />
            <Textarea rows={5} placeholder={t('content.lessonText')} value={(v[`content_${l}`] as string) ?? ''} onChange={(e) => setV({ ...v, [`content_${l}`]: e.target.value })} />
          </div>
        ))}
        <Field label={t('content.mediaUrl')}><Input value={v.media_url ?? ''} onChange={(e) => setV({ ...v, media_url: e.target.value || null })} placeholder="https://…" /></Field>
        <label className="flex items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-brand" checked={v.is_published ?? true} onChange={(e) => setV({ ...v, is_published: e.target.checked })} />{t('content.visible')}</label>
        {err && <ErrorBox message={err} />}
        <Button className="w-full" onClick={save}>{t('common.save')}</Button>
      </div>
    </Modal>
  );
}
