import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, HelpCircle, Lightbulb, Sparkles, XCircle } from 'lucide-react';
import type { Answer, FinishResult, Question, SubmitResult, TestType } from '../lib/types';
import { discardAttempt, finishAttempt, startAttempt, submitAnswer } from '../lib/api';
import { formatDuration, tr } from '../lib/localize';
import { useAuth } from '../context/AuthContext';
import { QuestionView, describeAnswer, initialAnswer, isAnswered, splitPassage } from './QuestionView';
import { Badge, Button, Card, ErrorBox, Loading, Modal, ProgressBar } from './ui';
import { Oly, OlySays } from './Oly';

export interface QuizProps {
  subjectId: string;
  testType: TestType;
  questions: Question[];
  topicId?: string | null;
  assignmentId?: string | null;
  difficulty?: string | null;
  /** learn = instant feedback after each question; test = results at the end */
  mode: 'learn' | 'test';
  title: string;
  color?: string;
  onFinished?: (r: FinishResult, results: Record<string, SubmitResult>) => void;
  renderResultsExtra?: (r: FinishResult, results: Record<string, SubmitResult>) => ReactNode;
  exitTo: string;
}

export function QuizRunner(p: QuizProps) {
  const { t } = useTranslation();
  const { lang } = useAuth();
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>(() =>
    Object.fromEntries(p.questions.map((q) => [q.id, initialAnswer(q)])));
  const [results, setResults] = useState<Record<string, SubmitResult>>({});
  const [busy, setBusy] = useState(false);
  const [final, setFinal] = useState<FinishResult | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const times = useRef<Record<string, number>>({});
  const shownAt = useRef(Date.now());
  const started = useRef(false);
  const gone = useRef(false);

  const q = p.questions[i];

  useEffect(() => {
    if (started.current) return; // StrictMode safety: create the attempt once
    started.current = true;
    startAttempt({
      subjectId: p.subjectId, testType: p.testType, questionIds: p.questions.map((x) => x.id),
      topicId: p.topicId, assignmentId: p.assignmentId, difficulty: p.difficulty,
    }).then((id) => {
      // the student already left this page while the attempt was being created
      if (gone.current) void discardAttempt(id); else setAttemptId(id);
    }).catch((e) => setError(e.message));
  }, [p]);

  // leaving the page before any answer was sent: the empty attempt is removed,
  // so it does not stay "in progress" forever (older ones are closed by the server)
  const live = useRef({ attemptId: null as string | null, sent: 0, done: false });
  live.current = { attemptId, sent: Object.keys(results).length, done: !!final };
  useEffect(() => {
    gone.current = false; // StrictMode re-mount
    return () => {
      gone.current = true;
      const l = live.current;
      if (l.attemptId && !l.done && l.sent === 0) void discardAttempt(l.attemptId);
    };
  }, []);

  useEffect(() => {
    if (final) return;
    const h = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(h);
  }, [final]);

  // time spent on the current question
  const trackTime = () => {
    if (!q) return 0;
    const sec = Math.round((Date.now() - shownAt.current) / 1000);
    times.current[q.id] = (times.current[q.id] ?? 0) + sec;
    shownAt.current = Date.now();
    return times.current[q.id];
  };
  const friendly = (m: string) => (/ATTEMPT_FINISHED|FORBIDDEN/.test(m) ? t('quiz.expired') : m);
  const go = (n: number) => { trackTime(); setI(n); };

  async function check(skip = false) {
    if (!attemptId || !q) return;
    setBusy(true); setError(null);
    try {
      const r = await submitAnswer(attemptId, q.id, skip ? { skipped: true } : answers[q.id], trackTime());
      setResults((prev) => ({ ...prev, [q.id]: r }));
    } catch (e) { setError(friendly((e as Error).message)); } finally { setBusy(false); }
  }

  async function finish() {
    if (!attemptId) return;
    setConfirm(false); setBusy(true); setError(null);
    try {
      trackTime();
      const all = { ...results };
      if (p.mode === 'test') {
        for (const x of p.questions) {
          if (all[x.id] || !isAnswered(x, answers[x.id])) continue;
          all[x.id] = await submitAnswer(attemptId, x.id, answers[x.id], times.current[x.id] ?? 0);
        }
        setResults(all);
      }
      const r = await finishAttempt(attemptId);
      setFinal(r);
      p.onFinished?.(r, all);
    } catch (e) { setError(friendly((e as Error).message)); } finally { setBusy(false); }
  }

  if (error && !attemptId) return <ErrorBox message={t('quiz.startError', { msg: error })} />;
  if (!attemptId) return <Loading label={t('quiz.preparing')} />;

  // ------------------------------------------------------------ results screen
  if (final) {
    const good = final.percent >= 80; const ok = final.percent >= 50;
    return (
      <div className="space-y-6">
        <Card className="overflow-hidden p-0">
          <div className="flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left" style={{ background: 'linear-gradient(135deg,#F3EFFF,#E8F7FF)' }}>
            <Oly size={110} mood={good ? 'celebrate' : ok ? 'happy' : 'thinking'} />
            <div className="flex-1">
              <p className="text-sm font-bold uppercase tracking-wide text-brand">{p.title}</p>
              <h2 className="text-3xl font-black">{final.score} / {final.total} · {final.percent}%</h2>
              <p className="mt-1 text-ink-soft">{good ? t('quiz.resultGreat') : ok ? t('quiz.resultGood') : t('quiz.resultKeepGoing')}</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                <Badge color="sun"><Sparkles className="h-3 w-3" /> +{final.xp} XP</Badge>
                <Badge color="sky"><Clock className="h-3 w-3" /> {formatDuration(final.time_spent || elapsed)}</Badge>
              </div>
            </div>
          </div>
        </Card>
        {p.renderResultsExtra?.(final, results)}
        <Card>
          <h3 className="mb-3 text-lg font-black">{t('quiz.review')}</h3>
          <ol className="space-y-3">
            {p.questions.map((x, n) => {
              const r = results[x.id];
              return (
                <li key={x.id} className={clsx('rounded-2xl border-2 p-4', r?.is_correct ? 'border-mint/50 bg-mint/5' : 'border-coral/40 bg-coral/5')}>
                  <div className="flex items-start gap-2">
                    {r?.is_correct ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-mint" aria-label={t('quiz.correct')} /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-coral" aria-label={t('quiz.incorrect')} />}
                    <div className="flex-1 space-y-1">
                      <p className="font-bold">{n + 1}. {splitPassage(tr(x, 'question_text', lang)).stem}</p>
                      <p className="text-sm"><span className="text-ink-soft">{t('quiz.yourAnswer')}:</span> {r ? describeAnswer(x, answers[x.id], lang, t) : t('quiz.notAnswered')}</p>
                      {r && !r.is_correct && r.correct_answer && <p className="text-sm"><span className="text-ink-soft">{t('quiz.correctAnswer')}:</span> {describeAnswer(x, r.correct_answer, lang, t)}</p>}
                      {r && tr(r, 'explanation', lang) && <p className="rounded-xl bg-white/70 p-2 text-sm"><Lightbulb className="mr-1 inline h-4 w-4 text-sun" />{tr(r, 'explanation', lang)}</p>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>
        <div className="flex flex-wrap gap-3">
          <Link to={p.exitTo}><Button>{t('common.continue')}</Button></Link>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------ question screen
  const result = p.mode === 'learn' ? results[q.id] : undefined;
  const answeredCount = p.questions.filter((x) => (p.mode === 'learn' ? results[x.id] : isAnswered(x, answers[x.id]))).length;
  const last = i === p.questions.length - 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold uppercase tracking-wide" style={{ color: p.color ?? '#7558DB' }}>{p.title}</p>
          <p className="text-sm text-ink-soft">{t(p.mode === 'learn' ? 'quiz.learnMode' : 'quiz.testMode')}</p>
        </div>
        <Badge color="gray"><Clock className="h-3 w-3" /> {formatDuration(elapsed)}</Badge>
      </div>
      <ProgressBar value={(answeredCount / p.questions.length) * 100} color={p.color} label={t('quiz.progress')} />

      <Card className="p-6">
        <QuestionView key={q.id} q={q} lang={lang} value={answers[q.id] ?? {}} result={result}
          onChange={(a) => setAnswers((prev) => ({ ...prev, [q.id]: a }))} number={i + 1} total={p.questions.length} />

        {result && (
          <div className={clsx('mt-5 rounded-2xl p-4', result.is_correct ? 'bg-mint/10' : 'bg-coral/10')} aria-live="polite">
            <OlySays mood={result.is_correct ? 'celebrate' : 'thinking'} size={64}>
              <p className="font-black">{result.is_correct ? t('quiz.correctMsg') : t('quiz.incorrectMsg')}</p>
              {tr(result, 'explanation', lang) && <p className="mt-1 text-sm"><Lightbulb className="mr-1 inline h-4 w-4 text-sun" />{tr(result, 'explanation', lang)}</p>}
              {!result.is_correct && <p className="mt-2 text-xs text-ink-soft">{t('quiz.tryTip')}</p>}
            </OlySays>
          </div>
        )}
        {error && <div className="mt-4"><ErrorBox message={error} /></div>}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          {p.mode === 'test'
            ? <Button variant="ghost" onClick={() => go(i - 1)} disabled={i === 0}><ArrowLeft className="h-4 w-4" />{t('common.previous')}</Button>
            : <span />}
          <div className="flex flex-wrap gap-2">
            {p.mode === 'learn' && !result && (
              <>
                <Button variant="ghost" onClick={() => check(true)} loading={busy} title={t('quiz.showSolutionHint')}><HelpCircle className="h-4 w-4" />{t('quiz.showSolution')}</Button>
                <Button onClick={() => check()} disabled={!isAnswered(q, answers[q.id])} loading={busy}>{t('quiz.check')}</Button>
              </>
            )}
            {p.mode === 'learn' && result && (last
              ? <Button onClick={finish} loading={busy}>{t('quiz.finish')}</Button>
              : <Button onClick={() => go(i + 1)}>{t('common.next')}<ArrowRight className="h-4 w-4" /></Button>)}
            {p.mode === 'test' && (last
              ? <Button onClick={() => setConfirm(true)} loading={busy}>{t('quiz.finish')}</Button>
              : <Button onClick={() => go(i + 1)}>{t('common.next')}<ArrowRight className="h-4 w-4" /></Button>)}
          </div>
        </div>
      </Card>

      {p.mode === 'test' && (
        <nav className="flex flex-wrap gap-2" aria-label={t('quiz.navigation')}>
          {p.questions.map((x, n) => (
            <button key={x.id} onClick={() => go(n)} aria-current={n === i}
              className={clsx('h-9 w-9 rounded-xl text-sm font-black transition',
                n === i ? 'bg-brand text-white' : isAnswered(x, answers[x.id]) ? 'bg-brand-light text-brand-dark' : 'bg-white text-ink-soft shadow-soft')}>
              {n + 1}
            </button>
          ))}
        </nav>
      )}

      <Modal open={confirm} onClose={() => setConfirm(false)} title={t('quiz.confirmTitle')}>
        <p className="mb-4">{t('quiz.confirmText', { answered: answeredCount, total: p.questions.length })}</p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirm(false)}>{t('common.cancel')}</Button>
          <Button onClick={finish} loading={busy}>{t('quiz.finish')}</Button>
        </div>
      </Modal>
    </div>
  );
}
