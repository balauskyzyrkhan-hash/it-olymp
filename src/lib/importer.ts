// CSV / Excel import of questions using a fixed, validated template.
import type { Answer, Difficulty, Opt, Question, QuestionType, Skill, Subject, Topic } from './types';
import { DIFFICULTIES, QUESTION_TYPES, SKILLS } from './types';

export const TEMPLATE_HEADERS = [
  'subject', 'grade', 'topic', 'difficulty', 'skill', 'type',
  'question_kz', 'question_ru', 'question_en', 'options', 'correct',
  'explanation_kz', 'explanation_ru', 'explanation_en',
] as const;

export const TEMPLATE_EXAMPLE = [
  ['math', '7', 'Сызықтық теңдеулер', 'easy', 'knowledge', 'single', '2x = 10. x = ?', '2x = 10. x = ?', '2x = 10. x = ?', '5|2|10|20', 'a', 'x = 10 : 2 = 5', 'x = 10 : 2 = 5', 'x = 10 ÷ 2 = 5'],
  ['english', '6', 'Past Simple', 'medium', 'knowledge', 'fill_blank', '', '', 'The past form of "go" is ___.', '', 'went', 'go – went – gone', 'go – went – gone', 'go – went – gone'],
  ['history', '9', '', 'easy', 'knowledge', 'true_false', 'Тәуелсіздік 1991 жылы жарияланды.', 'Независимость провозглашена в 1991 году.', 'Independence was declared in 1991.', '', 'true', '', '', ''],
  ['biology', '7', 'Қоректік тізбектер', 'easy', 'application', 'ordering', 'Ретпен орналастыр', 'Расположите по порядку', 'Put in order', 'шөп/трава/grass|қоян/заяц/hare|түлкі/лиса/fox', '', '', '', ''],
  ['english', '5', '', 'easy', 'knowledge', 'matching', '', '', 'Match the animal and its home', 'bee=hive|bird=nest|dog=kennel', '', '', '', ''],
];

/** Minimal RFC-4180 CSV parser; detects ; or , as delimiter (Excel in RU/KZ uses ;) */
export function parseCsv(text: string): string[][] {
  const clean = text.replace(/^﻿/, '');
  const firstLine = clean.split(/\r?\n/)[0] ?? '';
  const delim = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ';' : ',';
  const rows: string[][] = []; let row: string[] = []; let cell = ''; let q = false;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (q) {
      if (c === '"' && clean[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c;
    } else if (c === '"') q = true;
    else if (c === delim) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && clean[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}

export function toCsv(rows: (string | number)[][]): string {
  const esc = (v: string | number) => { const s = String(v ?? ''); return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return '﻿' + rows.map((r) => r.map(esc).join(',')).join('\r\n');
}

export function downloadFile(name: string, content: string, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface ImportRow { line: number; question?: Partial<Question>; key?: Answer; errors: string[] }

const letters = 'abcdefghij';
const tri = (s: string, id: string): Opt => { const [kz, ru, en] = s.split('/').map((x) => x.trim()); return { id, kz, ru: ru ?? kz, en: en ?? ru ?? kz }; };

export function validateRows(raw: string[][], subjects: Subject[], topics: Topic[]): ImportRow[] {
  const [header, ...rows] = raw;
  const idx = Object.fromEntries((header ?? []).map((h, i) => [h.trim().toLowerCase(), i]));
  const missing = TEMPLATE_HEADERS.filter((h) => !(h in idx));
  if (missing.length) return [{ line: 1, errors: [`missing columns: ${missing.join(', ')}`] }];
  return rows.map((r, n) => {
    const get = (k: string) => (r[idx[k]] ?? '').trim();
    const errors: string[] = [];
    const subject = subjects.find((s) => s.slug === get('subject').toLowerCase());
    if (!subject) errors.push('subject');
    const grade = Number(get('grade'));
    if (!(grade >= 5 && grade <= 9)) errors.push('grade');
    const difficulty = (get('difficulty') || 'medium') as Difficulty;
    if (!DIFFICULTIES.includes(difficulty)) errors.push('difficulty');
    const skill = (get('skill') || 'knowledge') as Skill;
    if (!SKILLS.includes(skill)) errors.push('skill');
    const type = get('type') as QuestionType;
    if (!QUESTION_TYPES.includes(type)) errors.push('type');
    if (!get('question_kz') && !get('question_ru') && !get('question_en')) errors.push('question text');
    let topic_id: string | null = null;
    if (get('topic') && subject) {
      const tt = get('topic').toLowerCase();
      const found = topics.find((x) => x.subject_id === subject.id && x.grade === grade &&
        [x.title_kz, x.title_ru, x.title_en].some((v) => v?.toLowerCase() === tt));
      if (!found) errors.push('topic'); else topic_id = found.id;
    }
    const optsRaw = get('options').split('|').map((x) => x.trim()).filter(Boolean);
    const correct = get('correct');
    let options: Question['options'] = []; let key: Answer = {};
    if (type === 'single' || type === 'multiple') {
      options = optsRaw.map((o, i) => tri(o, letters[i]));
      if (options.length < 2) errors.push('options (≥2)');
      const picked = correct.toLowerCase().split(/[,\s]+/).filter(Boolean);
      if (!picked.length || picked.some((p) => !(options as Opt[]).some((o) => o.id === p))) errors.push('correct (a, b, c…)');
      key = type === 'single' ? { value: picked[0] } : { values: picked };
      if (type === 'single' && picked.length !== 1) errors.push('correct: one letter');
    } else if (type === 'true_false') {
      const v = correct.toLowerCase();
      if (!['true', 'false'].includes(v)) errors.push('correct: true/false');
      key = { value: v };
    } else if (type === 'ordering') {
      options = optsRaw.map((o, i) => tri(o, letters[i]));
      if (options.length < 2) errors.push('options (≥2)');
      key = { order: options.map((o) => (o as Opt).id) };
    } else if (type === 'matching') {
      const pairs = optsRaw.map((p) => p.split('='));
      if (pairs.length < 2 || pairs.some((p) => p.length !== 2)) errors.push('options: left=right|left=right');
      const left = pairs.map((p, i) => tri(p[0] ?? '', `l${i + 1}`));
      const right = pairs.map((p, i) => tri(p[1] ?? '', `r${i + 1}`));
      options = { left, right };
      key = { pairs: Object.fromEntries(left.map((l, i) => [l.id, right[i].id])) };
    } else if (type === 'fill_blank' || type === 'short_answer') {
      const acc = correct.split('|').map((x) => x.trim()).filter(Boolean);
      if (!acc.length) errors.push('correct');
      key = { accepted: acc };
    }
    return {
      line: n + 2, errors, key,
      question: errors.length ? undefined : {
        subject_id: subject!.id, grade, topic_id, difficulty, skill_category: skill, question_type: type,
        question_text_kz: get('question_kz') || null, question_text_ru: get('question_ru') || null, question_text_en: get('question_en') || null,
        explanation_kz: get('explanation_kz') || null, explanation_ru: get('explanation_ru') || null, explanation_en: get('explanation_en') || null,
        options, status: 'draft', review_status: 'pending', source: 'import',
      },
    };
  });
}
