import type { WorldSlug } from './theme';

export type ActivityId = 'word-power' | 'sentence-en' | 'sentence-kz' | 'word-structure' | 'timeline' | 'sequence';
export interface Activity { id: ActivityId | string; subject: WorldSlug | 'all'; emoji: string; color: string; title: string; text: string; href: string }

/** Interactive activities of each world (besides the 3D labs). Titles are i18n keys. */
export function worldActivities(slug: WorldSlug, inApp: boolean): Activity[] {
  const base = inApp ? '/app/activities' : '/activities';
  const list: Activity[] = [
    { id: 'word-power', subject: 'english', emoji: '🃏', color: '#FF8295', title: 'act.wordPower.title', text: 'act.wordPower.text', href: `${base}/word-power` },
    { id: 'sentence-en', subject: 'english', emoji: '🧩', color: '#62B9F4', title: 'act.sentenceEn.title', text: 'act.sentenceEn.text', href: `${base}/sentence-en` },
    { id: 'word-structure', subject: 'kazakh', emoji: '🔤', color: '#1FA79A', title: 'act.wordStructure.title', text: 'act.wordStructure.text', href: `${base}/word-structure` },
    { id: 'sentence-kz', subject: 'kazakh', emoji: '🧩', color: '#D4A23A', title: 'act.sentenceKz.title', text: 'act.sentenceKz.text', href: `${base}/sentence-kz` },
    { id: 'timeline', subject: 'history', emoji: '🗺️', color: '#D49A2A', title: 'act.timeline.title', text: 'act.timeline.text', href: `${base}/timeline` },
    { id: 'sequence', subject: 'history', emoji: '⏳', color: '#2E4A8F', title: 'act.sequence.title', text: 'act.sequence.text', href: `${base}/sequence` },
  ];
  const own = list.filter((a) => a.subject === slug);
  if (inApp) {
    own.push({ id: 'olympiad', subject: slug, emoji: '🏆', color: '#FFB84D', title: 'act.olympiad.title', text: 'act.olympiad.text', href: '/app/practice' });
  }
  return own;
}
