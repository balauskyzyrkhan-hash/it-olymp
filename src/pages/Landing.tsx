import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import {
  ArrowRight, BarChart3, BookMarked, Bot, CheckCircle2, ClipboardCheck, Compass, FlaskConical, Languages, LogIn, School, ShieldCheck, Sparkles, Trophy,
} from 'lucide-react';
import { Oly, OlySays } from '../components/Oly';
import { IconByName } from '../components/SubjectIcon';
import { useAuth } from '../context/AuthContext';
import { GRADES, type Topic } from '../lib/types';
import { homeFor } from '../components/Layouts';
import { getAchievements, getOlympiadVariants, getSubjects, getTopics } from '../lib/api';
import { tr } from '../lib/localize';
import { HeroScene } from '../worlds/art';
import { worlds, type WorldSlug } from '../worlds/theme';
import { bioLabs, mathTools } from '../labs/registry';
import { triText } from '../labs/LabViewer';
import { isConfigured } from '../lib/supabase';

const BioModel = lazy(() => import('../labs/LabPages').then((m) => ({ default: m.BioModel })));
const SLUGS: WorldSlug[] = ['math', 'english', 'kazakh', 'history', 'biology'];
const NAMES: Record<WorldSlug, { kz: string; ru: string; en: string }> = {
  math: { kz: 'Математика', ru: 'Математика', en: 'Mathematics' }, english: { kz: 'Ағылшын тілі', ru: 'Английский язык', en: 'English' },
  kazakh: { kz: 'Қазақ тілі', ru: 'Казахский язык', en: 'Kazakh Language' }, history: { kz: 'Қазақстан тарихы', ru: 'История Казахстана', en: 'History of Kazakhstan' },
  biology: { kz: 'Биология', ru: 'Биология', en: 'Biology' },
};

