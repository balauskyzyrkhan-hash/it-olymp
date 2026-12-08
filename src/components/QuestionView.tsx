import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { ArrowDown, ArrowUp, Check, X, ZoomIn } from 'lucide-react';
import type { Answer, Lang, Opt, Question, SubmitResult } from '../lib/types';
import { optText, shuffle, tr } from '../lib/localize';
import { Badge, DemoBadge, Input, Modal, Select } from './ui';

export const listOptions = (q: Question): Opt[] => (Array.isArray(q.options) ? q.options : []);
export const matchSides = (q: Question) => (Array.isArray(q.options) ? { left: [], right: [] } : q.options);

/** A question text may start with a reading passage / scenario, separated by an empty line */
export function splitPassage(text: string): { passage: string; stem: string } {
  const parts = text.split(/\n\s*\n/);
  if (parts.length < 2) return { passage: '', stem: text };
  return { passage: parts.slice(0, -1).join('\n\n'), stem: parts[parts.length - 1] };
}

const seedOf = (id: string) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Starting value for a question (ordering items are shuffled so the answer isn't given away) */
export function initialAnswer(q: Question): Answer {
  if (q.question_type === 'ordering') {
    const ids = listOptions(q).map((o) => o.id);
    let order = shuffle(ids, seedOf(q.id));
    if (order.join() === ids.join() && ids.length > 1) order = [...ids].reverse();
    return { order };
  }
  if (q.question_type === 'matching') return { pairs: {} };
  if (q.question_type === 'multiple') return { values: [] };
  return {};
}

export function isAnswered(q: Question, a: Answer | undefined): boolean {
  if (!a) return false;
  switch (q.question_type) {
    case 'single': case 'true_false': return !!a.value;
    case 'multiple': return (a.values?.length ?? 0) > 0;
    case 'fill_blank': case 'short_answer': return !!a.text?.trim();
    case 'ordering': return (a.order?.length ?? 0) > 0;
    case 'matching': return Object.keys(a.pairs ?? {}).length === matchSides(q).left.length;
  }
}

/** Human-readable version of an answer (for reviews and teacher reports) */
export function describeAnswer(q: Question, a: Answer | null | undefined, lang: Lang, t: (k: string) => string): string {
  if (!a || a.skipped) return '—';
  const opts = listOptions(q);
  const byId = (id: string) => optText(opts.find((o) => o.id === id), lang);
  switch (q.question_type) {
    case 'true_false': return a.value === 'true' ? t('quiz.true') : a.value === 'false' ? t('quiz.false') : '—';
    case 'single': return a.value ? byId(a.value) : '—';
    case 'multiple': return (a.values ?? []).map(byId).join(', ') || '—';
    case 'ordering': return (a.order ?? []).map(byId).join(' → ') || '—';
    case 'matching': {
      const { left, right } = matchSides(q);
      return Object.entries(a.pairs ?? {}).map(([l, r]) =>
        `${optText(left.find((o) => o.id === l), lang)} — ${optText(right.find((o) => o.id === r), lang)}`).join('; ') || '—';
    }
    default: return a.text ?? (a.accepted ?? []).join(' / ') ?? '—';
  }
}

export function QuestionView({ q, value, onChange, result, lang, number, total }: {
  q: Question; value: Answer; onChange: (a: Answer) => void; result?: SubmitResult | null; lang: Lang; number?: number; total?: number;
}) {
  const { t } = useTranslation();
  const [zoom, setZoom] = useState(false);
  const locked = !!result;
  const key = result?.correct_answer ?? null;
  const opts = listOptions(q);

  const optionButton = (id: string, label: string, selected: boolean, onClick: () => void, multi = false) => {
    const isKey = key && (key.value === id || key.values?.includes(id));
    return (
      <button key={id} type="button" disabled={locked} onClick={onClick} aria-pressed={selected}
        className={clsx('flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition',
          !locked && (selected ? 'border-brand bg-brand-light' : 'border-black/10 bg-white hover:border-brand/50'),
          locked && isKey && 'border-mint bg-mint/10',
          locked && selected && !isKey && 'border-coral bg-coral/10',
          locked && !selected && !isKey && 'border-black/5 bg-white opacity-70')}>
        <span className={clsx('flex h-6 w-6 shrink-0 items-center justify-center border-2', multi ? 'rounded-md' : 'rounded-full',
          selected ? 'border-brand bg-brand text-white' : 'border-black/20')}>
          {selected && <Check className="h-4 w-4" aria-hidden />}
        </span>
        <span className="flex-1">{label}</span>
        {locked && isKey && <Check className="h-5 w-5 text-mint" aria-label={t('quiz.correctAnswer')} />}
        {locked && selected && !isKey && <X className="h-5 w-5 text-coral" aria-hidden />}
      </button>
    );
  };

  let body: ReactNode = null;
  switch (q.question_type) {
    case 'single':
      body = <div className="grid gap-2">{opts.map((o) => optionButton(o.id, optText(o, lang), value.value === o.id, () => onChange({ value: o.id })))}</div>;
      break;
    case 'true_false':
      body = <div className="grid gap-2 sm:grid-cols-2">{[['true', t('quiz.true')], ['false', t('quiz.false')]].map(([id, label]) =>
        optionButton(id, label, value.value === id, () => onChange({ value: id })))}</div>;
      break;
    case 'multiple':
      body = (
        <div className="grid gap-2">
          <p className="text-sm text-ink-soft">{t('quiz.selectAll')}</p>
          {opts.map((o) => {
            const sel = value.values?.includes(o.id) ?? false;
            return optionButton(o.id, optText(o, lang), sel, () =>
              onChange({ values: sel ? (value.values ?? []).filter((x) => x !== o.id) : [...(value.values ?? []), o.id] }), true);
          })}
        </div>
      );
      break;
    case 'fill_blank': case 'short_answer':
      body = (
        <div className="space-y-2">
          <Input value={value.text ?? ''} disabled={locked} onChange={(e) => onChange({ text: e.target.value })}
            placeholder={t('quiz.typeAnswer')} aria-label={t('quiz.typeAnswer')} className="text-lg" maxLength={200} />
          {locked && key?.accepted && <p className="text-sm"><b>{t('quiz.correctAnswer')}:</b> {key.accepted.join(' / ')}</p>}
        </div>
      );
      break;
    case 'ordering': {
      const order = value.order ?? opts.map((o) => o.id);
      const move = (i: number, d: number) => {
        const n = [...order]; const j = i + d; if (j < 0 || j >= n.length) return;
        [n[i], n[j]] = [n[j], n[i]]; onChange({ order: n });
      };
      body = (
        <div className="space-y-2">
          <p className="text-sm text-ink-soft">{t('quiz.orderHint')}</p>
          <ol className="space-y-2">
            {order.map((id, i) => (
              <li key={id} className="flex items-center gap-3 rounded-2xl border-2 border-black/10 bg-white px-3 py-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-light text-sm font-black text-brand-dark">{i + 1}</span>
                <span className="flex-1 font-semibold">{optText(opts.find((o) => o.id === id), lang)}</span>
                {!locked && <>
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded-lg p-1.5 hover:bg-black/5 disabled:opacity-30" aria-label={t('quiz.moveUp')}><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === order.length - 1} className="rounded-lg p-1.5 hover:bg-black/5 disabled:opacity-30" aria-label={t('quiz.moveDown')}><ArrowDown className="h-4 w-4" /></button>
                </>}
              </li>
            ))}
          </ol>
          {locked && key?.order && <p className="text-sm"><b>{t('quiz.correctOrder')}:</b> {key.order.map((id) => optText(opts.find((o) => o.id === id), lang)).join(' → ')}</p>}
        </div>
      );
      break;
    }
    case 'matching': {
      const { left, right } = matchSides(q);
      const rightShuffled = shuffle(right, seedOf(q.id));
      body = (
        <div className="space-y-2">
          <p className="text-sm text-ink-soft">{t('quiz.matchHint')}</p>
          {left.map((l) => {
            const chosen = value.pairs?.[l.id] ?? '';
            const ok = key?.pairs ? key.pairs[l.id] === chosen : null;
            return (
              <div key={l.id} className={clsx('grid items-center gap-2 rounded-2xl border-2 bg-white p-3 sm:grid-cols-2',
                ok === true ? 'border-mint' : ok === false ? 'border-coral' : 'border-black/10')}>
                <span className="font-semibold">{optText(l, lang)}</span>
                <Select value={chosen} disabled={locked} aria-label={optText(l, lang)}
                  onChange={(e) => onChange({ pairs: { ...(value.pairs ?? {}), [l.id]: e.target.value } })}>
                  <option value="">{t('quiz.choose')}</option>
                  {rightShuffled.map((r) => <option key={r.id} value={r.id}>{optText(r, lang)}</option>)}
                </Select>
                {ok === false && key?.pairs && <span className="text-sm text-[#1f8a76] sm:col-span-2">✓ {optText(right.find((r) => r.id === key.pairs![l.id]), lang)}</span>}
              </div>
            );
          })}
        </div>
      );
      break;
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {number !== undefined && total !== undefined && <Badge>{t('quiz.questionOf', { n: number, total })}</Badge>}
        <Badge color={q.difficulty === 'easy' ? 'mint' : q.difficulty === 'medium' ? 'sky' : q.difficulty === 'hard' ? 'sun' : 'coral'}>{t(`difficulty.${q.difficulty}`)}</Badge>
        {q.is_demo && <DemoBadge />}
      </div>
      {(() => {
        const { passage, stem } = splitPassage(tr(q, 'question_text', lang));
        return (
          <>
            {passage && <div className="max-h-80 overflow-y-auto whitespace-pre-line rounded-2xl bg-page p-4 text-[15px] leading-relaxed">{passage}</div>}
            <h2 className="whitespace-pre-line text-xl font-extrabold leading-snug">{stem}</h2>
          </>
        );
      })()}
      {q.media_url && (/\.(mp3|ogg|wav|m4a)(\?|$)/i.test(q.media_url)
        ? <audio controls src={q.media_url} className="w-full" preload="none" />
        : (
          <button type="button" onClick={() => setZoom(true)} className="group relative block w-full text-left" aria-label={t('quiz.zoom')}>
            <img src={q.media_url} alt={t('quiz.questionImage')} loading="lazy"
              className={clsx('rounded-2xl border border-black/5 object-contain', q.tags?.includes('olymp-2025') ? 'w-full max-w-3xl' : 'max-h-72')} />
            <span className="absolute right-2 top-2 flex items-center gap-1 rounded-xl bg-ink/70 px-2 py-1 text-xs font-bold text-white"><ZoomIn className="h-3.5 w-3.5" />{t('quiz.zoom')}</span>
          </button>
        ))}
      {q.media_url && (
        <Modal open={zoom} onClose={() => setZoom(false)} title={t('quiz.questionImage')} wide>
          <div className="overflow-x-auto"><img src={q.media_url} alt="" className="min-w-[640px] max-w-none sm:min-w-0 sm:max-w-full" /></div>
        </Modal>
      )}
      {body}
    </div>
  );
}
