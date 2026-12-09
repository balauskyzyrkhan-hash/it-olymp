import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import {
  BarChart3, BookMarked, Bot, ClipboardList, FlaskConical, FolderKanban, LayoutDashboard, LibraryBig, LogOut, Map, Menu, Medal,
  School, Settings, Shield, Target, Trophy, User, X, Layers } from 'lucide-react';
import { Logo } from './Logo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useAuth } from '../context/AuthContext';
import { Loading } from './ui';
import { isConfigured } from '../lib/supabase';
import type { Role } from '../lib/types';

// ------------------------------------------------------------------ public pages
export function PublicLayout() {
  const { t } = useTranslation();
  const { session, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const links = [
    { to: '/subjects', label: t('nav.subjects') },
    { to: '/labs', label: t('nav2.labs') },
    { to: '/about', label: t('nav.about') },
  ];
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2">{t('common.skipToContent')}</a>
      <header className="sticky top-0 z-40 border-b border-black/5 bg-page/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Logo />
          <nav className="hidden items-center gap-6 font-bold text-ink-soft md:flex">
            {links.map((l) => <NavLink key={l.to} to={l.to} className={({ isActive }) => clsx('hover:text-brand', isActive && 'text-brand')}>{l.label}</NavLink>)}
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <LanguageSwitcher compact />
            {session ? (
              <Link to={homeFor(profile?.role)} className="rounded-2xl bg-brand px-4 py-2 font-bold text-white shadow-soft hover:bg-brand-dark">{t('nav.myCabinet')}</Link>
            ) : (
              <>
                <Link to="/login" className="font-bold text-brand hover:underline">{t('nav.login')}</Link>
                <Link to="/register" className="rounded-2xl bg-brand px-4 py-2 font-bold text-white shadow-soft hover:bg-brand-dark">{t('nav.register')}</Link>
              </>
            )}
          </div>
          <button className="rounded-xl p-2 md:hidden" onClick={() => setOpen(!open)} aria-label={t('common.menu')} aria-expanded={open}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <div className="space-y-3 border-t border-black/5 px-4 pb-4 pt-3 md:hidden" onClick={() => setOpen(false)}>
            {links.map((l) => <Link key={l.to} to={l.to} className="block font-bold">{l.label}</Link>)}
            {session
              ? <Link to={homeFor(profile?.role)} className="block font-bold text-brand">{t('nav.myCabinet')}</Link>
              : <><Link to="/login" className="block font-bold text-brand">{t('nav.login')}</Link><Link to="/register" className="block font-bold text-brand">{t('nav.register')}</Link></>}
            <div onClick={(e) => e.stopPropagation()}><LanguageSwitcher compact /></div>
          </div>
        )}
      </header>
      <main id="main" className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  );
}

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="mt-16 bg-ink text-white/80">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <Logo light />
          <p className="mt-3 text-sm">{t('landing.tagline')}</p>
        </div>
        <div className="space-y-2 text-sm">
          <Link to="/about" className="block hover:text-white">{t('nav.about')}</Link>
          <Link to="/subjects" className="block hover:text-white">{t('nav.subjects')}</Link>
          <Link to="/privacy" className="block hover:text-white">{t('nav.privacy')}</Link>
        </div>
        <div className="space-y-3">
          <p className="text-sm font-bold text-white">{t('common.language')}</p>
          <LanguageSwitcher dark />
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs text-white/50">© {new Date().getFullYear()} IT OLYMP · {t('footer.note')}</p>
    </footer>
  );
}

// ------------------------------------------------------------------ signed-in area
export const homeFor = (role?: Role | null) => (role === 'admin' ? '/admin' : role === 'teacher' ? '/teacher' : '/app');

export function RequireAuth({ roles }: { roles?: Role[] }) {
  const { session, profile, loading } = useAuth();
  const loc = useLocation();
  if (!isConfigured) return <Navigate to="/setup" replace />;
  if (loading || (session && !profile)) return <Loading />;
  if (!session) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  if (profile && roles && !roles.includes(profile.role)) return <Navigate to={homeFor(profile.role)} replace />;
  if (profile?.role === 'student' && !profile.grade && loc.pathname !== '/onboarding') return <Navigate to="/onboarding" replace />;
  return <AppShell />;
}

