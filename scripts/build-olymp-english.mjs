// Generates supabase/migrations/013_olymp_english.sql: the content of the earlier OLYMP ENGLISH project,
// moved into IT OLYMP — its lessons, practice questions and word flashcards.
// Source: scripts/data/olymp-english.json (exported from the OLYMP ENGLISH database, content only — no people),
// Russian translations: scripts/data/olymp-english-ru.json. Run: node scripts/build-olymp-english.mjs
//
// The old questions and cards keep their ids, so the progress students made in OLYMP ENGLISH can follow them.
// Old topics that match an IT OLYMP English topic of the same grade join it; the rest go into four new topics per grade.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { topics as catalog } from './catalog/english.mjs';

const uuid = (name) => {
  const h = createHash('sha1').update('it-olymp:' + name).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
};
const sq = (v) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const j = (v) => `${sq(JSON.stringify(v))}::jsonb`;
const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const C = read('./data/olymp-english.json');
const RU = read('./data/olymp-english-ru.json');
const SID = uuid('subject:english');
const SOURCE = 'OLYMP ENGLISH';
const nl = (s) => (s ?? '').replace(/\r\n/g, '\n').trim();

// ---------- topics ----------
const byKey = Object.fromEntries(catalog.map((t) => [t.key, t]));
const topicId = (key) => (byKey[key] ? uuid('topic:' + (byKey[key].legacy ?? byKey[key].key)) : uuid('topic:' + key));
const NEW = {
  gram: { cat: 'grammar', diff: 'hard', title: ['Олимпиадалық грамматика', 'Олимпиадная грамматика', 'Olympiad Grammar'] },
  lex: { cat: 'vocabulary', diff: 'hard', title: ['Лексика: синонимдер, идиомалар, тіркестер', 'Лексика: синонимы, идиомы, сочетания', 'Vocabulary in Use'] },
  uoe: { cat: 'use_of_english', diff: 'olympiad', title: ['Use of English: олимпиадалық тапсырмалар', 'Use of English: олимпиадные задания', 'Use of English: Olympiad Tasks'] },
  logic: { cat: 'logic', diff: 'olympiad', title: ['Тіл логикасы', 'Языковая логика', 'Language Logic'] },
};
const SAME = {
  6: { 'parts-of-speech': 'e6-pos', 'present-simple': 'e6-presents', 'present-continuous': 'e6-presents', 'past-simple': 'e6-pasts',
    'future-forms': 'e6-future', prepositions: 'e6-prep', 'modal-verbs': 'e6-modal', comparatives: 'e6-comp' },
  7: { 'present-perfect': 'e7-pp', 'future-forms': 'e7-future', 'modal-verbs': 'e7-modal', 'passive-voice': 'e7-passive',
    conditionals: 'e7-cond', 'relative-clauses': 'e7-relpron', 'phrasal-verbs': 'e7-phr',
    'word-formation': 'e7-wf', 'vocab-word-formation': 'e7-wf', 'prefixes-suffixes': 'e7-wf' },
};
const oldTopics = Object.fromEntries(C.topics.map(([slug, module, nameKz, nameEn, desc, content]) =>
  [slug, { slug, module, nameKz, nameEn, desc: desc ? JSON.parse(desc) : {}, content: content ?? {} }]));
function target(slug, grade) {
  const t = oldTopics[slug];
  if (SAME[grade][slug]) return SAME[grade][slug];
  if (t.module === 'reading') return `e${grade}-read`;
  const group = { grammar: 'gram', vocabulary: 'lex', use_of_english: 'uoe', logic: 'logic' }[t.module];
  if (!group) throw new Error('no target for ' + slug);
  return `e${grade}-oe-${group}`;
}

// ---------- questions ----------
const INSTR_RU = {
  'Choose the correct answer.': 'Выберите правильный ответ.',
  'Write the correct form of the verb in brackets.': 'Напишите правильную форму слова в скобках.',
  'Fill in the gap with ONE word.': 'Вставьте в пропуск ОДНО слово.',
  'Complete the second sentence so that it means the same as the first. Use the word given.': 'Закончите второе предложение так, чтобы оно значило то же, что первое. Используйте данное слово.',
  'Choose the synonym.': 'Выберите синоним.',
  'Choose the antonym.': 'Выберите антоним.',
  'Choose the correct meaning.': 'Выберите правильное значение.',
  'Use the word in capitals to form a word that fits the gap.': 'Образуйте от слова заглавными буквами слово, подходящее к пропуску.',
  'Find the mistake and write the correct word(s).': 'Найдите ошибку и напишите правильное слово (слова).',
  'Put the words or sentences in the correct order.': 'Расставьте слова или предложения в правильном порядке.',
  'Read and choose the most logical answer.': 'Прочитайте и выберите самый логичный ответ.',
  'Find the odd one out.': 'Найдите лишнее.',
  'Which part of the sentence has a mistake?': 'В какой части предложения ошибка?',
  'Complete the analogy.': 'Закончите аналогию.',
  'Unscramble the letters and write the word.': 'Составьте слово из букв и напишите его.',
  'Continue the pattern.': 'Продолжите закономерность.',
  'Read the text and answer the question.': 'Прочитайте текст и ответьте на вопрос.',
  'Read the text. Is the statement True, False or Not Given?': 'Прочитайте текст. Утверждение верно (True), неверно (False) или в тексте об этом не сказано (Not Given)?',
};
const SKILL = { grammar: 'application', vocabulary: 'knowledge', reading: 'understanding', use_of_english: 'olympiad', logic: 'logic' };
const DIFF = { 1: 'easy', 2: 'medium', 3: 'hard' };

