// Shared builder for rule-based language banks (english, kazakh).
// parts: { topic: [rule [kz, ru, en], items] }; item = [question, correct, ...wrong]
const D = (i) => (i < 6 ? 'easy' : i < 11 ? 'medium' : 'hard');
const S = { easy: 'knowledge', medium: 'application', hard: 'logic' };

export function bank(parts) {
  const out = [];
  for (const [t, [rule, items]] of Object.entries(parts)) {
    items.forEach(([q, ...o], i) => {
      const d = D(i); const c = o[0];
      out.push({ t, d, s: S[d], type: 'single', q, o, e: [`Дұрыс жауап: ${c}. ${rule[0]}`, `Правильный ответ: ${c}. ${rule[1]}`, `Correct answer: ${c}. ${rule[2]}`] });
    });
  }
  return out;
}
