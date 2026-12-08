import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import { LANGS } from '../lib/i18n';
import { useAuth } from '../context/AuthContext';

export function LanguageSwitcher({ compact, dark }: { compact?: boolean; dark?: boolean }) {
  const { lang, setLang } = useAuth();
  const { t } = useTranslation();
  return (
    <div className={clsx('flex items-center gap-1 rounded-2xl p-1', dark ? 'bg-white/15' : 'bg-white shadow-soft')} role="group" aria-label={t('common.language')}>
      <Globe className={clsx('mx-1 h-4 w-4', dark ? 'text-white/80' : 'text-ink-soft')} aria-hidden />
      {LANGS.map((l) => (
        <button key={l.code} onClick={() => setLang(l.code)} aria-pressed={lang === l.code} title={l.label}
          className={clsx('rounded-xl px-2.5 py-1 text-xs font-extrabold transition',
            lang === l.code ? (dark ? 'bg-white text-brand-dark' : 'bg-brand text-white') : (dark ? 'text-white hover:bg-white/10' : 'text-ink-soft hover:bg-brand-light'))}>
          {compact ? l.short : l.label}
        </button>
      ))}
    </div>
  );
}
