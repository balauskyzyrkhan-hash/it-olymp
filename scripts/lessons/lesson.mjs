// Builds a structured lesson (Markdown subset understood by the topic page) in three languages.
// Each language: [intro, [objectives…], explanation, [key concepts…], example]
const H = {
  kz: ['Кіріспе', 'Сабақ мақсаттары', 'Түсіндірме', 'Негізгі ұғымдар', 'Мысал'],
  ru: ['Введение', 'Цели урока', 'Объяснение', 'Ключевые понятия', 'Пример'],
  en: ['Introduction', 'Learning objectives', 'Explanation', 'Key concepts', 'Example'],
};
const md = (lang, [intro, goals, expl, concepts, example]) => [
  `## ${H[lang][0]}`, intro, '',
  `## ${H[lang][1]}`, ...goals.map((g) => `- ${g}`), '',
  `## ${H[lang][2]}`, expl, '',
  `## ${H[lang][3]}`, ...concepts.map((c) => `- ${c}`), '',
  `## ${H[lang][4]}`, example,
].join('\n');
export const lesson = (x) => ({ kz: md('kz', x.kz), ru: md('ru', x.ru), en: md('en', x.en) });
