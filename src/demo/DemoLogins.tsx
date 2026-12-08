import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GraduationCap, School, Shield } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { DEMO_ACCOUNTS } from './backend';
import { homeFor } from '../components/Layouts';
import { Button, ErrorBox } from '../components/ui';

/** One-click demo accounts on the login page */
export default function DemoLogins() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const icons = { student: GraduationCap, teacher: School, admin: Shield };
  async function go(a: (typeof DEMO_ACCOUNTS)[number]) {
    setBusy(a.role); setErr(null);
    const { error } = await supabase.auth.signInWithPassword({ email: a.email, password: a.password });
    setBusy(null);
    if (error) return setErr(error.message);
    nav(homeFor(a.role), { replace: true });
  }
  return (
    <div className="mb-6 space-y-2 rounded-3xl bg-sun/15 p-4">
      <p className="font-black">{t('demo.quickTitle')}</p>
      <p className="text-sm text-ink-soft">{t('demo.quickText')}</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {DEMO_ACCOUNTS.map((a) => { const I = icons[a.role]; return (
          <Button key={a.role} variant="white" loading={busy === a.role} onClick={() => go(a)}><I className="h-4 w-4" />{t(`roles.${a.role}`)}</Button>
        ); })}
      </div>
      <p className="text-xs text-ink-soft">{t('demo.accounts')}</p>
      {err && <ErrorBox message={err} />}
    </div>
  );
}
