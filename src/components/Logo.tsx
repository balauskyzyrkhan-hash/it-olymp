import { Link } from 'react-router-dom';
import clsx from 'clsx';

export function Logo({ light, to = '/', compact }: { light?: boolean; to?: string; compact?: boolean }) {
  return (
    <Link to={to} className="flex items-center gap-2" aria-label="IT OLYMP">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-sky text-lg font-black text-white shadow-soft">IT</span>
      <span className={clsx('whitespace-nowrap text-xl font-black tracking-tight', light ? 'text-white' : 'text-ink', compact && 'hidden sm:inline')}>
        IT <span className={light ? 'text-sun' : 'text-brand'}>OLYMP</span>
      </span>
    </Link>
  );
}
