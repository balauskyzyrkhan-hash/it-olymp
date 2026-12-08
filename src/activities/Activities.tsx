import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, RotateCcw, Shuffle, Undo2, Volume2, X } from 'lucide-react';
import { triText } from '../labs/LabViewer';
import { GRADES } from '../lib/types';
import { eraColor, eraName, events, morphColor, morphName, parsedWords, sentencesEn, sentencesKz, words, type Era, type HEvent, type Sentence } from './data';
import { worlds, type WorldSlug } from '../worlds/theme';

const shuffled = <T,>(a: T[], seed = Math.random()) => {
  const r = [...a]; let s = Math.floor(seed * 1e9) || 1;
  for (let i = r.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) & 0x7fffffff; const j = s % (i + 1); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};
const store = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};

const META: Record<string, { subject: WorldSlug; emoji: string; key: string }> = {
  'word-power': { subject: 'english', emoji: '🃏', key: 'wordPower' }, 'sentence-en': { subject: 'english', emoji: '🧩', key: 'sentenceEn' },
  'word-structure': { subject: 'kazakh', emoji: '🔤', key: 'wordStructure' }, 'sentence-kz': { subject: 'kazakh', emoji: '🧩', key: 'sentenceKz' },
  timeline: { subject: 'history', emoji: '🗺️', key: 'timeline' }, sequence: { subject: 'history', emoji: '⏳', key: 'sequence' },
};

export default function ActivityPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const inApp = useLocation().pathname.startsWith('/app');
  const m = META[id ?? ''];
  const [grade, setGrade] = useState<number>(0);
  if (!m) return <p className="p-6">{t('quiz.notFound')}</p>;
  const w = worlds[m.subject];
  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-4xl p-6 text-white shadow-soft sm:p-8" style={{ background: w.gradient }}>
        <div className="pointer-events-none absolute -right-4 -top-6 select-none text-[8rem] leading-none opacity-25" aria-hidden>{m.emoji}</div>
        <Link to={inApp ? `/app/subjects/${m.subject}` : `/subjects/${m.subject}`} className="inline-flex items-center gap-1 text-sm font-bold text-white/90 hover:text-white"><ArrowLeft className="h-4 w-4" />{w.brand}</Link>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">{t(`act.${m.key}.title`)}</h1>
        <p className="mt-1 max-w-2xl text-white/90">{t(`act.${m.key}.long`)}</p>
        {id !== 'timeline' && id !== 'sequence' && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm font-black uppercase tracking-wider text-white/80">{t('common.grade')}</span>
            {[0, ...GRADES].map((g) => (
              <button key={g} onClick={() => setGrade(g)} aria-pressed={grade === g} className={clsx('h-9 min-w-9 rounded-xl px-3 text-sm font-black', grade === g ? 'bg-white text-ink' : 'bg-white/15 hover:bg-white/25')}>{g || t('common.all')}</button>
            ))}
          </div>
        )}
      </div>
      {id === 'word-power' && <WordPower grade={grade} />}
      {id === 'sentence-en' && <Constructor key={'en' + grade} list={sentencesEn} grade={grade} color={w.c[0]} />}
      {id === 'sentence-kz' && <Constructor key={'kz' + grade} list={sentencesKz} grade={grade} color={w.c[0]} />}
      {id === 'word-structure' && <WordStructure key={grade} grade={grade} />}
      {id === 'timeline' && <Timeline />}
      {id === 'sequence' && <SequenceGame />}
    </div>
  );
}

