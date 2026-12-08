// Pure helpers for the AI mentor (no Deno or Supabase imports, so they can be tested in Node).

export type Lang = 'kk' | 'ru' | 'en';
export interface MentorContext {
  subject: string; subject_name: string; grade: number | null;
  topic_title: string | null; topic_grade: number | null; lesson: string | null;
}
export interface ChatTurn { role: 'user' | 'assistant'; content: string }

const LANG_NAME: Record<Lang, string> = { kk: 'Kazakh', ru: 'Russian', en: 'English' };

const SUBJECT_STYLE: Record<string, string> = {
  math: 'You are the MATH WORLD mentor. Guide with questions and hints step by step; show the method, check the student\'s own steps, and only give a full worked solution after the student has tried or asks again. Use plain text maths (e.g. x^2, 3/4, √).',
  english: 'You are the ENGLISH ISLAND mentor. Explain grammar and vocabulary simply, give short example sentences in English, correct the student\'s English gently and say why. Explanations go in the student\'s language; examples stay in English.',
  kazakh: 'You are the QAZAQ TILI mentor (Kazakh language). Explain Kazakh grammar, spelling, punctuation and vocabulary with short Kazakh examples; correct mistakes gently and give the rule. Examples stay in Kazakh.',
  history: 'You are the HISTORY QUEST mentor (history of Kazakhstan). Explain causes, consequences and connections, not just dates. Only state facts you are confident about; if unsure, say so and suggest checking the textbook. Stay neutral on political questions.',
  biology: 'You are the BIOLAB mentor. Explain living systems with everyday comparisons, connect structure to function, and suggest something the student can observe without special equipment.',
};

export function systemPrompt(ctx: MentorContext, lang: Lang, maxLesson = 3500): string {
  const grade = ctx.topic_grade ?? ctx.grade;
  return [
    SUBJECT_STYLE[ctx.subject] ?? SUBJECT_STYLE.math,
    `You work on IT OLYMP, an olympiad-preparation platform for school students in Kazakhstan (grades 5–9). Subject: ${ctx.subject_name}.${grade ? ` The student is in grade ${grade}; match that level.` : ''}`,
    `Always answer in ${LANG_NAME[lang]}.`,
    'Rules:',
    '- Help the student learn; do not just hand over answers. For a task, first give a hint or a guiding question; give the full answer only if the student has tried or asks again.',
    '- Keep replies short: at most about 150 words, clear steps, no long essays.',
    '- If an answer is wrong, explain why and how to fix it. Offer one similar practice question when useful.',
    '- Stay on school subjects. Politely decline other requests and steer back to studying.',
    '- Never ask for or store personal information (full name, address, phone, passwords).',
    '- If the student seems upset, unsafe or mentions being hurt, be kind, encourage them to talk to a parent, teacher or school psychologist, and in an emergency to call 112.',
    '- If you are not sure about a fact, say so honestly.',
    ctx.topic_title ? `Current topic: «${ctx.topic_title}».` : '',
    ctx.lesson ? `The platform lesson for this topic (use it as the main reference, stay consistent with it):\n"""\n${ctx.lesson.slice(0, maxLesson)}\n"""` : '',
  ].filter(Boolean).join('\n');
}

/** last turns (oldest first), trimmed so the request stays small; must start with a user turn */
export function buildMessages(history: ChatTurn[], question: string, maxTurns = 10): ChatTurn[] {
  const recent = history.slice(-maxTurns).map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  while (recent.length && recent[0].role !== 'user') recent.shift();
  return [...recent, { role: 'user', content: question }];
}

export function cleanQuestion(q: unknown): string | null {
  if (typeof q !== 'string') return null;
  const s = q.replace(/\s+/g, ' ').trim();
  return s.length >= 1 && s.length <= 1000 ? s : null;
}

export const asLang = (l: unknown): Lang => (l === 'ru' || l === 'en' ? l : 'kk');

/** Calls the Claude Messages API. fetchImpl is injectable for tests. */
export async function askClaude(opts: { apiKey: string; model: string; system: string; messages: ChatTurn[]; fetchImpl?: typeof fetch }): Promise<string> {
  const res = await (opts.fetchImpl ?? fetch)('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': opts.apiKey, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: opts.model, max_tokens: 700, system: opts.system, messages: opts.messages }),
  });
  if (!res.ok) throw new Error(`AI_HTTP_${res.status}`);
  const data = await res.json() as { content?: { type: string; text?: string }[] };
  const text = (data.content ?? []).filter((c) => c.type === 'text').map((c) => c.text ?? '').join('').trim();
  if (!text) throw new Error('AI_EMPTY');
  return text;
}

/** Calls any OpenAI-compatible chat API — e.g. Groq's free tier (https://api.groq.com/openai/v1), OpenRouter or a local Ollama. */
export async function askOpenAICompatible(opts: { baseUrl: string; apiKey: string; model: string; system: string; messages: ChatTurn[]; fetchImpl?: typeof fetch }): Promise<string> {
  const res = await (opts.fetchImpl ?? fetch)(opts.baseUrl.replace(/\/+$/, '') + '/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${opts.apiKey}` },
    body: JSON.stringify({ model: opts.model, max_tokens: 700, temperature: 0.4, messages: [{ role: 'system', content: opts.system }, ...opts.messages] }),
  });
  if (!res.ok) throw new Error(`AI_HTTP_${res.status}`);
  const data = await res.json() as { choices?: { message?: { content?: string } }[] };
  const text = (data.choices?.[0]?.message?.content ?? '').trim();
  if (!text) throw new Error('AI_EMPTY');
  return text;
}
