// Word flashcards (ENGLISH WORLD): flip a card, hear the word, say whether you knew it.
// Students' answers go through vocab_review() (spaced repetition + a little XP); guests can practise without saving.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { ArrowLeft, Check, Layers, RotateCcw, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { tr } from '../lib/localize';
import { Button, ErrorBox, Loading, useAsync } from '../components/ui';
import {
  LEARNED_BOX, getCardIndex, getCards, getDeck, getDecks, getMyReviews, playCard, reviewCard,
  type VocabCard, type VocabReview,
} from '../lib/vocab';
import { Oly } from '../components/Oly';

const AUTO_KEY = 'it-olymp-cards-autosound';
function readAuto() { try { return localStorage.getItem(AUTO_KEY) !== '0'; } catch { return true; } }
function writeAuto(v: boolean) { try { localStorage.setItem(AUTO_KEY, v ? '1' : '0'); } catch { /* private mode */ } }

const isDue = (r: VocabReview | undefined) => !r || new Date(r.next_review_at).getTime() <= Date.now();

function useBase() {
  const { profile } = useAuth();
  return profile ? '/app/flashcards' : '/flashcards';
}

function Hero({ children }: { children?: React.ReactNode }) {
  const { t } = useTranslation();
  return (
    <section className="relative overflow-hidden rounded-4xl bg-gradient-to-br from-[#4E8FE0] via-[#7558DB] to-[#FF8295] p-6 text-white shadow-soft sm:p-10">
      <div className="grid items-center gap-4 md:grid-cols-[1fr_auto]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-black uppercase tracking-widest"><Layers className="h-4 w-4" />ENGLISH WORLD</p>
          <h1 className="mt-2 text-4xl font-black">{t('cards.title')}</h1>
          <p className="mt-2 max-w-2xl text-white/90">{t('cards.text')}</p>
          {children}
        </div>
        <Oly size={120} mood="happy" />
      </div>
    </section>
  );
}

