// AI mentor client.
// • If the server function "mentor" is deployed, everything goes through it (AI keys stay on the server).
// • If it is not deployed, the free lesson helper runs right here in the browser — no AI, no key, no cost:
//   it answers from the topic lesson (read through the secure SQL function mentor_context).
import { supabase } from './supabase';
import type { Lang } from './types';
import { helperAnswer, type HelperContext } from '../../supabase/functions/mentor/helper';

export interface MentorUsage { enabled: boolean; daily_limit: number; used_today: number; blocked: boolean }
/** mode: 'ai' = AI connected on the server, 'lesson' = server lesson helper, 'local' = lesson helper in the browser */
export interface MentorStatus extends MentorUsage { configured: boolean; demo: boolean; mode: 'ai' | 'lesson' | 'local' }
export interface MentorMessage { role: 'user' | 'assistant'; content: string; created_at?: string; topic_id?: string | null }
export type MentorError = 'LIMIT' | 'TEST_IN_PROGRESS' | 'DISABLED' | 'AI_UNAVAILABLE' | 'BAD_MESSAGE' | 'SERVER_ERROR' | 'UNREACHABLE' | string;

let local = false;

async function call<T>(body: Record<string, unknown>): Promise<T & { error?: MentorError }> {
  const { data, error } = await supabase.functions.invoke('mentor', { body });
  if (error || !data) return { error: 'UNREACHABLE' } as T & { error: MentorError };
  return data as T & { error?: MentorError };
}

/** null when neither the server function nor the database part (migration 009) is available */
export async function mentorStatus(): Promise<MentorStatus | null> {
  const r = await call<MentorStatus>({ action: 'status' });
  if (!r.error) { local = false; return { ...r, mode: r.mode ?? 'ai' }; }
  const { data, error } = await supabase.rpc('mentor_usage');
  if (error || !data) return null;
  local = true;
  return { ...(data as MentorUsage), configured: true, demo: false, mode: 'local' };
}

export const mentorHistory = async (subject: string) =>
  local ? [] : (await call<{ messages: MentorMessage[] }>({ action: 'history', subject })).messages ?? [];

export async function mentorAsk(subject: string, message: string, lang: Lang, topicId?: string | null): Promise<{ answer?: string; error?: MentorError } & Partial<MentorUsage>> {
  if (!local) return call({ action: 'ask', subject, message, lang, topic_id: topicId ?? null });
  const question = message.replace(/\s+/g, ' ').trim();
  if (!question || question.length > 1000) return { error: 'BAD_MESSAGE' };
  const { data: u } = await supabase.rpc('mentor_usage');
  if (u && (u as MentorUsage).blocked) return { error: 'TEST_IN_PROGRESS' };
  const { data: { user } } = await supabase.auth.getUser();
  const { data: ctx, error } = await supabase.rpc('mentor_context', { p_user: user?.id, p_subject: subject, p_topic: topicId ?? null, p_lang: lang });
  if (error || !ctx) return { error: 'SERVER_ERROR' };
  return { answer: helperAnswer(ctx as HelperContext, question, lang) };
}
