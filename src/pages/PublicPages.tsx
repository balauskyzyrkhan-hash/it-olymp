import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { WorldCards } from './Landing';
import { CheckCircle2, Database, KeyRound, Lock, Terminal } from 'lucide-react';
import { Oly, OlySays } from '../components/Oly';
import { Card, Empty } from '../components/ui';
import { useAuth } from '../context/AuthContext';

export function About() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12">
      <OlySays size={110}><h1 className="text-3xl font-black">{t('about.title')}</h1></OlySays>
      <Card className="space-y-4 text-lg leading-relaxed">
        <p>{t('about.p1')}</p>
        <p>{t('about.p2')}</p>
        <p>{t('about.p3')}</p>
      </Card>
      <div className="grid gap-4 sm:grid-cols-3">
        {(['students', 'teachers', 'admins'] as const).map((k) => (
          <Card key={k}><h2 className="font-black">{t(`about.${k}.title`)}</h2><p className="mt-1 text-ink-soft">{t(`about.${k}.text`)}</p></Card>
        ))}
      </div>
      <Card className="bg-sun/15 text-sm"><p>{t('about.disclaimer')}</p></Card>
    </div>
  );
}

export function SubjectsPublic() {
  const { t } = useTranslation();
  const { session } = useAuth();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-black sm:text-4xl">{t('home.subjectsTitle')}</h1>
      <p className="mb-8 text-ink-soft">{t('home.subjectsText')}</p>
      <WorldCards inApp={!!session} />
    </div>
  );
}

export function Privacy() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-12">
      <h1 className="flex items-center gap-2 text-3xl font-black"><Lock className="h-7 w-7 text-brand" />{t('privacy.title')}</h1>
      <Card className="space-y-3 leading-relaxed">
        {(['p1', 'p2', 'p3', 'p4', 'p5'] as const).map((k) => <p key={k}>{t(`privacy.${k}`)}</p>)}
      </Card>
    </div>
  );
}

export function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <Empty title={t('notFound.title')} text={t('notFound.text')} action={<Link to="/" className="font-black text-brand">{t('notFound.home')}</Link>} />
    </div>
  );
}

/** Shown when the .env file with Supabase keys is missing */
export function SetupNeeded() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-12">
      <div className="flex items-center gap-4"><Oly size={100} mood="thinking" /><div><h1 className="text-3xl font-black">{t('setup.title')}</h1><p className="text-ink-soft">{t('setup.text')}</p></div></div>
      <Card className="space-y-4">
        {[
          { icon: Database, k: 's1' }, { icon: Terminal, k: 's2' }, { icon: KeyRound, k: 's3' }, { icon: CheckCircle2, k: 's4' },
        ].map((s, i) => (
          <div key={s.k} className="flex gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-light font-black text-brand-dark">{i + 1}</span>
            <p className="pt-1.5"><s.icon className="mr-1 inline h-4 w-4 text-brand" />{t(`setup.${s.k}`)}</p>
          </div>
        ))}
        <pre className="overflow-x-auto rounded-2xl bg-ink p-4 text-sm text-white">{`VITE_SUPABASE_URL=https://xxxx.supabase.co\nVITE_SUPABASE_ANON_KEY=eyJhbGciOi...`}</pre>
        <p className="text-sm text-ink-soft">{t('setup.readme')}</p>
      </Card>
    </div>
  );
}
