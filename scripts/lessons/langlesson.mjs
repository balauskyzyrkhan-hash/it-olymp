// Builds structured lessons for the language subjects (English, Kazakh) from three hand-written sources:
// the topic catalogue (title, description), the rule written for each topic in the question bank and a
// short list of key concepts per topic. Worked examples are taken from the topic's own practice items.
import { lesson } from './lesson.mjs';

const GOALS = {
  kz: (t) => [`«${t}» тақырыбының ережесін түсіну`, 'Ережені мысалдар мен жаттығуларда қолдану', 'Жиі кездесетін қателерді тауып, түзете білу'],
  ru: (t) => [`Понять правило темы «${t}»`, 'Применять правило в примерах и упражнениях', 'Находить и исправлять типичные ошибки'],
  en: (t) => [`Understand the rule for “${t}”`, 'Apply the rule in examples and exercises', 'Spot and correct common mistakes'],
};
const SOLVE = { kz: 'Шешімі', ru: 'Ответ', en: 'Answer' };
const MORE = {
  kz: 'Ережені есте сақтау үшін мысалдарды дауыстап оқып, өзіңіз ұқсас сөйлемдер құрастырыңыз. «Тақырып бойынша жаттығу» бөліміндегі 15-тен астам сұрақ ережені бекітуге көмектеседі.',
  ru: 'Чтобы запомнить правило, прочитайте примеры вслух и составьте похожие предложения сами. Более 15 вопросов в блоке «Практика по теме» помогут закрепить правило.',
  en: 'To remember the rule, read the examples aloud and make up similar sentences of your own. The 15+ questions in “Practise this topic” help you master it.',
};

export function buildLessons(topics, parts, concepts) {
  const out = {};
  for (const t of topics) {
    const p = parts[t.key]; const c = concepts[t.key];
    if (!p || !c) continue;
    const [rule, items] = p;
    const picks = [items[0], items[Math.floor(items.length / 2)], items[items.length - 1]];
    const ex = (lang) => picks.map(([q, a]) => `- ${q} → ${SOLVE[lang]}: **${a}**`).join('\n');
    const one = (k, lang) => [t.desc[k], GOALS[lang](t.title[k]), `${rule[k]}\n\n${MORE[lang]}`, c.split(' | '), ex(lang)];
    out[t.key] = lesson({ kz: one(0, 'kz'), ru: one(1, 'ru'), en: one(2, 'en') });
  }
  return out;
}