// ------------------------------------------------------------------ Word Power
function speak(text: string) {
  try { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* no speech */ }
}
function WordPower({ grade }: { grade: number }) {
  const { t } = useTranslation();
  const base = useMemo(() => words.filter((x) => !grade || x.grade === grade), [grade]);
  const [order, setOrder] = useState(base);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [known, setKnown] = useState<Record<string, 'know' | 'practice'>>(() => store.get('itolymp.words', {}));
  const tts = typeof window !== 'undefined' && 'speechSynthesis' in window;
  useEffect(() => { setOrder(base); setI(0); setFlip(false); }, [base]);
  const card = order[i];
  const mark = (v: 'know' | 'practice') => { const n = { ...known, [card.w]: v }; setKnown(n); store.set('itolymp.words', n); setFlip(false); setI((x) => (x + 1) % order.length); };
  if (!card) return null;
  const k = Object.values(known).filter((v) => v === 'know').length;
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <div className="space-y-4">
        <div className="[perspective:1200px]">
          <button onClick={() => setFlip(!flip)} aria-label={t('act.wordPower.flip')}
            className="relative h-80 w-full transition-transform duration-500 [transform-style:preserve-3d]" style={{ transform: flip ? 'rotateY(180deg)' : 'none' }}>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-4xl bg-white p-6 shadow-soft [backface-visibility:hidden]">
              <span className="text-7xl" aria-hidden>{card.pic}</span>
              <span className="text-5xl font-black text-ink">{card.w}</span>
              <span className="text-sm font-bold text-ink-soft">{t('common.gradeN', { n: card.grade })} · {t('act.wordPower.tapToFlip')}</span>
            </div>
            <div className="absolute inset-0 flex flex-col justify-center gap-2 rounded-4xl bg-gradient-to-br from-[#62B9F4] to-[#7558DB] p-6 text-left text-white shadow-soft [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <p className="text-3xl font-black">{card.w}</p>
              <p><b>{t('act.wordPower.kz')}:</b> {card.kz}</p>
              <p><b>{t('act.wordPower.ru')}:</b> {card.ru}</p>
              <p><b>{t('act.wordPower.def')}:</b> {card.def}</p>
              <p className="italic">“{card.ex}”</p>
              {card.syn && <p><b>{t('act.wordPower.syn')}:</b> {card.syn}</p>}
            </div>
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button onClick={() => { setI((x) => (x - 1 + order.length) % order.length); setFlip(false); }} className="rounded-2xl bg-white px-4 py-2 font-bold shadow-soft"><ArrowLeft className="inline h-4 w-4" /> {t('common.previous')}</button>
          {tts && <button onClick={() => speak(card.w + '. ' + card.ex)} className="rounded-2xl bg-white px-4 py-2 font-bold shadow-soft"><Volume2 className="inline h-4 w-4" /> {t('act.wordPower.listen')}</button>}
          <button onClick={() => { setOrder(shuffled(base)); setI(0); setFlip(false); }} className="rounded-2xl bg-white px-4 py-2 font-bold shadow-soft"><Shuffle className="inline h-4 w-4" /> {t('act.wordPower.shuffle')}</button>
          <button onClick={() => { setI((x) => (x + 1) % order.length); setFlip(false); }} className="rounded-2xl bg-white px-4 py-2 font-bold shadow-soft">{t('common.next')} <ArrowRight className="inline h-4 w-4" /></button>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button onClick={() => mark('know')} className="rounded-2xl bg-mint px-5 py-2.5 font-black text-white shadow-soft"><Check className="inline h-4 w-4" /> {t('act.wordPower.know')}</button>
          <button onClick={() => mark('practice')} className="rounded-2xl bg-coral px-5 py-2.5 font-black text-white shadow-soft"><RotateCcw className="inline h-4 w-4" /> {t('act.wordPower.practice')}</button>
        </div>
      </div>
      <aside className="space-y-3 rounded-3xl bg-white p-4 shadow-soft">
        <p className="font-black">{t('act.wordPower.deck', { i: i + 1, n: order.length })}</p>
        <p className="text-sm text-ink-soft">{t('act.wordPower.known', { k })}</p>
        <ul className="max-h-80 space-y-1 overflow-y-auto">
          {order.map((x, j) => (
            <li key={x.w}><button onClick={() => { setI(j); setFlip(false); }} className={clsx('flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-sm font-bold', j === i ? 'bg-brand-light' : 'hover:bg-page')}>
              <span aria-hidden>{x.pic}</span><span className="flex-1">{x.w}</span>
              {known[x.w] === 'know' && <Check className="h-4 w-4 text-mint" />}{known[x.w] === 'practice' && <RotateCcw className="h-4 w-4 text-coral" />}
            </button></li>
          ))}
        </ul>
        <p className="text-xs text-ink-soft">{t('act.savedLocally')}</p>
      </aside>
    </div>
  );
}

