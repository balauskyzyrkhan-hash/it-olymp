import { useCallback, useEffect, useRef, useState, type ButtonHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import clsx from 'clsx';
import { createPortal } from 'react-dom';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Oly } from './Oly';

// ------------------------------------------------------------------ data hook
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const seq = useRef(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps);
  const reload = useCallback(async () => {
    const id = ++seq.current;
    setLoading(true); setError(null);
    try {
      const d = await run();
      if (id === seq.current) setData(d);
    } catch (e) {
      if (id === seq.current) setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (id === seq.current) setLoading(false);
    }
  }, [run]);
  useEffect(() => { reload(); }, [reload]);
  return { data, error, loading, reload, setData };
}

// ------------------------------------------------------------------ buttons
type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'white';
const variants: Record<BtnVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-dark shadow-soft',
  secondary: 'bg-brand-light text-brand-dark hover:bg-[#e2dbff]',
  ghost: 'bg-transparent text-ink hover:bg-black/5',
  danger: 'bg-coral text-white hover:brightness-95',
  success: 'bg-mint text-white hover:brightness-95',
  white: 'bg-white text-brand-dark hover:bg-brand-light shadow-soft',
};

export function Button({ variant = 'primary', size = 'md', loading, className, children, disabled, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: 'sm' | 'md' | 'lg'; loading?: boolean }) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-2xl font-bold transition active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
        size === 'sm' && 'px-3 py-1.5 text-sm', size === 'md' && 'px-5 py-2.5', size === 'lg' && 'px-7 py-3.5 text-lg',
        variants[variant], className)}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

// ------------------------------------------------------------------ layout bits
export function Card({ className, children, ...rest }: { className?: string; children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  // only add the default background / padding when the caller did not set their own
  const c = className ?? '';
  return <div {...rest} className={clsx('rounded-3xl shadow-soft', !/(^|\s)bg-/.test(c) && 'bg-white', !/(^|\s)p-\d/.test(c) && 'p-5', c)}>{children}</div>;
}

export function PageTitle({ title, subtitle, action, icon }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-center gap-3">
        {icon}
        <div>
          <h1 className="text-2xl font-black text-ink sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-ink-soft">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function Badge({ children, color = 'brand', className }: { children: ReactNode; color?: 'brand' | 'mint' | 'coral' | 'sun' | 'sky' | 'gray'; className?: string }) {
  const c = {
    brand: 'bg-brand-light text-brand-dark', mint: 'bg-mint/15 text-[#1f8a76]', coral: 'bg-coral/15 text-[#c4405a]',
    sun: 'bg-sun/20 text-[#a36a12]', sky: 'bg-sky/15 text-[#2a7cb8]', gray: 'bg-black/5 text-ink-soft',
  }[color];
  return <span className={clsx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold', c, className)}>{children}</span>;
}

export function ProgressBar({ value, color = '#7558DB', className, label }: { value: number; color?: string; className?: string; label?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={clsx('h-2.5 w-full overflow-hidden rounded-full bg-black/5', className)}
      role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${v}%`, background: color }} />
    </div>
  );
}

export function Loading({ label }: { label?: string }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-ink-soft" role="status">
      <Loader2 className="h-8 w-8 animate-spin text-brand" aria-hidden />
      <span>{label ?? t('common.loading')}</span>
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-coral/40 bg-coral/10 p-4 text-[#9b2c42]" role="alert">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div className="flex-1">
        <p className="font-bold">{t('common.error')}</p>
        <p className="text-sm break-words">{message}</p>
      </div>
      {onRetry && <Button size="sm" variant="white" onClick={onRetry}>{t('common.retry')}</Button>}
    </div>
  );
}

export function Empty({ title, text, action, mood = 'thinking' }: { title: string; text?: string; action?: ReactNode; mood?: 'happy' | 'thinking' | 'celebrate' }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-brand/20 bg-white/60 px-6 py-10 text-center">
      <Oly size={96} mood={mood} />
      <p className="text-lg font-black">{title}</p>
      {text && <p className="max-w-md text-ink-soft">{text}</p>}
      {action}
    </div>
  );
}

// ------------------------------------------------------------------ forms
/** Form field. Use `group` when the content is a set of buttons rather than one input. */
export function Field({ label, hint, error, children, group }: { label: string; hint?: string; error?: string | null; children: ReactNode; group?: boolean }) {
  const inner = (
    <>
      <span className="mb-1 block text-sm font-bold text-ink">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-semibold text-[#c4405a]" role="alert">{error}</span>}
    </>
  );
  return group ? <div className="block" role="group" aria-label={label}>{inner}</div> : <label className="block">{inner}</label>;
}

const inputCls = 'w-full rounded-2xl border-2 border-black/10 bg-white px-4 py-2.5 text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10';
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={clsx(inputCls, p.className)} />;
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea rows={3} {...p} className={clsx(inputCls, p.className)} />;
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={clsx(inputCls, 'pr-8', p.className)} />;

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const { t } = useTranslation();
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  if (!open) return null;
  // rendered into <body> so animated / sticky parents can never cover it
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title}
        className={clsx('max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl', wide ? 'sm:max-w-3xl' : 'sm:max-w-lg')}
        onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-black">{title}</h2>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-black/5" aria-label={t('common.close')}><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="mb-5 flex gap-1 overflow-x-auto rounded-2xl bg-white p-1 shadow-soft" role="tablist">
      {tabs.map((tb) => (
        <button key={tb.id} role="tab" aria-selected={value === tb.id} onClick={() => onChange(tb.id)}
          className={clsx('whitespace-nowrap rounded-xl px-4 py-2 text-sm font-bold transition',
            value === tb.id ? 'bg-brand text-white' : 'text-ink-soft hover:bg-brand-light')}>
          {tb.label}
        </button>
      ))}
    </div>
  );
}

export function Stat({ label, value, icon, color = '#7558DB' }: { label: string; value: ReactNode; icon?: ReactNode; color?: string }) {
  return (
    <Card className="flex items-center gap-4">
      {icon && <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white" style={{ background: color }}>{icon}</div>}
      <div>
        <p className="text-2xl font-black leading-tight">{value}</p>
        <p className="text-sm text-ink-soft">{label}</p>
      </div>
    </Card>
  );
}

export function DemoBadge() {
  const { t } = useTranslation();
  return <Badge color="sun" className="whitespace-nowrap">{t('common.demoContent')}</Badge>;
}

// ------------------------------------------------------------------ confirmation dialog
// (window.confirm is blocked in some embedded viewers, so the app uses its own dialog)
type Ask = { text: string; resolve: (ok: boolean) => void };
let pushAsk: ((a: Ask) => void) | null = null;
export const askConfirm = (text: string) => new Promise<boolean>((resolve) => (pushAsk ? pushAsk({ text, resolve }) : resolve(window.confirm(text))));

export function ConfirmHost() {
  const { t } = useTranslation();
  const [ask, setAsk] = useState<Ask | null>(null);
  useEffect(() => { pushAsk = setAsk; return () => { pushAsk = null; }; }, []);
  const done = (ok: boolean) => { ask?.resolve(ok); setAsk(null); };
  return (
    <Modal open={!!ask} onClose={() => done(false)} title={t('common.confirm')}>
      <p className="mb-5">{ask?.text}</p>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={() => done(false)}>{t('common.cancel')}</Button>
        <Button variant="danger" onClick={() => done(true)}>{t('common.yes')}</Button>
      </div>
    </Modal>
  );
}
