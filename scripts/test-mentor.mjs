// Unit tests for the AI mentor helpers (supabase/functions/mentor/prompt.ts) with a fake AI service.
// Run: node --experimental-strip-types scripts/test-mentor.mjs
import { askClaude, askOpenAICompatible, buildMessages, cleanQuestion, systemPrompt, asLang } from '../supabase/functions/mentor/prompt.ts';
import { helperAnswer, intentOf } from '../supabase/functions/mentor/helper.ts';

let pass = 0;
const ok = (c, m) => { if (!c) { console.error('✗ FAIL:', m); process.exitCode = 1; } else { pass++; console.log('✓', m); } };

const ctx = { subject: 'history', subject_name: 'Қазақстан тарихы', grade: 7, topic_title: 'Қазақ хандығының құрылуы', topic_grade: 7, lesson: '## Түсіндірме\n1465 жылы…' };
const sp = systemPrompt(ctx, 'kk');
ok(sp.includes('Always answer in Kazakh') && sp.includes('grade 7') && sp.includes('Қазақ хандығының құрылуы') && sp.includes('1465'), 'system prompt: language, grade, topic and lesson are included');
ok(sp.includes('hint') && sp.includes('112') && sp.includes('personal information'), 'system prompt: hints first, safety and privacy rules');
ok(systemPrompt({ ...ctx, subject: 'english', topic_title: null, lesson: null }, 'ru').includes('Always answer in Russian') && !systemPrompt({ ...ctx, topic_title: null, lesson: null }, 'en').includes('Current topic'), 'system prompt: works without a topic');
const msgs = buildMessages([{ role: 'assistant', content: 'old' }, { role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }], 'new');
ok(msgs[0].role === 'user' && msgs.at(-1).content === 'new' && msgs.length === 3, 'messages: start with the student, end with the new question');
ok(buildMessages(Array.from({ length: 40 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: 'x' })), 'q').length <= 11, 'messages: history is trimmed');
ok(cleanQuestion('  hi   there ') === 'hi there' && cleanQuestion('') === null && cleanQuestion('x'.repeat(1001)) === null && cleanQuestion(5) === null, 'question: trimmed, 1–1000 characters');
ok(asLang('ru') === 'ru' && asLang('xx') === 'kk', 'language: unknown → Kazakh');

let sent;
const fakeFetch = async (url, init) => { sent = { url, init, body: JSON.parse(init.body) }; return new Response(JSON.stringify({ content: [{ type: 'text', text: 'Кеңес: …' }] }), { status: 200 }); };
const a = await askClaude({ apiKey: 'k', model: 'claude-haiku-5-5', system: 's', messages: msgs, fetchImpl: fakeFetch });
ok(a === 'Кеңес: …' && sent.url.endsWith('/v1/messages') && sent.init.headers['x-api-key'] === 'k' && sent.body.model === 'claude-haiku-5-5' && sent.body.max_tokens === 700, 'AI call: key in the header, model and token cap set');
const failing = async () => new Response('{}', { status: 529 });
ok(await askClaude({ apiKey: 'k', model: 'm', system: 's', messages: msgs, fetchImpl: failing }).then(() => false, (e) => e.message === 'AI_HTTP_529'), 'AI call: service errors are reported, not shown as answers');

let sent2;
const groq = async (url, init) => { sent2 = { url, body: JSON.parse(init.body), auth: init.headers.authorization }; return new Response(JSON.stringify({ choices: [{ message: { content: 'Hint…' } }] }), { status: 200 }); };
const g = await askOpenAICompatible({ baseUrl: 'https://api.groq.com/openai/v1/', apiKey: 'gsk', model: 'openai/gpt-oss-120b', system: 'S', messages: msgs, fetchImpl: groq });
ok(g === 'Hint…' && sent2.url === 'https://api.groq.com/openai/v1/chat/completions' && sent2.auth === 'Bearer gsk' && sent2.body.messages[0].role === 'system', 'free AI (OpenAI-compatible, e.g. Groq): correct endpoint, key and system message');
ok(systemPrompt({ ...ctx, lesson: 'x'.repeat(5000) }, 'kk', 1500).length < 3500, 'free AI: the lesson is shortened to save the free quota');

const lesson = '## Түсіндірме\nҚазақ хандығы 1465 жылы құрылды. Негізін Керей мен Жәнібек қалады. Үшінші сөйлем.\n\n## Негізгі ұғымдар\n- **1465** — жыл\n- **Керей**\n\n## Мысал\nКейін хандық күшейді.';
const hc = { topic_title: 'Қазақ хандығы', lesson, practice: { text: 'Хандық қай жылы құрылды?', options: ['1465', '1219'] } };
ok(intentOf('Мысал берші') === 'example' && intentOf('Проверь мой ответ') === 'check' && intentOf('Дай подсказку') === 'hint' && intentOf('Что это?') === 'explain', 'lesson helper: recognises example / check / hint / explain requests');
const h1 = helperAnswer(hc, 'Түсіндірші', 'kk');
ok(h1.includes('ЖИ-сіз') && h1.includes('1465 жылы құрылды') && h1.includes('Керей') && h1.includes('a) 1465'), 'lesson helper: labelled as no-AI, explains from the lesson and offers a practice question');
const h2 = helperAnswer(hc, 'Проверь мой ответ: 1465', 'ru');
ok(h2.includes('без ИИ') && h2.includes('не могу проверить') && !h2.includes('a) 1465'), 'lesson helper: honestly says it cannot check free answers (Russian)');
ok(helperAnswer({ topic_title: null, lesson: null }, 'hi', 'en').includes('Open a topic page'), 'lesson helper: without a topic it points to the topic pages');

console.log(`\n${pass} checks passed${process.exitCode ? ' — SOME FAILED' : ''}`);
