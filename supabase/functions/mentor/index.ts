// Supabase Edge Function "mentor": the only place that talks to an AI service.
// AI keys live in the function's secrets and never reach the browser.
//
// Modes (chosen automatically from the secrets):
//   • FREE AI via any OpenAI-compatible API, e.g. Groq's free tier:
//       supabase secrets set AI_BASE_URL=https://api.groq.com/openai/v1 AI_API_KEY=gsk_... AI_MODEL=openai/gpt-oss-120b
//   • Claude (paid):  supabase secrets set ANTHROPIC_API_KEY=sk-ant-...   (optional MENTOR_MODEL=claude-haiku-5-5)
//   • no key: the free lesson helper (answers from the topic lesson, no AI).
// When the school's daily AI quota is used up or the AI service fails, the lesson helper answers instead.
// Deploy: supabase functions deploy mentor
import { createClient } from 'jsr:@supabase/supabase-js@2';
import { asLang, askClaude, askOpenAICompatible, buildMessages, cleanQuestion, systemPrompt, type ChatTurn, type MentorContext } from './prompt.ts';
import { helperAnswer } from './helper.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
// always 200 with { error } so the app can show a friendly message
const reply = (body: unknown) => new Response(JSON.stringify(body), { headers: { ...cors, 'content-type': 'application/json' } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const env = (k: string) => Deno.env.get(k) ?? '';

function provider() {
  if (env('AI_BASE_URL') && env('AI_API_KEY')) return { kind: 'openai' as const, model: env('AI_MODEL') || 'openai/gpt-oss-120b', lessonChars: Number(env('AI_LESSON_CHARS')) || 1500 };
  if (env('ANTHROPIC_API_KEY')) return { kind: 'anthropic' as const, model: env('MENTOR_MODEL') || 'claude-haiku-5-5', lessonChars: Number(env('AI_LESSON_CHARS')) || 3500 };
  return null;
}
const NOTE = {
  quota: ['Бүгінгі тегін ЖИ шегі таусылды, сондықтан сабақ бойынша жауап беремін.', 'Бесплатный лимит ИИ на сегодня исчерпан, поэтому отвечаю по уроку.', 'Today’s free AI quota is used up, so I am answering from the lesson.'],
  down: ['ЖИ-қызмет қазір жауап бермеді, сондықтан сабақ бойынша жауап беремін.', 'ИИ-сервис сейчас не ответил, поэтому отвечаю по уроку.', 'The AI service did not answer right now, so I am answering from the lesson.'],
};
const note = (k: keyof typeof NOTE, lang: string) => NOTE[k][lang === 'ru' ? 1 : lang === 'en' ? 2 : 0];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const url = env('SUPABASE_URL');
    const userClient = createClient(url, env('SUPABASE_ANON_KEY'), { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return reply({ error: 'NOT_AUTHENTICATED' });
    const admin = createClient(url, env('SUPABASE_SERVICE_ROLE_KEY'));
    const ai = provider();

    const body = await req.json().catch(() => ({})) as Record<string, unknown>;
    const usage = async () => (await admin.rpc('mentor_usage', { p_user: user.id })).data as Record<string, unknown>;

    if (body.action === 'status') return reply({ configured: true, mode: ai ? 'ai' : 'lesson', demo: false, ...(await usage()) });

    if (body.action === 'history') {
      const { data } = await admin.from('mentor_messages').select('role, content, created_at, topic_id')
        .eq('user_id', user.id).eq('subject_slug', String(body.subject ?? '')).order('created_at', { ascending: false }).limit(30);
      return reply({ messages: (data ?? []).reverse() });
    }

    if (body.action !== 'ask') return reply({ error: 'BAD_REQUEST' });
    const question = cleanQuestion(body.message);
    if (!question) return reply({ error: 'BAD_MESSAGE' });
    const subject = String(body.subject ?? '');
    const topic = typeof body.topic_id === 'string' && UUID.test(body.topic_id) ? body.topic_id : null;
    const lang = asLang(body.lang);

    const u = await usage();
    if (!u.enabled) return reply({ error: 'DISABLED', ...u });
    if (u.blocked) return reply({ error: 'TEST_IN_PROGRESS', ...u });
    if (Number(u.used_today) >= Number(u.daily_limit)) return reply({ error: 'LIMIT', ...u });

    const { data: ctx, error: ctxErr } = await admin.rpc('mentor_context', { p_user: user.id, p_subject: subject, p_topic: topic, p_lang: lang });
    if (ctxErr || !ctx) return reply({ error: 'BAD_SUBJECT' });

    let answer = ''; let usedAi = false;
    if (ai && Number(u.school_ai_used_today) < Number(u.school_ai_daily_limit)) {
      const { data: hist } = await admin.from('mentor_messages').select('role, content')
        .eq('user_id', user.id).eq('subject_slug', subject).order('created_at', { ascending: false }).limit(10);
      const system = systemPrompt(ctx as MentorContext, lang, ai.lessonChars);
      const messages = buildMessages(((hist ?? []) as ChatTurn[]).reverse(), question);
      try {
        answer = ai.kind === 'openai'
          ? await askOpenAICompatible({ baseUrl: env('AI_BASE_URL'), apiKey: env('AI_API_KEY'), model: ai.model, system, messages })
          : await askClaude({ apiKey: env('ANTHROPIC_API_KEY'), model: ai.model, system, messages });
        usedAi = true;
      } catch (e) {
        console.error('mentor AI error', (e as Error).message);
        answer = note('down', lang) + '\n\n' + helperAnswer(ctx, question, lang);
      }
    } else {
      answer = (ai ? note('quota', lang) + '\n\n' : '') + helperAnswer(ctx, question, lang);
    }
    const { data: after, error: saveErr } = await admin.rpc('mentor_save', { p_user: user.id, p_subject: subject, p_topic: topic, p_question: question, p_answer: answer, p_ai: usedAi });
    if (saveErr) return reply({ error: saveErr.message.includes('MENTOR_LIMIT') ? 'LIMIT' : 'SAVE_FAILED' });
    return reply({ answer, mode: usedAi ? 'ai' : 'lesson', ...(after as Record<string, unknown>) });
  } catch (e) {
    console.error('mentor error', (e as Error).message);
    return reply({ error: 'SERVER_ERROR' });
  }
});
