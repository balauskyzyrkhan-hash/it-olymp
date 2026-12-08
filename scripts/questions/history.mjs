// HISTORY QUEST — practice bank: 15 questions per topic (11 multiple choice + 4 true/false).
// Facts follow Kazakhstan school textbooks. Each topic lives in history-g*.mjs as { key: [mc, tf] }:
//   mc: [question [kz, ru, en], options (correct first; a key of E, a plain string or [kz, ru, en]), note?]
//   tf: [true|false, statement [kz, ru, en], note?]
import { E } from './history-ent.mjs';
import { parts as g5 } from './history-g5.mjs';
import { parts as g6 } from './history-g6.mjs';
import { parts as g7 } from './history-g7.mjs';
import { parts as g8 } from './history-g8.mjs';
import { parts as g9 } from './history-g9.mjs';

const tx = (v) => (Array.isArray(v) ? v : [v, v, v]);
const opt = (o) => {
  if (Array.isArray(o)) return o;
  if (E[o]) return E[o];
  if (/^[a-z][a-z0-9_]*$/.test(o)) throw new Error(`history: unknown name key "${o}"`);
  return o;
};
const D = ['easy', 'easy', 'easy', 'easy', 'easy', 'medium', 'medium', 'medium', 'medium', 'hard', 'hard', 'hard'];
const S = { easy: 'knowledge', medium: 'understanding', hard: 'logic' };
const RIGHT = ['Бұл тұжырым дұрыс.', 'Это утверждение верно.', 'This statement is true.'];
const WRONG = ['Бұл тұжырым қате.', 'Это утверждение неверно.', 'This statement is false.'];

export const questions = [];
for (const [t, [mc, tf]] of Object.entries({ ...g5, ...g6, ...g7, ...g8, ...g9 })) {
  mc.forEach(([q, o, note], i) => {
    const d = D[i] ?? 'hard';
    const c = tx(opt(o[0])); const n = note ? tx(note) : ['', '', ''];
    const e = [`Дұрыс жауап: ${c[0]}. ${n[0]}`, `Правильный ответ: ${c[1]}. ${n[1]}`, `Correct answer: ${c[2]}. ${n[2]}`].map((s) => s.trim());
    questions.push({ t, d, s: S[d], type: 'single', q, o: o.map(opt), e });
  });
  tf.forEach(([a, q, note]) => {
    const base = a ? RIGHT : WRONG; const n = note ? tx(note) : ['', '', ''];
    questions.push({ t, d: 'medium', s: 'understanding', type: 'true_false', q, a: a ? 'true' : 'false', e: base.map((b, k) => `${b} ${n[k]}`.trim()) });
  });
}
