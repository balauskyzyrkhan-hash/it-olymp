import { lazy, Suspense, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { GraduationCap, MailCheck, School } from 'lucide-react';
import { supabase, appUrl, isDemo } from '../lib/supabase';
const DemoLogins = import.meta.env.VITE_DEMO === '1' ? lazy(() => import('../demo/DemoLogins')) : null;
import { useAuth } from '../context/AuthContext';
import { Oly, OlySays } from '../components/Oly';
import { Button, Card, ErrorBox, Field, Input } from '../components/ui';
import { GRADES } from '../lib/types';
import { homeFor } from '../components/Layouts';
import { joinClass, updateProfile } from '../lib/api';
import { SUBJECT_META } from '../lib/catalog';
import { tr } from '../lib/localize';
import { IconByName } from '../components/SubjectIcon';

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

function AuthFrame({ children, title, mood = 'happy' }: { children: ReactNode; title: string; mood?: 'happy' | 'thinking' | 'celebrate' }) {
  return (
    <div className="mx-auto grid max-w-5xl items-center gap-8 px-4 py-10 md:grid-cols-[1fr_1.1fr]">
      <div className="hidden flex-col items-center gap-4 md:flex"><Oly size={220} mood={mood} /></div>
      <Card className="p-6 sm:p-8">
        <h1 className="mb-6 text-3xl font-black">{title}</h1>
        {children}
      </Card>
    </div>
  );
}

// ------------------------------------------------------------------ login
export function Login() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const loc = useLocation() as { state?: { from?: string } };
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!emailOk(email)) return setError(t('auth.errors.email'));
    if (!password) return setError(t('auth.errors.password'));
    setBusy(true); setError(null);
    const { data, error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (err) return setError(err.message.includes('Invalid login') ? t('auth.errors.invalid') : err.message);
    const { data: p } = await supabase.from('profiles').select('role').eq('id', data.user.id).maybeSingle();
    nav(loc.state?.from ?? homeFor(p?.role), { replace: true });
  }

  return (
    <AuthFrame title={t('auth.loginTitle')}>
      {isDemo && DemoLogins && <Suspense fallback={null}><DemoLogins /></Suspense>}
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label={t('auth.email')}><Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
        <Field label={t('auth.password')}><Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></Field>
        {error && <ErrorBox message={error} />}
        <Button type="submit" className="w-full" size="lg" loading={busy}>{t('nav.login')}</Button>
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <Link to="/forgot" className="font-bold text-brand hover:underline">{t('auth.forgot')}</Link>
          <Link to="/register" className="font-bold text-brand hover:underline">{t('auth.noAccount')}</Link>
        </div>
      </form>
    </AuthFrame>
  );
}

// ------------------------------------------------------------------ registration
export function Register() {
  const { t } = useTranslation();
  const { lang } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState<'student' | 'teacher'>(params.get('role') === 'teacher' ? 'teacher' : 'student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [grade, setGrade] = useState<number | null>(Number(params.get('grade')) || null);
  const [invite, setInvite] = useState('');
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (name.trim().length < 2) er.name = t('auth.errors.name');
    if (!emailOk(email)) er.email = t('auth.errors.email');
    if (password.length < 8) er.password = t('auth.errors.passwordLength');
    if (role === 'student' && !grade) er.grade = t('auth.errors.grade');
    if (role === 'teacher' && invite.trim().length < 4) er.invite = t('auth.errors.invite');
    if (!agree) er.agree = t('auth.errors.agree');
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true); setError(null);
    const { data, error: err } = await supabase.auth.signUp({
      email: email.trim(), password,
      options: {
        emailRedirectTo: appUrl(),
        data: {
          display_name: name.trim(), preferred_language: lang,
          grade: role === 'student' ? grade : null,
          teacher_invite: role === 'teacher' ? invite.trim().toUpperCase() : null,
        },
      },
    });
    setBusy(false);
    if (err) return setError(err.message.includes('already') ? t('auth.errors.exists') : err.message);
    if (data.session) {
      const { data: p } = await supabase.from('profiles').select('role').eq('id', data.user!.id).maybeSingle();
      if (role === 'teacher' && p?.role !== 'teacher') {
        setError(t('auth.errors.inviteRejected'));
        return;
      }
      nav(role === 'teacher' ? '/teacher' : '/onboarding', { replace: true });
    } else setSent(true);
  }

  if (sent) {
    return (
      <AuthFrame title={t('auth.checkEmailTitle')} mood="celebrate">
        <div className="space-y-4">
          <MailCheck className="h-12 w-12 text-mint" />
          <p>{t('auth.checkEmailText', { email })}</p>
          <Link to="/login" className="font-black text-brand">{t('nav.login')} →</Link>
        </div>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame title={t('auth.registerTitle')}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t('auth.iAm')}>
          {([['student', GraduationCap], ['teacher', School]] as const).map(([r, Icon]) => (
            <button type="button" key={r} role="radio" aria-checked={role === r} onClick={() => setRole(r)}
              className={clsx('flex items-center justify-center gap-2 rounded-2xl border-2 py-3 font-black transition',
                role === r ? 'border-brand bg-brand-light text-brand-dark' : 'border-black/10 text-ink-soft')}>
              <Icon className="h-5 w-5" />{t(`roles.${r}`)}
            </button>
          ))}
        </div>
        <Field label={t('auth.displayName')} hint={t('auth.displayNameHint')} error={errors.name}>
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="nickname" />
        </Field>
        <Field label={t('auth.email')} error={errors.email}><Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label={t('auth.password')} hint={t('auth.passwordHint')} error={errors.password}>
          <Input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        {role === 'student' ? (
          <Field label={t('auth.chooseGrade')} error={errors.grade} group>
            <div className="flex flex-wrap gap-2">
              {GRADES.map((g) => (
                <button type="button" key={g} onClick={() => setGrade(g)} aria-pressed={grade === g}
                  className={clsx('h-12 w-12 rounded-2xl text-lg font-black transition', grade === g ? 'bg-brand text-white' : 'bg-brand-light text-brand-dark hover:bg-brand/20')}>{g}</button>
              ))}
            </div>
          </Field>
        ) : (
          <Field label={t('auth.inviteCode')} hint={t('auth.inviteHint')} error={errors.invite}>
            <Input value={invite} onChange={(e) => setInvite(e.target.value.toUpperCase())} placeholder="T-XXXXXXXX" />
          </Field>
        )}
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-4 w-4 accent-brand" />
          <span>{t('auth.agree')} <Link to="/privacy" className="font-bold text-brand underline" target="_blank">{t('nav.privacy')}</Link></span>
        </label>
        {errors.agree && <p className="text-xs font-semibold text-[#c4405a]">{errors.agree}</p>}
        {error && <ErrorBox message={error} />}
        <Button type="submit" className="w-full" size="lg" loading={busy}>{t('nav.register')}</Button>
        <p className="text-center text-sm"><Link to="/login" className="font-bold text-brand hover:underline">{t('auth.haveAccount')}</Link></p>
      </form>
    </AuthFrame>
  );
}