// ------------------------------------------------------------------ Sentence constructor
const norm = (a: string[]) => a.join(' ').toLowerCase();
function Constructor({ list, grade, color }: { list: Sentence[]; grade: number; color: string }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const pool = useMemo(() => list.filter((s) => !grade || s.grade === grade), [list, grade]);
  const [n, setN] = useState(0);
  const s = pool[n % pool.length];
  const [bank, setBank] = useState<{ id: number; w: string }[]>([]);
  const [built, setBuilt] = useState<{ id: number; w: string }[]>([]);
  const [res, setRes] = useState<null | boolean>(null);
  const [score, setScore] = useState({ ok: 0, all: 0 });
  useEffect(() => {
    if (!s) return;
    let b = shuffled(s.words.map((w, id) => ({ id, w })));
    if (norm(b.map((x) => x.w)) === norm(s.words)) b = [...b.slice(1), b[0]];
    setBank(b); setBuilt([]); setRes(null);
  }, [s]);
  if (!s) return null;
  const check = () => {
    const got = built.map((x) => x.w);
    const ok = [s.words, ...(s.alt ?? [])].some((a) => norm(a) === norm(got));
    setRes(ok); setScore((x) => ({ ok: x.ok + (ok ? 1 : 0), all: x.all + 1 }));
  };
  const chip = 'rounded-xl px-3 py-2 font-bold shadow-soft transition active:scale-95';
  return (
    <div className="space-y-4 rounded-4xl bg-white p-5 shadow-soft sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-black text-ink-soft">{t('act.task', { i: (n % pool.length) + 1, n: pool.length })} · {t('common.gradeN', { n: s.grade })}</p>
        <p className="text-sm font-black" style={{ color }}>{t('act.score', { ok: score.ok, all: score.all })}</p>
      </div>
      <p className="rounded-2xl bg-page p-3 text-sm"><b>{t('act.hint')}:</b> {triText(s.hint, lang)}</p>
      <div className={clsx('flex min-h-[4.5rem] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-3', res === true ? 'border-mint bg-mint/10' : res === false ? 'border-coral bg-coral/10' : 'border-black/15')} aria-live="polite">
        {built.length === 0 && <span className="text-ink-soft">{t('act.sentence.tapWords')}</span>}
        {built.map((x) => <button key={x.id} disabled={res !== null} onClick={() => { setBuilt(built.filter((y) => y.id !== x.id)); setBank([...bank, x]); }} className={clsx(chip, 'text-white')} style={{ background: color }}>{x.w}</button>)}
      </div>
      <div className="flex flex-wrap gap-2">
        {bank.map((x) => <button key={x.id} disabled={res !== null} onClick={() => { setBank(bank.filter((y) => y.id !== x.id)); setBuilt([...built, x]); }} className={clsx(chip, 'bg-white ring-2 ring-black/10 hover:ring-brand')}>{x.w}</button>)}
      </div>
      {res === false && <p className="font-bold text-[#c4405a]"><X className="inline h-4 w-4" /> {t('act.sentence.correctIs')}: <span className="text-ink">{s.words.join(' ')}</span></p>}
      {res === true && <p className="font-bold text-[#178a74]"><Check className="inline h-4 w-4" /> {t('act.correct')}</p>}
      <div className="flex flex-wrap gap-2">
        {res === null
          ? <><button onClick={check} disabled={bank.length > 0} className="rounded-2xl px-5 py-2.5 font-black text-white disabled:opacity-40" style={{ background: color }}>{t('act.check')}</button>
              <button onClick={() => { setBank(shuffled(s.words.map((w, id) => ({ id, w })))); setBuilt([]); }} className="rounded-2xl bg-page px-4 py-2.5 font-bold"><Undo2 className="inline h-4 w-4" /> {t('act.reset')}</button></>
          : <button onClick={() => setN(n + 1)} className="rounded-2xl px-5 py-2.5 font-black text-white" style={{ background: color }}>{t('common.next')} <ArrowRight className="inline h-4 w-4" /></button>}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Word structure (Kazakh)
function WordStructure({ grade }: { grade: number }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const pool = useMemo(() => parsedWords.filter((x) => !grade || x.grade === grade), [grade]);
  const [n, setN] = useState(0);
  const item = pool[n % pool.length];
  const [cuts, setCuts] = useState<Set<number>>(new Set());
  const [shown, setShown] = useState(false);
  useEffect(() => { setCuts(new Set()); setShown(false); }, [item]);
  if (!item) return null;
  const letters = [...item.word];
  const right = new Set<number>(); let pos = 0;
  item.parts.slice(0, -1).forEach(([p]) => { pos += [...p].length; right.add(pos); });
  const ok = shown && cuts.size === right.size && [...right].every((c) => cuts.has(c));
  const toggle = (c: number) => { if (shown) return; const s = new Set(cuts); if (s.has(c)) s.delete(c); else s.add(c); setCuts(s); };
  return (
    <div className="space-y-5 rounded-4xl bg-white p-5 shadow-soft sm:p-8">
      <p className="text-sm font-black text-ink-soft">{t('act.task', { i: (n % pool.length) + 1, n: pool.length })} · {t('common.gradeN', { n: item.grade })}</p>
      <p>{t('act.wordStructure.howto')}</p>
      <div className="flex flex-wrap items-end justify-center gap-0 py-4 text-5xl font-black sm:text-6xl" aria-label={item.word}>
        {letters.map((ch, i) => (
          <span key={i} className="flex items-end">
            <span className="px-0.5">{ch}</span>
            {i < letters.length - 1 && (
              <button onClick={() => toggle(i + 1)} aria-pressed={cuts.has(i + 1)} aria-label={t('act.wordStructure.cutAfter', { ch })}
                className={clsx('mx-0.5 h-14 w-2.5 rounded-full transition', cuts.has(i + 1) ? (shown ? (right.has(i + 1) ? 'bg-mint' : 'bg-coral') : 'bg-brand') : shown && right.has(i + 1) ? 'bg-sun' : 'bg-black/5 hover:bg-brand/40')} />
            )}
          </span>
        ))}
      </div>
      {shown && (
        <div className="space-y-3">
          <p className={clsx('font-black', ok ? 'text-[#178a74]' : 'text-[#c4405a]')}>{ok ? t('act.correct') : t('act.wordStructure.missed')}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {item.parts.map(([p, type], i) => (
              <div key={i} className="rounded-2xl px-4 py-2 text-center text-white" style={{ background: morphColor[type] }}>
                <p className="text-2xl font-black">{p}</p><p className="text-xs font-bold">{triText(morphName[type], lang)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        {!shown ? <button onClick={() => setShown(true)} className="rounded-2xl bg-[#1FA79A] px-5 py-2.5 font-black text-white">{t('act.check')}</button>
          : <button onClick={() => setN(n + 1)} className="rounded-2xl bg-[#1FA79A] px-5 py-2.5 font-black text-white">{t('common.next')} <ArrowRight className="inline h-4 w-4" /></button>}
      </div>
      <div className="flex flex-wrap justify-center gap-2 text-xs font-bold">
        {(Object.keys(morphName) as (keyof typeof morphName)[]).map((k) => <span key={k} className="rounded-full px-2 py-1 text-white" style={{ background: morphColor[k] }}>{triText(morphName[k], lang)}</span>)}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ History timeline
function Timeline() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [era, setEra] = useState<Era | ''>('');
  const [sel, setSel] = useState<HEvent>(events.find((e) => e.year === 1465)!);
  const list = events.filter((e) => !era || e.era === era);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setEra('')} aria-pressed={!era} className={clsx('rounded-full px-3 py-1.5 text-sm font-bold', !era ? 'bg-ink text-white' : 'bg-white shadow-soft')}>{t('common.all')}</button>
        {(Object.keys(eraName) as Era[]).map((e) => (
          <button key={e} onClick={() => setEra(e)} aria-pressed={era === e} className={clsx('rounded-full px-3 py-1.5 text-sm font-bold', era === e ? 'text-white' : 'bg-white shadow-soft')} style={era === e ? { background: eraColor[e] } : undefined}>{triText(eraName[e], lang)}</button>
        ))}
      </div>
      <div className="overflow-x-auto rounded-4xl bg-white p-5 shadow-soft">
        <ol className="relative flex min-w-max items-start gap-3 pb-2 pt-8">
          <span className="absolute left-0 right-0 top-[3.1rem] h-1.5 rounded-full bg-gradient-to-r from-[#B5793A] via-[#D49A2A] to-[#1FA79A]" aria-hidden />
          {list.map((e) => (
            <li key={e.label + e.year} className="relative w-28 shrink-0 text-center">
              <button onClick={() => setSel(e)} aria-pressed={sel === e} className="group flex w-full flex-col items-center gap-2">
                <span className="text-xs font-black text-ink-soft">{e.label}</span>
                <span className={clsx('relative z-10 h-6 w-6 rounded-full border-4 border-white shadow transition', sel === e && 'scale-125')} style={{ background: eraColor[e.era] }} />
                <span className={clsx('text-sm font-bold leading-tight', sel === e ? 'text-ink' : 'text-ink-soft group-hover:text-ink')}>{triText(e.title, lang)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="rounded-4xl p-6 text-white shadow-soft fade-in" key={sel.label} style={{ background: `linear-gradient(135deg, ${eraColor[sel.era]}, #1B2A5C)` }}>
        <p className="text-sm font-black uppercase tracking-wider text-white/80">{triText(eraName[sel.era], lang)} · {sel.label}</p>
        <h2 className="mt-1 text-3xl font-black">{triText(sel.title, lang)}</h2>
        <p className="mt-2 max-w-3xl text-lg">{triText(sel.text, lang)}</p>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Event sequencing
function SequenceGame() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const pick = () => shuffled(shuffled(events).slice(0, 5));
  const [items, setItems] = useState<HEvent[]>(pick);
  const [done, setDone] = useState(false);
  const [score, setScore] = useState({ ok: 0, all: 0 });
  const correct = [...items].sort((a, b) => a.year - b.year);
  const ok = items.every((e, i) => e === correct[i]);
  const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= items.length) return; const a = [...items]; [a[i], a[j]] = [a[j], a[i]]; setItems(a); };
  return (
    <div className="space-y-4 rounded-4xl bg-white p-5 shadow-soft sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold">{t('act.sequence.howto')}</p>
        <p className="text-sm font-black text-[#2E4A8F]">{t('act.score', { ok: score.ok, all: score.all })}</p>
      </div>
      <ol className="space-y-2">
        {items.map((e, i) => (
          <li key={e.label + e.year} className={clsx('flex items-center gap-3 rounded-2xl border-2 p-3', done ? (e === correct[i] ? 'border-mint bg-mint/10' : 'border-coral bg-coral/10') : 'border-black/10')}>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-black text-white" style={{ background: eraColor[e.era] }}>{i + 1}</span>
            <span className="flex-1 font-bold">{triText(e.title, lang)}{done && <span className="ml-2 text-sm text-ink-soft">({e.label})</span>}</span>
            {!done && <>
              <button onClick={() => move(i, -1)} disabled={i === 0} aria-label={t('act.sequence.up')} className="rounded-xl bg-page p-2 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
              <button onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={t('act.sequence.down')} className="rounded-xl bg-page p-2 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
            </>}
          </li>
        ))}
      </ol>
      {done && <p className={clsx('font-black', ok ? 'text-[#178a74]' : 'text-[#c4405a]')}>{ok ? t('act.correct') : t('act.sequence.notQuite')}</p>}
      {!done ? <button onClick={() => { setDone(true); setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), all: s.all + 1 })); }} className="rounded-2xl bg-[#2E4A8F] px-5 py-2.5 font-black text-white">{t('act.check')}</button>
        : <button onClick={() => { setItems(pick()); setDone(false); }} className="rounded-2xl bg-[#2E4A8F] px-5 py-2.5 font-black text-white">{t('act.sequence.again')} <ArrowRight className="inline h-4 w-4" /></button>}
    </div>
  );
}
