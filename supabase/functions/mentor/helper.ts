// Free "lesson helper": answers WITHOUT any AI, only from the topic's lesson and practice bank.
// Used when no AI key is connected, when the free AI quota is used up, and in the demo.
// Pure TypeScript — shared by the Edge Function and the in-browser demo.

export interface HelperContext {
  topic_title: string | null;
  lesson: string | null;
  practice?: { text: string | null; options: (string | null)[] | null } | null;
}
type L3 = [string, string, string];
const pick = (lang: string, [kk, ru, en]: L3) => (lang === 'ru' ? ru : lang === 'en' ? en : kk);

const HEADS = {
  expl: ['Түсіндірме', 'Объяснение', 'Explanation'],
  concepts: ['Негізгі ұғымдар', 'Ключевые понятия', 'Key concepts'],
  example: ['Мысал', 'Пример', 'Example'],
};
export function lessonSection(md: string, heads: string[]): string {
  const sec = md.split(/\n(?=## )/).find((s) => heads.some((h) => s.startsWith('## ' + h)));
  return sec ? sec.replace(/^## .*\n?/, '').trim() : '';
}
const sentences = (s: string, n: number) => s.replace(/\n+/g, ' ').split(/(?<=[.!?])\s+/).slice(0, n).join(' ').trim();
const bullets = (s: string, n: number) => s.split('\n').filter((l) => /^\s*-\s+/.test(l)).slice(0, n).map((l) => l.trim());

export type Intent = 'example' | 'check' | 'hint' | 'explain';
export function intentOf(q: string): Intent {
  const s = q.toLowerCase();
  if (/мысал|пример|example|ұқсас|похож|similar/.test(s)) return 'example';
  if (/тексер|провер|check|дұрыс па|правильно ли|is it right|correct\?/.test(s)) return 'check';
  if (/кеңес|подсказ|hint|көмектес|помоги|help/.test(s)) return 'hint';
  return 'explain';
}

export function helperAnswer(ctx: HelperContext, question: string, lang: string): string {
  const head = pick(lang, ['Сабақ көмекшісі (ЖИ-сіз, тегін): жауап тақырып сабағынан алынды.', 'Помощник по урокам (без ИИ, бесплатно): ответ взят из урока темы.', 'Lesson helper (no AI, free): this answer comes from the topic lesson.']);
  if (!ctx.lesson || !ctx.topic_title) {
    return `${head}\n\n${pick(lang, ['Тақырып бетін ашып, «Тәлімгерден сұра» батырмасын бас — сонда сол тақырыптың сабағы бойынша көмектесемін.', 'Открой страницу темы и нажми «Спросить наставника» — тогда я помогу по уроку этой темы.', 'Open a topic page and press “Ask the mentor” — then I can help using that topic’s lesson.'])}`;
  }
  const expl = lessonSection(ctx.lesson, HEADS.expl);
  const concepts = bullets(lessonSection(ctx.lesson, HEADS.concepts), 4);
  const example = lessonSection(ctx.lesson, HEADS.example).split('\n').map((l) => l.replace(/^\s*-\s+/, '').trim()).filter(Boolean);
  const intent = intentOf(question);
  const out: string[] = [head, ''];
  const title = ctx.topic_title;

  if (intent === 'example') {
    out.push(pick(lang, [`«${title}» тақырыбына мысал:`, `Пример по теме «${title}»:`, `An example for “${title}”:`]));
    out.push(...(example.length ? example.slice(0, 3).map((e) => '• ' + e) : [sentences(expl, 2)]));
  } else if (intent === 'check') {
    out.push(pick(lang, ['ЖИ-сіз мен еркін жауапты тексере алмаймын. Жауабыңды мына ережемен салыстыр:', 'Без ИИ я не могу проверить свободный ответ. Сверь его с правилом:', 'Without AI I cannot check a free-text answer. Compare it with the rule:']));
    out.push(sentences(expl, 3));
    out.push(pick(lang, ['Өзіңді тексеру үшін «Тақырып бойынша жаттығу» бөліміндегі сұрақтарды шеш — онда жауаптар бірден тексеріледі.', 'Чтобы проверить себя, реши вопросы в «Практике по теме» — там ответы проверяются сразу.', 'To check yourself, do the questions in “Practise this topic” — answers are checked instantly there.']));
  } else if (intent === 'hint') {
    out.push(pick(lang, ['Кеңес: алдымен ережені еске түсір.', 'Подсказка: сначала вспомни правило.', 'Hint: first recall the rule.']));
    out.push(sentences(expl, 2));
    if (concepts.length) out.push(pick(lang, ['Мына ұғымдар көмектеседі:', 'Помогут эти понятия:', 'These ideas will help:']), ...concepts);
    out.push(pick(lang, ['Енді есепті өзің шешіп көр — қай қадамда қиналсаң, соны жаз.', 'Теперь попробуй решить сам — напиши, на каком шаге застрял.', 'Now try it yourself — tell me which step you are stuck on.']));
  } else {
    out.push(pick(lang, [`«${title}» тақырыбындағы басты ой:`, `Главное в теме «${title}»:`, `The key idea of “${title}”:`]));
    out.push(sentences(expl, 3));
    if (concepts.length) out.push('', ...concepts);
    if (example[0]) out.push('', pick(lang, ['Мысал: ', 'Пример: ', 'Example: ']) + example[0]);
  }

  const p = ctx.practice;
  if (p?.text && intent !== 'check') {
    const opts = (p.options ?? []).filter(Boolean).map((o, i) => `${'abcdefgh'[i]}) ${o}`);
    out.push('', pick(lang, ['Өзіңді тексер:', 'Проверь себя:', 'Try this:']) + ' ' + p.text, ...opts,
      pick(lang, ['Жауабыңды «Тақырып бойынша жаттығу» бөлімінде тексер.', 'Ответ проверь в «Практике по теме».', 'Check your answer in “Practise this topic”.']));
  }
  return out.filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n').trim();
}