export function FlashcardsHub() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'kk' | 'ru' | 'en';
  const { profile } = useAuth();
  const base = useBase();
  const [grade, setGrade] = useState<number | null>(profile?.grade && [6, 7].includes(profile.grade) ? profile.grade : null);
  const { data, error, loading, reload } = useAsync(async () => {
    const [decks, index, reviews] = await Promise.all([
      getDecks(), getCardIndex(), profile?.role === 'student' ? getMyReviews(profile.id) : Promise.resolve([] as VocabReview[]),
    ]);
    return { decks, index, reviews };
  }, [profile?.id]);
  const stats = useMemo(() => {
    const m = new Map<string, { total: number; learned: number; due: number }>();
    if (!data) return m;
    const rev = new Map(data.reviews.map((r) => [r.card_id, r]));
    for (const c of data.index) {
      const s = m.get(c.deck_id) ?? { total: 0, learned: 0, due: 0 };
      const r = rev.get(c.id);
      s.total++; if (r && r.box >= LEARNED_BOX) s.learned++; if (isDue(r)) s.due++;
      m.set(c.deck_id, s);
    }
    return m;
  }, [data]);
  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? ''} onRetry={reload} />;
  const grades = [...new Set(data.decks.map((d) => d.grade).filter((g): g is number => g != null))].sort();
  const shown = data.decks.filter((d) => grade == null || d.grade === grade);
  const learnedAll = [...stats.values()].reduce((a, s) => a + s.learned, 0);
  return (
    <div className="space-y-6">
      <Hero>
        {profile?.role === 'student' && <p className="mt-3 inline-flex rounded-2xl bg-white/15 px-4 py-2 font-black">{t('cards.learnedTotal', { n: learnedAll, total: data.index.length })}</p>}
      </Hero>
      {!profile && <p className="rounded-3xl bg-amber-50 p-4 font-bold text-amber-900">{t('cards.guestNote')}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-black uppercase tracking-wider text-slate-500">{t('common.grade')}</span>
        <button onClick={() => setGrade(null)} aria-pressed={grade == null} className={clsx('rounded-2xl px-4 py-1.5 font-black', grade == null ? 'bg-brand text-white' : 'bg-white shadow-soft')}>{t('cards.all')}</button>
        {grades.map((g) => (
          <button key={g} onClick={() => setGrade(g)} aria-pressed={grade === g} className={clsx('rounded-2xl px-4 py-1.5 font-black', grade === g ? 'bg-brand text-white' : 'bg-white shadow-soft')}>{g}</button>
        ))}
      </div>
      {shown.length === 0 ? <p className="text-slate-500">{t('cards.empty')}</p> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((d) => {
            const s = stats.get(d.id) ?? { total: 0, learned: 0, due: 0 };
            const pct = s.total ? Math.round((s.learned / s.total) * 100) : 0;
            return (
              <Link key={d.id} to={`${base}/${d.id}`} className="card-lift flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-soft focus-visible:outline focus-visible:outline-4 focus-visible:outline-brand/40">
                <div className="flex items-center gap-3">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF6FE] text-3xl" aria-hidden>{d.emoji ?? '📘'}</span>
                  <div className="min-w-0">
                    <h2 className="font-black leading-tight">{tr(d, 'title', lang)}</h2>
                    <p className="text-sm font-bold text-slate-500">{t('common.grade')} {d.grade} · {t('cards.words', { count: s.total })}</p>
                  </div>
                </div>
                {profile?.role === 'student' && (
                  <>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t('cards.learned')}>
                      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-sm font-bold text-slate-600">{t('cards.learnedOf', { n: s.learned, total: s.total })}{s.due > 0 && <> · <span className="text-brand">{t('cards.dueN', { n: s.due })}</span></>}</p>
                  </>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function DeckStudy() {
  const { id = '' } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'kk' | 'ru' | 'en';
  const { profile } = useAuth();
  const base = useBase();
  const student = profile?.role === 'student';
  const { data, error, loading, reload } = useAsync(async () => {
    const [deck, cards, reviews] = await Promise.all([getDeck(id), getCards(id), student && profile ? getMyReviews(profile.id) : Promise.resolve([] as VocabReview[])]);
    return { deck, cards, reviews };
  }, [id, profile?.id]);
  const [all, setAll] = useState(false);
  const [round, setRound] = useState(0);
  const queue = useMemo(() => {
    if (!data) return [] as VocabCard[];
    if (!student || all) return data.cards;
    const rev = new Map(data.reviews.map((r) => [r.card_id, r]));
    return data.cards.filter((c) => isDue(rev.get(c.id)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, all, student, round]);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [xp, setXp] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [auto, setAuto] = useState(readAuto);
  const card = queue[pos];

  useEffect(() => { setPos(0); setFlipped(false); setKnown(0); setXp(0); }, [queue]);
  const [noSound, setNoSound] = useState(false);
  const play = useCallback((c: VocabCard, what: 'word' | 'example' = 'word', rate = 1) => {
    void playCard(c, what, rate).then((ok) => setNoSound(!ok));
  }, []);
  useEffect(() => { if (card && auto) void playCard(card, 'word'); }, [card, auto]);

  const answer = useCallback(async (ok: boolean) => {
    if (!card || busy) return;
    setErr(null);
    if (student) {
      setBusy(true);
      try { const r = await reviewCard(card.id, ok); setXp((x) => x + (r.xp ?? 0)); }
      catch (e) { setErr((e as Error).message); setBusy(false); return; }
      setBusy(false);
    }
    if (ok) setKnown((k) => k + 1);
    setFlipped(false);
    setPos((p) => p + 1);
  }, [card, busy, student]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea')) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlipped((f) => !f); }
      else if (flipped && (e.key === '1' || e.key === 'ArrowLeft')) void answer(false);
      else if (flipped && (e.key === '2' || e.key === 'ArrowRight')) void answer(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flipped, answer]);

  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox message={error ?? ''} onRetry={reload} />;
  if (!data.deck) return <ErrorBox message={t('cards.notFound')} />;
  const translation = (c: VocabCard) => (lang === 'ru' ? c.translation_ru || c.translation_kz : lang === 'kk' ? c.translation_kz || c.translation_ru : c.translation_kz);
  const toggleAuto = () => { setAuto((a) => { writeAuto(!a); return !a; }); };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to={base} className="inline-flex items-center gap-2 font-black text-brand hover:underline"><ArrowLeft className="h-4 w-4" />{t('cards.title')}</Link>
        <button onClick={toggleAuto} aria-pressed={auto} className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2 text-sm font-black shadow-soft">
          {auto ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}{t('cards.auto')}
        </button>
      </div>
      <header className="flex items-center gap-3">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF6FE] text-3xl" aria-hidden>{data.deck.emoji ?? '📘'}</span>
        <div>
          <h1 className="text-2xl font-black">{tr(data.deck, 'title', lang)}</h1>
          <p className="font-bold text-slate-500">{t('common.grade')} {data.deck.grade} · {t('cards.words', { count: data.cards.length })}</p>
        </div>
      </header>
      {!student && <p className="rounded-3xl bg-amber-50 p-4 font-bold text-amber-900">{profile ? t('cards.staffNote') : t('cards.guestNote')}</p>}
      {err && <ErrorBox message={err} />}
      {noSound && <p role="status" className="rounded-3xl bg-slate-100 p-4 text-sm font-bold text-slate-700">{t('cards.noSpeech')}</p>}

      {queue.length === 0 ? (
        <div className="rounded-4xl bg-white p-8 text-center shadow-soft">
          <Oly size={110} mood="happy" />
          <h2 className="mt-3 text-2xl font-black">{t('cards.allDone')}</h2>
          <p className="mt-1 text-slate-600">{t('cards.allDoneText')}</p>
          <Button className="mt-4" onClick={() => setAll(true)}><Layers className="h-4 w-4" />{t('cards.practiceAll')}</Button>
        </div>
      ) : !card ? (
        <div className="rounded-4xl bg-white p-8 text-center shadow-soft">
          <Oly size={110} mood="celebrate" />
          <h2 className="mt-3 text-2xl font-black">{t('cards.done')}</h2>
          <p className="mt-1 text-lg font-bold text-slate-700">{t('cards.doneText', { n: known, total: queue.length })}</p>
          {xp > 0 && <p className="mt-1 font-black text-brand"><Sparkles className="mr-1 inline h-4 w-4" />+{xp} XP</p>}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button onClick={() => { setAll(false); setRound((r) => r + 1); void reload(); }}><RotateCcw className="h-4 w-4" />{t('cards.again')}</Button>
            <Link to={base} className="inline-flex items-center gap-2 rounded-2xl border-2 border-brand px-5 py-2 font-black text-brand">{t('cards.otherDecks')}</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(pos / queue.length) * 100}%` }} /></div>
            <span className="text-sm font-black text-slate-600">{t('cards.of', { n: pos + 1, total: queue.length })}</span>
          </div>
          <div className="[perspective:1400px]">
            <div className={clsx('relative min-h-[340px] transition-transform duration-500 [transform-style:preserve-3d]', flipped && '[transform:rotateY(180deg)]')}>
              {/* front */}
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-4xl bg-white p-8 text-center shadow-soft [backface-visibility:hidden]" aria-hidden={flipped}>
                {card.emoji && <span className="text-6xl" aria-hidden>{card.emoji}</span>}
                <p className="text-4xl font-black text-ink sm:text-5xl" lang="en">{card.word}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button onClick={() => play(card)} className="inline-flex items-center gap-2 rounded-2xl bg-[#EAF6FE] px-4 py-2 font-black text-[#2E6FB8]"><Volume2 className="h-5 w-5" />{t('cards.listen')}</button>
                  <button onClick={() => play(card, 'word', 0.7)} className="inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-2 font-black text-slate-700">🐢 {t('cards.slow')}</button>
                </div>
                <Button onClick={() => setFlipped(true)}>{t('cards.flip')}</Button>
              </div>
              {/* back */}
              <div className="absolute inset-0 flex flex-col justify-center gap-3 rounded-4xl bg-gradient-to-br from-[#EAF6FE] to-white p-8 shadow-soft [backface-visibility:hidden] [transform:rotateY(180deg)]" aria-hidden={!flipped}>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-3xl font-black text-ink" lang="en">{card.word}</p>
                  <button onClick={() => play(card)} aria-label={t('cards.listen')} className="rounded-2xl bg-white p-2 shadow-soft"><Volume2 className="h-5 w-5 text-[#2E6FB8]" /></button>
                </div>
                {translation(card) && <p className="text-2xl font-black text-brand">{translation(card)}</p>}
                {card.definition_en && <p className="text-slate-700" lang="en"><b>{t('cards.definition')}:</b> {card.definition_en}</p>}
                {card.example_en && (
                  <p className="flex items-start gap-2 text-slate-700" lang="en">
                    <span><b>{t('cards.example')}:</b> <i>{card.example_en}</i></span>
                    <button onClick={() => play(card, 'example')} aria-label={t('cards.listenExample')} className="shrink-0 rounded-xl bg-white p-1.5 shadow-soft"><Volume2 className="h-4 w-4 text-[#2E6FB8]" /></button>
                  </p>
                )}
                {card.synonym && <p className="text-slate-700" lang="en"><b>{t('cards.synonym')}:</b> {card.synonym}</p>}
              </div>
            </div>
          </div>
          {flipped ? (
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => void answer(false)} disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-3xl bg-rose-100 px-4 py-4 text-lg font-black text-rose-800 disabled:opacity-60"><X className="h-5 w-5" />{t('cards.didnt')}</button>
              <button onClick={() => void answer(true)} disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-3xl bg-emerald-100 px-4 py-4 text-lg font-black text-emerald-800 disabled:opacity-60"><Check className="h-5 w-5" />{t('cards.knew')}</button>
            </div>
          ) : <p className="text-center text-sm font-bold text-slate-500">{t('cards.hint')}</p>}
        </>
      )}
    </div>
  );
}