const out = ['-- AUTO-GENERATED by scripts/build-olymp-english.mjs — OLYMP ENGLISH content moved into IT OLYMP:',
  '-- lessons and practice questions for English (grades 6–7) and word flashcards. Needs 012_vocabulary.sql.',
  '-- Safe to run more than once.', ''];
const used = {}; // target key → Set of old slugs
const perTarget = {}; let skipped = 0; let n = 0;
const qrows = [];
for (const [id, slug, grade, diff, type, textKz, textEn, passage, explKz, explEn, correct, , options] of C.questions) {
  if (type === 'open') { skipped++; continue; } // free writing needs a teacher to mark it; IT OLYMP checks answers automatically
  const key = target(slug, grade);
  (used[key] ??= new Set()).add(slug);
  perTarget[key] = (perTarget[key] ?? 0) + 1;
  const [instrEn, ...rest] = nl(textEn).split('\n');
  const body = rest.join('\n');
  const ru = INSTR_RU[instrEn] ? `${INSTR_RU[instrEn]}\n${body}` : nl(textEn);
  const pre = passage ? nl(passage) + '\n\n' : '';
  let qtype; let opts = []; let qkey;
  if (type === 'mcq') {
    qtype = 'single';
    opts = options.map((o, k) => {
      const [kz, en] = Array.isArray(o) ? o : [o, o];
      return { id: 'abcdefgh'[k], kz: String(kz), ru: String(en), en: String(en) };
    });
    const idx = Number(correct);
    if (!(idx >= 0 && idx < opts.length)) throw new Error(`bad answer ${correct} in ${id}`);
    qkey = { value: opts[idx].id };
  } else if (type === 'input') {
    qtype = 'fill_blank';
    qkey = { accepted: String(correct).split('|').map((s) => s.trim()).filter(Boolean) };
    if (!qkey.accepted.length) throw new Error('no answer in ' + id);
  } else throw new Error('unknown type ' + type);
  qrows.push(`insert into public.questions (id, subject_id, topic_id, grade, difficulty, skill_category, question_type, question_text_kz, question_text_ru, question_text_en, explanation_kz, explanation_ru, explanation_en, options, source, is_demo, status, review_status, tags)
values (${sq(id)}, ${sq(SID)}, ${sq(topicId(key))}, ${grade}, ${sq(DIFF[diff] ?? 'medium')}, ${sq(SKILL[oldTopics[slug].module] ?? 'knowledge')}, ${sq(qtype)}, ${sq(pre + nl(textKz ?? textEn))}, ${sq(pre + ru)}, ${sq(pre + nl(textEn))}, ${sq(nl(explKz) || null)}, null, ${sq(nl(explEn) || null)}, ${j(opts)}, ${sq(SOURCE)}, true, 'published', 'approved', ${sq(`{olymp-english,${slug}}`)})
on conflict (id) do update set topic_id = excluded.topic_id, question_text_kz = excluded.question_text_kz, question_text_ru = excluded.question_text_ru, question_text_en = excluded.question_text_en,
  explanation_kz = excluded.explanation_kz, explanation_en = excluded.explanation_en, options = excluded.options, question_type = excluded.question_type, tags = excluded.tags;
insert into public.question_keys (question_id, correct_answer) values (${sq(id)}, ${j(qkey)}) on conflict (question_id) do update set correct_answer = excluded.correct_answer;`);
  n++;
}