// ------------------------------------------------------------------ password reset
export function Forgot() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!emailOk(email)) return setError(t('auth.errors.email'));
    setBusy(true); setError(null);
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: appUrl('?reset=1') });
    setBusy(false);
    if (err) setError(err.message); else setDone(true);
  }
  return (
    <AuthFrame title={t('auth.forgotTitle')} mood="thinking">
      {done ? <p>{t('auth.resetSent')}</p> : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label={t('auth.email')}><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          {error && <ErrorBox message={error} />}
          <Button type="submit" className="w-full" loading={busy}>{t('auth.sendReset')}</Button>
        </form>
      )}
    </AuthFrame>
  );
}

export function ResetPassword() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const nav = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setError(t('auth.errors.passwordLength'));
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) setError(err.message); else nav(homeFor(profile?.role), { replace: true });
  }
  return (
    <AuthFrame title={t('auth.newPassword')}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label={t('auth.password')} hint={t('auth.passwordHint')}><Input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        {error && <ErrorBox message={error} />}
        <Button type="submit" className="w-full" loading={busy}>{t('common.save')}</Button>
      </form>
    </AuthFrame>
  );
}

// ------------------------------------------------------------------ onboarding (grade + subjects + class)
export function Onboarding() {
  const { t } = useTranslation();
  const { profile, refreshProfile, lang } = useAuth();
  const nav = useNavigate();
  const [grade, setGrade] = useState<number | null>(profile?.grade ?? null);
  const [subjects, setSubjects] = useState<string[]>(profile?.selected_subjects?.length ? profile.selected_subjects : SUBJECT_META.map((s) => s.slug));
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!profile || !grade) return setError(t('auth.errors.grade'));
    setBusy(true); setError(null);
    try {
      await updateProfile(profile.id, { grade, selected_subjects: subjects });
      if (code.trim()) await joinClass(code.trim());
      await refreshProfile();
      nav('/app', { replace: true });
    } catch (e) {
      const m = (e as Error).message;
      setError(m.includes('CLASS_NOT_FOUND') ? t('classes.notFound') : m);
    } finally { setBusy(false); }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <OlySays size={110}><p className="text-xl font-black">{t('onboarding.hello', { name: profile?.display_name ?? '' })}</p><p className="text-ink-soft">{t('onboarding.text')}</p></OlySays>
      <Card className="space-y-6">
        <div>
          <h2 className="mb-3 text-lg font-black">{t('onboarding.grade')}</h2>
          <div className="flex flex-wrap gap-3">
            {GRADES.map((g) => (
              <button key={g} onClick={() => setGrade(g)} aria-pressed={grade === g}
                className={clsx('h-16 w-16 rounded-3xl text-2xl font-black transition', grade === g ? 'bg-brand text-white shadow-soft' : 'bg-brand-light text-brand-dark hover:-translate-y-0.5')}>{g}</button>
            ))}
          </div>
          <p className="mt-2 text-sm text-ink-soft">{t('onboarding.gradeNote')}</p>
        </div>
        <div>
          <h2 className="mb-3 text-lg font-black">{t('onboarding.subjects')}</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {SUBJECT_META.map((s) => {
              const on = subjects.includes(s.slug);
              return (
                <button key={s.slug} aria-pressed={on} onClick={() => setSubjects(on ? subjects.filter((x) => x !== s.slug) : [...subjects, s.slug])}
                  className={clsx('flex items-center gap-3 rounded-2xl border-2 p-3 text-left font-bold transition', on ? 'border-brand bg-brand-light' : 'border-black/10')}>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ background: s.color }}><IconByName name={s.icon} className="h-5 w-5" /></span>
                  {tr(s, 'name', lang)}
                </button>
              );
            })}
          </div>
        </div>
        <Field label={t('onboarding.classCode')} hint={t('onboarding.classCodeHint')}>
          <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={8} placeholder="ABC123" />
        </Field>
        {error && <ErrorBox message={error} />}
        <Button size="lg" onClick={save} loading={busy} disabled={!grade}>{t('onboarding.start')}</Button>
      </Card>
    </div>
  );
}
