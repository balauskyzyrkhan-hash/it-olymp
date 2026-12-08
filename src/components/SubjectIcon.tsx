import { BookOpenText, Calculator, Languages, Landmark, Microscope, GraduationCap, Star, Trophy, Brain, BadgeCheck, CalendarCheck, BookA, SpellCheck, Award, type LucideIcon } from 'lucide-react';
import type { Subject } from '../lib/types';

const ICONS: Record<string, LucideIcon> = {
  calculator: Calculator, languages: Languages, 'book-open-text': BookOpenText, landmark: Landmark, microscope: Microscope,
  star: Star, trophy: Trophy, brain: Brain, 'badge-check': BadgeCheck, 'calendar-check': CalendarCheck, 'book-a': BookA,
  'spell-check': SpellCheck, award: Award,
};

export function IconByName({ name, className }: { name: string; className?: string }) {
  const I = ICONS[name] ?? GraduationCap;
  return <I className={className} aria-hidden />;
}

/** Second colour for each subject's gradient */
const ACCENT: Record<string, string> = { math: '#7558DB', english: '#FFB84D', kazakh: '#62B9F4', history: '#FF8295', biology: '#62B9F4' };
export const subjectGradient = (s: Pick<Subject, 'color' | 'slug'>) =>
  `linear-gradient(135deg, ${s.color} 0%, ${ACCENT[s.slug] ?? '#7558DB'} 130%)`;

export function SubjectBadge({ subject, size = 48 }: { subject: Pick<Subject, 'color' | 'slug' | 'icon'>; size?: number }) {
  return (
    <div className="flex shrink-0 items-center justify-center rounded-2xl text-white shadow-soft"
      style={{ width: size, height: size, background: subjectGradient(subject) }}>
      <IconByName name={subject.icon} className="h-1/2 w-1/2" />
    </div>
  );
}