function AppShell() {
  const { t } = useTranslation();
  const { profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  if (loc.pathname === '/onboarding') return <Outlet />;

  const student = [
    { to: '/app', label: t('nav.dashboard'), icon: LayoutDashboard, end: true },
    { to: '/app/subjects', label: t('nav.mySubjects'), icon: LibraryBig },
    { to: '/app/path', label: t('nav.olympPath'), icon: Map },
    { to: '/app/practice', label: t('nav.practiceZone'), icon: Target },
    { to: '/app/labs', label: t('nav2.labs'), icon: FlaskConical },
    { to: '/app/flashcards', label: t('cards.nav'), icon: Layers },
    { to: '/app/mentors', label: t('nav2.mentors'), icon: Bot },
    { to: '/app/simulator', label: t('nav2.simulator'), icon: Trophy },
    { to: '/app/assignments', label: t('nav.assignments'), icon: ClipboardList },
    { to: '/app/progress', label: t('nav.myProgress'), icon: BarChart3 },
    { to: '/app/achievements', label: t('nav.achievements'), icon: Medal },
    { to: '/app/profile', label: t('nav.profile'), icon: User },
  ];
  const teacher = [
    { to: '/teacher', label: t('nav.dashboard'), icon: LayoutDashboard, end: true },
    { to: '/teacher/classes', label: t('nav.classes'), icon: School },
    { to: '/teacher/assignments', label: t('nav.assignments'), icon: ClipboardList },
    { to: '/teacher/questions', label: t('nav.questionBank'), icon: BookMarked },
    { to: '/teacher/content', label: t('nav.content'), icon: FolderKanban },
    { to: '/teacher/profile', label: t('nav.profile'), icon: User },
  ];
  const admin = [
    { to: '/admin', label: t('nav.admin'), icon: Shield, end: true },
    ...teacher.filter((x) => x.to !== '/teacher/profile'),
    { to: '/admin/settings', label: t('nav.settings'), icon: Settings },
    { to: '/teacher/profile', label: t('nav.profile'), icon: User },
  ];
  const items = profile?.role === 'admin' ? admin : profile?.role === 'teacher' ? teacher : student;

  const nav = (
    <nav className="space-y-1" aria-label={t('common.menu')}>
      {items.map((i) => (
        <NavLink key={i.to} to={i.to} end={i.end} onClick={() => setOpen(false)}
          className={({ isActive }) => clsx('flex items-center gap-3 rounded-2xl px-4 py-2.5 font-bold transition',
            isActive ? 'bg-brand text-white shadow-soft' : 'text-ink-soft hover:bg-brand-light hover:text-brand-dark')}>
          <i.icon className="h-5 w-5" aria-hidden />{i.label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen lg:flex">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2">{t('common.skipToContent')}</a>
      <aside className="hidden w-64 shrink-0 flex-col gap-6 border-r border-black/5 bg-white p-5 lg:flex lg:sticky lg:top-0 lg:h-screen">
        <Logo to={homeFor(profile?.role)} />
        <div className="flex-1 overflow-y-auto">{nav}</div>
        <button onClick={signOut} className="flex items-center gap-3 rounded-2xl px-4 py-2.5 font-bold text-ink-soft hover:bg-coral/10 hover:text-[#c4405a]">
          <LogOut className="h-5 w-5" aria-hidden />{t('nav.logout')}
        </button>
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 bg-ink/40 lg:hidden" onClick={() => setOpen(false)}>
          <aside className="flex h-full w-72 flex-col gap-6 bg-white p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between"><Logo to={homeFor(profile?.role)} /><button onClick={() => setOpen(false)} aria-label={t('common.close')}><X /></button></div>
            <div className="flex-1 overflow-y-auto">{nav}</div>
            <button onClick={signOut} className="flex items-center gap-3 rounded-2xl px-4 py-2.5 font-bold text-ink-soft"><LogOut className="h-5 w-5" />{t('nav.logout')}</button>
          </aside>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-black/5 bg-page/90 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2">
            <button className="rounded-xl p-2 lg:hidden" onClick={() => setOpen(true)} aria-label={t('common.menu')}><Menu /></button>
            <div className="lg:hidden"><Logo compact to={homeFor(profile?.role)} /></div>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher compact />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-black leading-tight">{profile?.display_name || t('common.user')}</p>
              <p className="text-xs text-ink-soft">{t(`roles.${profile?.role ?? 'student'}`)}{profile?.grade ? ` · ${t('common.gradeN', { n: profile.grade })}` : ''}</p>
            </div>
          </div>
        </header>
        <main id="main" className="mx-auto max-w-6xl px-4 py-6 sm:px-6 fade-in" key={loc.pathname}><Outlet /></main>
      </div>
    </div>
  );
}
