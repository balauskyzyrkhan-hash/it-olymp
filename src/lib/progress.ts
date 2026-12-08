import type { Progress, Subject, Topic } from './types';
import { pct } from './localize';

export interface SubjectSummary {
  subject: Subject; topics: Topic[]; mastered: number; started: number; review: number; avg: number;
}

/** Average mastery of a subject over the topics of one grade (unstarted topics count as 0) */
export function summarize(subject: Subject, topics: Topic[], progress: Progress[], grade: number): SubjectSummary {
  const ts = topics.filter((t) => t.subject_id === subject.id && t.grade === grade);
  const byTopic = new Map(progress.map((p) => [p.topic_id, p]));
  let sum = 0; let mastered = 0; let started = 0; let review = 0;
  for (const t of ts) {
    const p = byTopic.get(t.id);
    if (!p) continue;
    sum += p.mastery_score; started++;
    if (p.status === 'mastered') mastered++;
    if (p.status === 'needs_review') review++;
  }
  return { subject, topics: ts, mastered, started, review, avg: ts.length ? Math.round(sum / ts.length) : 0 };
}

export const statusColor: Record<string, string> = {
  mastered: '#48C9B0', in_progress: '#62B9F4', needs_review: '#FF8295', not_started: '#C9C7D6',
};

export const masteryPct = (p?: Progress) => (p ? pct(p.correct_answers, p.total_answers) : 0);
