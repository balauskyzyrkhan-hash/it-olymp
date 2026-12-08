import type { Lang, Opt } from './types';

/** i18n language code → database column suffix */
export const colSuffix = (lang: Lang) => (lang === 'kk' ? 'kz' : lang);

const order: Record<Lang, ('kz' | 'ru' | 'en')[]> = {
  kk: ['kz', 'ru', 'en'],
  ru: ['ru', 'kz', 'en'],
  en: ['en', 'ru', 'kz'],
};

/** Pick a translated column, e.g. tr(topic, 'title', 'ru') → topic.title_ru (with fallbacks) */
export function tr(row: object | null | undefined, base: string, lang: Lang): string {
  if (!row) return '';
  const r = row as Record<string, unknown>;
  for (const s of order[lang]) {
    const v = r[`${base}_${s}`];
    if (typeof v === 'string' && v.trim()) return v;
  }
  return '';
}

/** Pick the text of an answer option */
export function optText(o: Opt | undefined, lang: Lang): string {
  if (!o) return '';
  for (const s of order[lang]) {
    const v = o[s];
    if (v && v.trim()) return v;
  }
  return o.id;
}

export function shuffle<T>(arr: T[], seed?: number): T[] {
  const a = [...arr];
  let s = seed ?? Math.floor(Math.random() * 1e9);
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const pct = (a: number, b: number) => (b > 0 ? Math.round((100 * a) / b) : 0);

export function formatDate(iso: string | null | undefined, lang: Lang, withTime = false) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (lang === 'kk') {
    // browsers format Kazakh month names inconsistently, so use numbers: 01.12.2026 14:05
    const p = (n: number) => String(n).padStart(2, '0');
    const date = `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
    return withTime ? `${date} ${p(d.getHours())}:${p(d.getMinutes())}` : date;
  }
  return d.toLocaleString(lang === 'ru' ? 'ru-RU' : 'en-GB', withTime
    ? { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }
    : { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDuration(sec: number | null | undefined) {
  if (!sec) return '0:00';
  const m = Math.floor(sec / 60); const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
