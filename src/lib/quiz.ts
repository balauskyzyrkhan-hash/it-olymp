import type { Difficulty, Question } from './types';
import { shuffle } from './localize';

const rank: Record<Difficulty, number> = { easy: 0, medium: 1, hard: 2, olympiad: 3 };

/** Practice: shuffle and take n, easier first so the student warms up */
export function pickPractice(pool: Question[], n = 8): Question[] {
  return shuffle(pool).slice(0, n).sort((a, b) => rank[a.difficulty] - rank[b.difficulty]);
}

/** Diagnostic: a spread of topics and difficulty levels (max 2 per topic) */
export function pickDiagnostic(pool: Question[], max = 15): Question[] {
  const byTopic = new Map<string, Question[]>();
  for (const q of shuffle(pool)) {
    const k = q.topic_id ?? 'none';
    byTopic.set(k, [...(byTopic.get(k) ?? []), q]);
  }
  const picked: Question[] = [];
  for (const list of byTopic.values()) {
    const sorted = [...list].sort((a, b) => rank[a.difficulty] - rank[b.difficulty]);
    picked.push(sorted[0]);
    if (sorted.length > 1) picked.push(sorted[sorted.length - 1]);
  }
  return shuffle(picked).slice(0, max).sort((a, b) => rank[a.difficulty] - rank[b.difficulty]);
}

/** Challenge: hardest available questions first */
export function pickChallenge(pool: Question[], n = 8): Question[] {
  return shuffle(pool).sort((a, b) => rank[b.difficulty] - rank[a.difficulty]).slice(0, n);
}

/** The same daily set for everyone in a grade on a given day */
export function pickDaily(pool: Question[], n = 5): Question[] {
  const d = new Date();
  const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  return shuffle([...pool].sort((a, b) => a.id.localeCompare(b.id)), seed).slice(0, n);
}
