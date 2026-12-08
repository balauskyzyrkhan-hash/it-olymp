import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { kk } from '../locales/kk';
import { en } from '../locales/en';
import { ru } from '../locales/ru';
import { v2 } from '../locales/v2';
import type { Lang } from './types';

// deep merge: the redesign dictionary (v2) adds keys inside existing groups such as `categories`
const merge = (a: Record<string, unknown>, b: Record<string, unknown>): Record<string, unknown> => {
  const out: Record<string, unknown> = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = v && typeof v === 'object' && typeof out[k] === 'object' ? merge(out[k] as Record<string, unknown>, v as Record<string, unknown>) : v;
  return out;
};

const STORAGE_KEY = 'itolymp.lang';
const saved = (() => { try { return localStorage.getItem(STORAGE_KEY); } catch { return null; } })();
const initial: Lang = saved === 'en' || saved === 'ru' || saved === 'kk' ? saved : 'kk'; // default: Kazakh

i18n.use(initReactI18next).init({
  resources: { kk: { translation: merge(kk, v2.kk) }, en: { translation: merge(en, v2.en) }, ru: { translation: merge(ru, v2.ru) } },
  lng: initial,
  fallbackLng: ['kk', 'ru', 'en'],
  interpolation: { escapeValue: false },
});

i18n.on('languageChanged', (lng) => {
  try { localStorage.setItem(STORAGE_KEY, lng); } catch { /* storage unavailable */ }
  document.documentElement.lang = lng;
});
document.documentElement.lang = initial;

export const LANGS: { code: Lang; label: string; short: string }[] = [
  { code: 'kk', label: 'Қазақша', short: 'ҚАЗ' },
  { code: 'en', label: 'English', short: 'ENG' },
  { code: 'ru', label: 'Русский', short: 'РУС' },
];

export default i18n;