/** The five subject worlds as large illustrated cards (used on the landing page and the public subjects page). */
export function WorldCards({ inApp, grade }: { inApp?: boolean; grade?: number }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
      {SLUGS.map((s, i) => {
        const w = worlds[s];
        return (
          <Link key={s} to={`${inApp ? '/app' : ''}/subjects/${s}${grade ? `?grade=${grade}` : ''}`}
            className={clsx('card-lift group overflow-hidden rounded-4xl bg-white shadow-soft', i === 0 && 'sm:col-span-2 lg:col-span-1')}>
            <div className="relative h-40 overflow-hidden" style={{ background: w.gradient }}>
              <div className="absolute inset-0 scale-[1.15] transition-transform duration-500 group-hover:scale-[1.25]"><HeroScene slug={s} /></div>
            </div>
            <div className="p-4">
              <p className="text-xs font-black uppercase tracking-widest" style={{ color: w.c[0] }}>{w.brand}</p>
              <p className="text-xl font-black">{triText(NAMES[s], lang)}</p>
              <p className="mt-1 text-sm text-ink-soft">{triText(w.tagline, lang)}</p>
              <span className="mt-3 inline-flex items-center gap-1 font-black" style={{ color: w.c[0] }}>{t('home.enter')}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

/** Mounts children only once the block scrolls into view (keeps the landing page light). */
function WhenVisible({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: '200px' });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={className}>{on ? children : null}</div>;
}

export default function Landing() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as 'kk' | 'ru' | 'en';
  const { session, profile } = useAuth();
  const nav = useNavigate();
  const start = session ? homeFor(profile?.role) : '/register';
  const [grade, setGrade] = useState(5);
  const [info, setInfo] = useState<{ topics: Topic[]; slugOf: Record<string, string>; olymp: number; ach: { code: string; icon: string; title_kz: string; title_ru: string; title_en: string }[] } | null>(null);

  useEffect(() => {
    if (!isConfigured) return;
    let alive = true;
    (async () => {
      try {
        const [topics, subjects, ach] = await Promise.all([getTopics(), getSubjects(), getAchievements().catch(() => [])]);
        const olymp = await getOlympiadVariants().then((l) => l.reduce((a, v) => a + v.count, 0)).catch(() => 0);
        if (alive) setInfo({ topics: topics.filter((x) => x.is_published), slugOf: Object.fromEntries(subjects.map((s) => [s.id, s.slug])), olymp, ach: ach as never });
      } catch { /* the landing page still works without live numbers */ }
    })();
    return () => { alive = false; };
  }, []);

  const steps = ['diagnostic', 'lessons', 'practice', 'challenge', 'olympiad', 'final'] as const;
  const stepIcon = ['🧭', '📘', '🎯', '⚔️', '🏆', '🎓'];
  const inApp = !!session;
  const labBase = inApp ? '/app/labs' : '/labs';

  return (
    <div className="overflow-hidden">
      {/* 1. HERO */}
      <section className="relative" style={{ background: 'radial-gradient(1200px 500px at 80% -10%, #62B9F4 0%, transparent 60%), linear-gradient(135deg,#5B3FC4 0%,#7558DB 45%,#8F6FF0 100%)' }}>
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <span className="float-slow absolute right-[38%] top-[70%] text-5xl">📐</span>
          <span className="float-slow absolute left-[44%] top-[8%] text-4xl" style={{ animationDelay: '-2s' }}>🧬</span>
          <span className="float-slow absolute bottom-[6%] right-[8%] text-4xl" style={{ animationDelay: '-4s' }}>📚</span>
          <span className="float-slow absolute bottom-[18%] left-[52%] text-4xl" style={{ animationDelay: '-3s' }}>🏺</span>
          <span className="float-slow absolute right-[6%] top-[12%] text-4xl" style={{ animationDelay: '-1s' }}>✍️</span>
          <div className="absolute -left-10 top-10 h-40 w-40 rounded-full bg-sun/40 blur-2xl" /><div className="absolute bottom-0 right-10 h-56 w-56 rounded-full bg-mint/40 blur-3xl" />
        </div>
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-[1.25fr_1fr] md:py-24">
          <div className="text-white">
            <p className="mb-4 inline-flex rounded-full bg-white/20 px-3 py-1 text-sm font-black">{t('home.badge')}</p>
            <p className="text-lg font-black tracking-widest text-sun">IT OLYMP · {t('landing.tagline')}</p>
            <h1 className="mt-2 text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">{t('home.title')}</h1>
            <p className="mt-4 max-w-xl text-lg text-white/90">{t('home.text')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => nav(start)} className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-lg font-black text-ink shadow-soft hover:bg-white/90"><Sparkles className="h-5 w-5" />{t('home.start')}</button>
              <a href="#worlds" className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/70 px-6 py-2.5 text-lg font-black text-white hover:bg-white/10"><Compass className="h-5 w-5" />{t('home.explore')}</a>
              {!session && <Link to="/login" className="inline-flex items-center gap-2 px-3 py-3 text-lg font-black text-white underline-offset-4 hover:underline"><LogIn className="h-5 w-5" />{t('home.login')}</Link>}
            </div>
          </div>
          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 scale-110 rounded-full bg-white/20 blur-2xl" />
              <Oly size={270} mood="happy" className="relative" />
              <div className="absolute -left-6 top-6 rounded-2xl bg-white px-4 py-2 font-black text-ink shadow-soft">{t('landing.olyHello')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SUBJECT WORLDS */}
      <section id="worlds" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
        <h2 className="text-center text-3xl font-black sm:text-4xl">{t('home.subjectsTitle')}</h2>
        <p className="mx-auto mb-8 mt-2 max-w-2xl text-center text-ink-soft">{t('home.subjectsText')}</p>
        <WorldCards inApp={inApp} />
      </section>

      {/* 3. GRADE SELECTOR */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><h2 className="text-3xl font-black">{t('home.gradeTitle')}</h2><p className="text-ink-soft">{t('home.gradeText')}</p></div>
            <div className="flex gap-2" role="group" aria-label={t('common.grade')}>
              {GRADES.map((g) => <button key={g} onClick={() => setGrade(g)} aria-pressed={grade === g} className={clsx('h-14 w-14 rounded-2xl text-2xl font-black shadow-soft transition', grade === g ? 'bg-brand text-white' : 'bg-page hover:bg-brand-light')}>{g}</button>)}
            </div>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-5">
            {SLUGS.map((s) => {
              const list = (info?.topics ?? []).filter((x) => info?.slugOf[x.subject_id] === s && x.grade === grade);
              return (
                <Link key={s} to={`${inApp ? '/app' : ''}/subjects/${s}?grade=${grade}`} className="card-lift rounded-3xl p-4" style={{ background: worlds[s].c[3] }}>
                  <p className="font-black" style={{ color: worlds[s].c[0] }}>{triText(NAMES[s], lang)}</p>
                  {info && <p className="text-xs font-bold text-ink-soft">{t('home.topics', { n: list.length })}</p>}
                  <ul className="mt-2 space-y-1 text-sm">{list.slice(0, 4).map((x) => <li key={x.id} className="truncate">• {tr(x, 'title', lang)}</li>)}</ul>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. OLYMP PATH */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-black">{t('home.journeyTitle')}</h2>
        <p className="mb-8 text-ink-soft">{t('home.journeyText')}</p>
        <ol className="relative grid gap-4 md:grid-cols-6">
          <span className="absolute left-0 right-0 top-9 hidden h-1.5 rounded-full bg-gradient-to-r from-mint via-sky to-coral md:block" aria-hidden />
          {steps.map((s, i) => (
            <li key={s} className="relative flex flex-col items-center text-center">
              <span className="relative z-10 flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-3xl bg-white text-3xl shadow-soft">{stepIcon[i]}</span>
              <span className="mt-2 text-xs font-black text-ink-soft">{i + 1}</span>
              <span className="font-black">{t(`path.stages.${s}`)}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 5 + 6. BIOLAB 3D (live model) */}
      <section className="py-16" style={{ background: worlds.biology.c[3] }}>
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-black uppercase tracking-widest text-[#12906B]"><FlaskConical className="h-4 w-4" />3D</p>
            <h2 className="mt-2 text-4xl font-black">{t('home.bioTitle')}</h2>
            <p className="mt-2 text-lg text-ink-soft">{t('home.bioText')}</p>
            <div className="mt-4 flex flex-wrap gap-2">{bioLabs.map((l) => <Link key={l.id} to={`${labBase}/bio/${l.id}`} className="rounded-full bg-white px-3 py-1.5 text-sm font-bold shadow-soft hover:bg-brand-light"><span aria-hidden>{l.emoji}</span> {triText(l.title, lang)}</Link>)}</div>
            <Link to={`${labBase}/bio/animal-cell`} className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#12906B] px-6 py-3 font-black text-white shadow-soft">{t('home.bioCta')}<ArrowRight className="h-5 w-5" /></Link>
          </div>
          <WhenVisible className="min-h-[340px]"><Suspense fallback={null}><BioModel id="animal-cell" color="#48C9B0" compact /></Suspense></WhenVisible>
        </div>
      </section>

      {/* 7. MATH LAB */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid items-center gap-8 overflow-hidden rounded-4xl p-6 text-white shadow-soft sm:p-10 lg:grid-cols-[1.2fr_1fr]" style={{ background: worlds.math.gradient }}>
          <div>
            <h2 className="text-4xl font-black">{t('home.mathTitle')}</h2>
            <p className="mt-2 text-lg text-white/90">{t('home.mathText')}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">{mathTools.map((m) => <Link key={m.id} to={`${labBase}/math/${m.id}`} className="rounded-2xl bg-white/15 p-3 hover:bg-white/25"><span className="text-2xl" aria-hidden>{m.emoji}</span><p className="font-black">{triText(m.title, lang)}</p></Link>)}</div>
          </div>
          <div className="h-64"><HeroScene slug="math" /></div>
        </div>
      </section>

      {/* 8. OLYMPIAD SIMULATOR */}
      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 md:grid-cols-2">
          <div className="relative flex h-64 items-center justify-center rounded-4xl bg-gradient-to-br from-coral via-sun to-[#F6C766] shadow-soft">
            <Trophy className="h-32 w-32 text-white drop-shadow-lg" />
            <span className="absolute left-6 top-6 rounded-2xl bg-white px-3 py-1 font-black text-ink shadow-soft">50 / 50</span>
            <span className="absolute bottom-6 right-6 rounded-2xl bg-white px-3 py-1 font-black text-ink shadow-soft">1 · 2 · 3</span>
          </div>
          <div>
            <h2 className="text-3xl font-black">{t('home.simTitle')}</h2>
            <p className="mt-2 text-ink-soft">{t('home.simText')}</p>
            <ul className="mt-4 space-y-2">{(t('home.simPoints', { returnObjects: true }) as string[]).map((x) => <li key={x} className="flex items-center gap-2 font-bold"><CheckCircle2 className="h-5 w-5 text-mint" />{x}</li>)}</ul>
            <button onClick={() => nav(session ? '/app/simulator' : '/register')} className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-ink px-5 py-2.5 font-black text-white">{t('home.start')}<ArrowRight className="h-4 w-4" /></button>
          </div>
        </div>
      </section>

      {/* 9. AI MENTORS + ACHIEVEMENTS */}
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-16 lg:grid-cols-2">
        <div className="rounded-4xl bg-white p-6 shadow-soft">
          <h2 className="flex items-center gap-2 text-2xl font-black"><Bot className="h-7 w-7 text-brand" />{t('home.mentorTitle')}</h2>
          <p className="mt-2 text-ink-soft">{t('home.mentorText')}</p>
          <div className="mt-4 flex flex-wrap gap-2">{SLUGS.map((s) => <span key={s} className="rounded-full px-3 py-1.5 text-sm font-black text-white" style={{ background: worlds[s].c[0] }}>{t(`mentor.${s}`)}</span>)}</div>
          <OlySays mood="thinking" size={64} className="mt-5"><p className="text-sm">{t('landing.olyTip')}</p></OlySays>
        </div>
        <div className="rounded-4xl bg-white p-6 shadow-soft">
          <h2 className="text-2xl font-black">{t('home.achTitle')}</h2>
          <p className="mt-2 text-ink-soft">{t('home.achText')}</p>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {(info?.ach ?? []).slice(0, 8).map((a, i) => (
              <div key={a.code} className="flex flex-col items-center gap-1 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-soft" style={{ background: ['#7558DB', '#FFB84D', '#48C9B0', '#FF8295', '#62B9F4'][i % 5] }}><IconByName name={a.icon} className="h-7 w-7" /></span>
                <span className="text-xs font-bold leading-tight">{tr(a, 'title', lang)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. TEACHERS */}
      <section className="bg-ink py-16 text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-2">
          <div>
            <School className="mb-3 h-10 w-10 text-sun" />
            <h2 className="text-3xl font-black">{t('home.teacherTitle')}</h2>
            <p className="mt-2 text-white/80">{t('home.teacherText')}</p>
            <Link to="/register?role=teacher" className="mt-5 inline-block rounded-2xl bg-sun px-5 py-2.5 font-black text-ink">{t('home.teacherCta')}</Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {([['classes', School], ['assign', ClipboardCheck], ['analytics', BarChart3], ['languages', Languages], ['privacy', ShieldCheck], ['bank', BookMarked]] as const).map(([k, I]) => (
              <li key={k} className="flex items-start gap-3 rounded-2xl bg-white/10 p-4"><I className="mt-0.5 h-5 w-5 shrink-0 text-sun" /><span className="font-bold">{t(`landing.benefits.${k}`)}</span></li>
            ))}
          </ul>
        </div>
      </section>

      {/* 11. NUMBERS */}
      {info && (
        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="mb-6 text-center text-3xl font-black">{t('home.statsTitle')}</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[[info.topics.length, t('home.statTopics'), '#7558DB'], [bioLabs.length + 1, t('home.statLabs'), '#48C9B0'], ...(info.olymp ? [[info.olymp, t('home.statOlymp'), '#FFB84D']] : []), [3, t('home.statLangs'), '#FF8295']].map(([n, label, c]) => (
              <div key={String(label)} className="rounded-3xl bg-white p-5 text-center shadow-soft"><p className="text-4xl font-black" style={{ color: String(c) }}>{n}</p><p className="font-bold text-ink-soft">{label}</p></div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
