import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Map as MapIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAssignment, getQuestions, getSubjects, getTopic, getTopics } from '../../lib/api';
import { pickChallenge, pickDaily, pickDiagnostic, pickPractice } from '../../lib/quiz';
import { tr, pct } from '../../lib/localize';
import type { Difficulty, Question, Subject, TestType, Topic } from '../../lib/types';
import { QuizRunner } from '../../components/QuizRunner';
import { Card, Empty, ErrorBox, Loading, ProgressBar, useAsync } from '../../components/ui';

interface Plan {
  subject: Subject; questions: Question[]; testType: TestType; mode: 'learn' | 'test';
  title: string; topic?: Topic | null; assignmentId?: string; difficulty?: string; exitTo: string; topics: Topic[];
  /** the URL this plan was built for: a test is never started from a plan of the previous page */
  forUrl?: string;
}

/**
 * One page for every kind of activity:
 *  ?type=practice&topic=ID[&difficulty=hard]      ?type=diagnostic&subject=slug
 *  ?type=topic_challenge&topic=ID                 ?type=olympiad_challenge&subject=slug
 *  ?type=final&subject=slug                       ?type=daily
 *  ?type=custom&subject=slug&grade=7&difficulty=easy&count=10
 *  ?type=assignment&id=ID                       ?type=variant&set=math_7 (full olympiad paper)
 */