// top-up questions written for IT OLYMP, so that each new topic has 15+ (same instructions as OLYMP ENGLISH)
const INSTR_KZ = {};
for (const q of C.questions) if (q[5]) INSTR_KZ[nl(q[6]).split('\n')[0]] = nl(q[5]).split('\n')[0];
const { extra } = await import('./data/olymp-english-extra.mjs');
const extraCount = {};
function seeded(str) { let s = parseInt(createHash('md5').update(str).digest('hex').slice(0, 8), 16) || 1; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
for (const x of extra) {
  if (!used[x.t]) throw new Error('extra question for a topic with no OLYMP ENGLISH questions: ' + x.t);
  if (!INSTR_KZ[x.i] || !INSTR_RU[x.i]) throw new Error('unknown instruction: ' + x.i);
  const k = (extraCount[x.t] = (extraCount[x.t] ?? 0) + 1);
  const id = uuid(`q:olymp-english-extra:${x.t}:${k}`);
  const grade = Number(x.t[1]);
  let qtype; let opts = []; let qkey;
  if (x.o) {
    qtype = 'single';
    const raw = x.o.map((o, n) => ({ o, ok: n === 0 }));
    const rnd = seeded(id);
    for (let i = raw.length - 1; i > 0; i--) { const r = Math.floor(rnd() * (i + 1)); [raw[i], raw[r]] = [raw[r], raw[i]]; }
    if (new Set(x.o).size !== x.o.length) throw new Error('repeated option in ' + x.q);
    opts = raw.map((r, n) => ({ id: 'abcdefgh'[n], kz: r.o, ru: r.o, en: r.o }));
    qkey = { value: opts[raw.findIndex((r) => r.ok)].id };
  } else {
    qtype = 'fill_blank';
    qkey = { accepted: x.a.split('|') };
  }
  const [ekz, eru, een] = x.e;
  qrows.push(`insert into public.questions (id, subject_id, topic_id, grade, difficulty, skill_category, question_type, question_text_kz, question_text_ru, question_text_en, explanation_kz, explanation_ru, explanation_en, options, source, is_demo, status, review_status, tags)
values (${sq(id)}, ${sq(SID)}, ${sq(topicId(x.t))}, ${grade}, ${sq(DIFF[x.d])}, ${sq(x.t.endsWith('logic') ? 'logic' : x.t.endsWith('uoe') ? 'olympiad' : x.t.endsWith('lex') ? 'knowledge' : 'application')}, ${sq(qtype)}, ${sq(INSTR_KZ[x.i] + '\n' + x.q)}, ${sq(INSTR_RU[x.i] + '\n' + x.q)}, ${sq(x.i + '\n' + x.q)}, ${sq(ekz)}, ${sq(eru)}, ${sq(een)}, ${j(opts)}, 'IT OLYMP practice bank (original, editable)', true, 'published', 'pending', '{practice-bank,olymp-english-extra}')
on conflict (id) do update set question_text_kz = excluded.question_text_kz, question_text_ru = excluded.question_text_ru, question_text_en = excluded.question_text_en,
  explanation_kz = excluded.explanation_kz, explanation_ru = excluded.explanation_ru, explanation_en = excluded.explanation_en, options = excluded.options, question_type = excluded.question_type;
insert into public.question_keys (question_id, correct_answer) values (${sq(id)}, ${j(qkey)}) on conflict (question_id) do update set correct_answer = excluded.correct_answer;`);
  perTarget[x.t] = (perTarget[x.t] ?? 0) + 1;
}
const short = Object.entries(perTarget).filter(([k, v]) => k.includes('-oe-') && v < 15);
if (short.length) throw new Error('new topics under 15 questions: ' + short.map(([k, v]) => `${k}(${v})`).join(' '));

// new topics (only those that received questions)
out.push('-- topics');
for (const grade of [6, 7]) {
  Object.entries(NEW).forEach(([g, def], i) => {
    const key = `e${grade}-oe-${g}`;
    if (!used[key]) return;
    const names = [...used[key]].map((s) => oldTopics[s]);
    const dkz = names.map((t) => t.nameKz).join(', ');
    const den = names.map((t) => t.nameEn).join(', ');
    out.push(`insert into public.topics (id, subject_id, grade, code, title_kz, title_ru, title_en, description_kz, description_ru, description_en, category, difficulty, order_index, is_published)
values (${sq(topicId(key))}, ${sq(SID)}, ${grade}, ${sq(key)}, ${sq(def.title[0])}, ${sq(def.title[1])}, ${sq(def.title[2])}, ${sq(dkz + '.')}, ${sq(den + '.')}, ${sq(den + '.')}, ${sq(def.cat)}, ${sq(def.diff)}, ${100 + i}, true)
on conflict (id) do update set title_kz = excluded.title_kz, title_ru = excluded.title_ru, title_en = excluded.title_en, description_kz = excluded.description_kz,
  description_ru = excluded.description_ru, description_en = excluded.description_en, category = excluded.category, difficulty = excluded.difficulty, order_index = excluded.order_index, is_published = true;`);
  });
}

// lessons: the OLYMP ENGLISH explanation of every old topic that went into this IT OLYMP topic
out.push('', '-- lessons');
const lessonText = (t, lang) => {
  const L = lang === 'kz' ? { rules: 'Ережелер', ex: 'Мысалдар' } : { rules: 'Rules', ex: 'Examples' };
  const c = t.content;
  const parts = [`## ${lang === 'kz' ? t.nameKz : t.nameEn}`];
  const expl = c.explanation?.[lang] ?? t.desc?.[lang];
  if (expl) parts.push(nl(expl));
  if (c.rules?.length) parts.push(`**${L.rules}:**\n` + c.rules.map((r) => `- ${nl(r[lang] ?? r.en)}`).join('\n'));
  if (c.examples?.length) parts.push(`**${L.ex}:**\n` + c.examples.map((e) => `- ${nl(e)}`).join('\n'));
  return parts.join('\n\n');
};
for (const [key, slugs] of Object.entries(used)) {
  const ts = [...slugs].map((s) => oldTopics[s]);
  const kz = ts.map((t) => lessonText(t, 'kz')).join('\n\n');
  const en = ts.map((t) => lessonText(t, 'en')).join('\n\n');
  out.push(`insert into public.lessons (id, topic_id, title_kz, title_ru, title_en, content_kz, content_ru, content_en, lesson_type, is_demo, order_index)
values (${sq(uuid('lesson:olymp-english:' + key))}, ${sq(topicId(key))}, 'OLYMP ENGLISH: қосымша сабақ', 'OLYMP ENGLISH: дополнительный урок', 'OLYMP ENGLISH: extra lesson', ${sq(kz)}, null, ${sq(en)}, 'text', true, 10)
on conflict (id) do update set content_kz = excluded.content_kz, content_en = excluded.content_en, topic_id = excluded.topic_id;`);
}

out.push('', '-- questions');
out.push(...qrows);

// flashcards
out.push('', '-- flashcards');
const EMOJI = { animals: '🦊', education: '📚', science: '🔭', travel: '🧳', food: '🍎', emotions: '😊', sports: '⚽', phrasal: '🔗', idioms: '💬', synant: '🔁', olympiad: '🏆' };
const ORDER = Object.keys(EMOJI);
let decks = 0; let cards = 0; const missingRu = [];
for (const [id, titleKz, titleEn, grade, category, published] of C.decks) {
  const list = C.cards.filter((c) => c[1] === id);
  if (!list.length) continue; // an empty deck has nothing to learn
  decks++;
  out.push(`insert into public.vocab_decks (id, subject_id, grade, title_kz, title_ru, title_en, category, emoji, order_index, is_published)
values (${sq(id)}, ${sq(SID)}, ${grade}, ${sq(titleKz)}, ${sq(RU.decks[category] ?? titleEn)}, ${sq(titleEn)}, ${sq(category)}, ${sq(EMOJI[category] ?? '📘')}, ${ORDER.indexOf(category) + 1}, ${published ? 'true' : 'false'})
on conflict (id) do update set title_kz = excluded.title_kz, title_ru = excluded.title_ru, title_en = excluded.title_en, grade = excluded.grade, category = excluded.category, emoji = excluded.emoji, order_index = excluded.order_index;`);
  list.forEach(([cid, , word, trKz, def, ex, syn, emoji, diff], k) => {
    const ru = RU.words[word]; if (!ru) missingRu.push(word);
    cards++;
    out.push(`insert into public.vocab_cards (id, deck_id, word, translation_kz, translation_ru, definition_en, example_en, synonym, emoji, difficulty, order_index)
values (${sq(cid)}, ${sq(id)}, ${sq(word)}, ${sq(trKz)}, ${sq(ru)}, ${sq(def)}, ${sq(ex)}, ${sq(syn)}, ${sq(emoji)}, ${Math.min(Math.max(diff ?? 1, 1), 3)}, ${k + 1})
on conflict (id) do update set word = excluded.word, translation_kz = excluded.translation_kz, translation_ru = excluded.translation_ru, definition_en = excluded.definition_en,
  example_en = excluded.example_en, synonym = excluded.synonym, emoji = excluded.emoji, difficulty = excluded.difficulty, order_index = excluded.order_index;`);
  });
}
if (missingRu.length) throw new Error('no Russian translation for: ' + missingRu.join(', '));

writeFileSync(new URL('../supabase/migrations/013_olymp_english.sql', import.meta.url), out.join('\n') + '\n');
console.log(`013_olymp_english.sql: ${n} questions (${skipped} free-writing tasks left out) into ${Object.keys(used).length} topics, ${decks} decks, ${cards} cards`);
console.log(Object.entries(perTarget).map(([k, v]) => `${k}:${v}`).join(' '));