export default function QuizPage() {
  const { t } = useTranslation();
  const { profile, lang } = useAuth();
  const [sp] = useSearchParams();
  const type = sp.get('type') ?? 'practice';
  const grade = profile?.grade ?? 7;

  const url = sp.toString();
  const { data, error, loading } = useAsync<Plan | null>(async () => (withUrl(await plan())), [url, grade, lang]);
  function withUrl(p: Plan | null) { return p ? { ...p, forUrl: url } : p; }
  async function plan(): Promise<Plan | null> {
    const subjects = await getSubjects();
    const bySlug = (s: string | null) => subjects.find((x) => x.slug === s);

    if (type === 'assignment') {
      const a = await getAssignment(sp.get('id') ?? '');
      if (!a) return null;
      const qs = await getQuestions({ ids: a.question_ids });
      const ordered = a.question_ids.map((id) => qs.find((q) => q.id === id)).filter(Boolean) as Question[];
      const subject = subjects.find((s) => s.id === a.subject_id)!;
      return { subject, questions: ordered, testType: 'assignment', mode: 'test', title: a.title, assignmentId: a.id, exitTo: '/app/assignments', topics: [] };
    }

    if (type === 'variant') {
      // a complete original olympiad paper, in its original order
      const set = sp.get('set') ?? '';
      const qs = (await getQuestions({ tag: set, status: 'published' }))
        .sort((a, b) => (a.tags.find((t) => /^n\d\d$/.test(t)) ?? '').localeCompare(b.tags.find((t) => /^n\d\d$/.test(t)) ?? ''));
      if (!qs.length) return null;
      const subject = subjects.find((s) => s.id === qs[0].subject_id)!;
      return { subject, questions: qs, testType: 'olympiad_challenge', mode: 'test', difficulty: 'olympiad', topics: [],
        title: `${t('variants.title')} · ${tr(subject, 'name', lang)} · ${t('common.gradeN', { n: qs[0].grade })}`, exitTo: '/app/practice' };
    }

    if (type === 'practice' || type === 'topic_challenge') {
      const topic = await getTopic(sp.get('topic') ?? '');
      if (!topic) return null;
      const subject = subjects.find((s) => s.id === topic.subject_id)!;
      const diff = sp.get('difficulty') as Difficulty | null;
      const pool = await getQuestions({ topicId: topic.id, status: 'published', difficulty: diff ?? undefined });
      const challenge = type === 'topic_challenge';
      return {
        subject, topic, topics: [topic], testType: type, mode: challenge ? 'test' : 'learn', difficulty: diff ?? undefined,
        questions: challenge ? pickChallenge(pool, 8) : pickPractice(pool, 8),
        title: `${tr(topic, 'title', lang)} · ${t(challenge ? 'path.stages.challenge' : 'path.stages.practice')}`,
        exitTo: `/app/topics/${topic.id}`,
      };
    }

    if (type === 'daily') {
      const pool = await getQuestions({ grade, status: 'published' });
      const qs = pickDaily(pool, 5);
      const subject = subjects.find((s) => s.id === qs[0]?.subject_id) ?? subjects[0];
      // a daily set can mix subjects; it is saved under the subject of the first question
      return { subject, questions: qs, testType: 'practice', mode: 'learn', title: t('dashboard.dailyChallenge'), exitTo: '/app', topics: [] };
    }

    const subject = bySlug(sp.get('subject'));
    if (!subject) return null;
    const topics = await getTopics(subject.id);

    if (type === 'diagnostic' || type === 'final') {
      const pool = await getQuestions({ subjectId: subject.id, grade, status: 'published' });
      return {
        subject, topics, testType: type, mode: 'test', questions: pickDiagnostic(pool, 15),
        title: `${subject.brand_name} · ${t(type === 'diagnostic' ? 'path.stages.diagnostic' : 'path.stages.final')}`,
        exitTo: `/app/path/${subject.slug}`,
      };
    }
    if (type === 'olympiad_challenge') {
      // own grade and one grade above, hardest questions first
      const pool = (await getQuestions({ subjectId: subject.id, status: 'published', difficulty: ['hard', 'olympiad'] }))
        .filter((q) => q.grade >= grade && q.grade <= grade + 1);
      return {
        subject, topics, testType: type, mode: 'test', questions: pickChallenge(pool, 10), difficulty: 'olympiad',
        title: `${subject.brand_name} · ${t('path.stages.olympiad')}`, exitTo: `/app/path/${subject.slug}`,
      };
    }
    // custom practice from the Practice Zone
    const g = Number(sp.get('grade')) || grade;
    const diff = (sp.get('difficulty') || undefined) as Difficulty | undefined;
    const pool = await getQuestions({ subjectId: subject.id, grade: g, status: 'published', difficulty: diff, topicId: sp.get('topic') || undefined });
    return {
      subject, topics, testType: 'practice', mode: 'learn', difficulty: diff,
      questions: pickPractice(pool, Math.min(20, Number(sp.get('count')) || 10)),
      title: `${subject.brand_name} · ${t('nav.practiceZone')}`, exitTo: '/app/practice',
    };
  }

  if (loading || (data && data.forUrl !== url)) return <Loading />;
  if (error) return <ErrorBox message={error} />;
  if (!data) return <Empty title={t('quiz.notFound')} action={<Link to="/app" className="font-black text-brand">{t('nav.dashboard')}</Link>} />;
  if (!data.questions.length) {
    return <Empty title={t('quiz.noQuestions')} text={t('quiz.noQuestionsText')} action={<Link to={data.exitTo} className="font-black text-brand">{t('common.back')}</Link>} />;
  }

  return (
    <QuizRunner
      key={data.forUrl}
      subjectId={data.subject.id} testType={data.testType} questions={data.questions} mode={data.mode}
      topicId={data.topic?.id} assignmentId={data.assignmentId} difficulty={data.difficulty}
      title={data.title} color={data.subject.color} exitTo={data.exitTo}
      renderResultsExtra={(_, results) => {
        if (sp.get('type') === 'variant') {
          const pts = (q: typeof data.questions[number]) => Number(q.tags.find((x) => x.startsWith('points-'))?.slice(7) ?? 1);
          const got = data.questions.filter((q) => results[q.id]?.is_correct).reduce((a, q) => a + pts(q), 0);
          const max = data.questions.reduce((a, q) => a + pts(q), 0);
          return (
            <Card>
              <h3 className="text-lg font-black">{t('variants.points', { got, max })}</h3>
              <ProgressBar value={pct(got, max)} color={data.subject.color} className="my-2" />
              <p className="text-sm text-ink-soft">{t('variants.pointsNote')}</p>
            </Card>
          );
        }
        if (data.testType !== 'diagnostic' && data.testType !== 'final') return null;
        // per-topic breakdown of this test
        const rows = new Map<string, { c: number; n: number }>();
        for (const q of data.questions.filter((x) => x.topic_id)) {
          const k = q.topic_id ?? '';
          const r = rows.get(k) ?? { c: 0, n: 0 };
          r.n++; if (results[q.id]?.is_correct) r.c++;
          rows.set(k, r);
        }
        const list = [...rows.entries()].map(([id, r]) => ({ topic: data.topics.find((x) => x.id === id), p: pct(r.c, r.n) }))
          .sort((a, b) => a.p - b.p);
        const weak = list.filter((x) => x.p < 70).slice(0, 2);
        return (
          <Card>
            <h3 className="mb-3 text-lg font-black">{t('diagnostic.byTopic')}</h3>
            <div className="space-y-3">
              {list.map((x, n) => (
                <div key={n}>
                  <div className="mb-1 flex justify-between text-sm font-bold"><span>{x.topic ? tr(x.topic, 'title', lang) : '—'}</span><span>{x.p}%</span></div>
                  <ProgressBar value={x.p} color={x.p >= 80 ? '#48C9B0' : x.p >= 50 ? '#FFB84D' : '#FF8295'} />
                </div>
              ))}
            </div>
            {weak.length > 0 && <p className="mt-4 rounded-2xl bg-brand-light p-3 font-bold text-brand-dark">{t('diagnostic.focusOn', { topics: weak.map((w) => w.topic ? tr(w.topic, 'title', lang) : '').join(', ') })}</p>}
            <Link to={`/app/path/${data.subject.slug}`} className="mt-4 inline-flex items-center gap-2 font-black text-brand"><MapIcon className="h-4 w-4" />{t('diagnostic.openPath')}</Link>
          </Card>
        );
      }}
    />
  );
}
