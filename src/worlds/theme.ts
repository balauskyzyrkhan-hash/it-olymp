// Visual identity of the five subject worlds.
import type { Tri } from '../labs/engine';

export type WorldSlug = 'math' | 'english' | 'kazakh' | 'history' | 'biology';
export interface WorldTheme {
  slug: WorldSlug;
  brand: string;
  /** colours: main, second, third, soft background */
  c: [string, string, string, string];
  gradient: string;
  tagline: Tri;
  intro: Tri;
}
const L = (kz: string, ru: string, en: string): Tri => ({ kz, ru, en });

export const worlds: Record<WorldSlug, WorldTheme> = {
  math: { slug: 'math', brand: 'MATH WORLD', c: ['#7558DB', '#62B9F4', '#FFB84D', '#F1EDFF'],
    gradient: 'linear-gradient(135deg, #5B3FC4 0%, #7558DB 40%, #62B9F4 100%)',
    tagline: L('Сандар, пішіндер және ашылулар әлемі', 'Мир чисел, фигур и открытий', 'A world of numbers, shapes and discovery'),
    intro: L('Есептеп қана қоймай, зерттейміз: 3D фигураларды айналдыр, графиктерді жылжыт, олимпиадалық логиканы шеш.', 'Не только считаем, но и исследуем: вращайте 3D-фигуры, двигайте графики, решайте олимпиадные задачи на логику.', 'We don’t just calculate — we explore: rotate 3D shapes, move graphs and crack olympiad logic.') },
  english: { slug: 'english', brand: 'ENGLISH WORLD', c: ['#62B9F4', '#7558DB', '#FF8295', '#EAF6FE'],
    gradient: 'linear-gradient(135deg, #3E9BE0 0%, #62B9F4 35%, #9C7CF0 75%, #FF8295 120%)',
    tagline: L('Ағылшынша ойла, оқы, тыңда, сөйле', 'Думай, читай, слушай и говори по-английски', 'Think, read, listen and speak in English'),
    intro: L('Грамматика әлемі, сөз карточкалары, оқу мен тыңдау шытырманы — бәрі бір жерде.', 'Мир грамматики, карточки слов, приключения в чтении и аудировании — всё в одном месте.', 'Grammar World, word cards, reading and listening adventures — all in one place.') },
  kazakh: { slug: 'kazakh', brand: 'QAZAQ TILI', c: ['#1FA79A', '#D4A23A', '#62B9F4', '#FFF8E9'],
    gradient: 'linear-gradient(135deg, #12857B 0%, #1FA79A 45%, #D4A23A 110%)',
    tagline: L('Ана тілдің әуені мен құрылымы', 'Звучание и строй казахского языка', 'The sound and structure of the Kazakh language'),
    intro: L('Дыбыстан мәтінге дейін: сөз құрамын талда, сөйлем құрастыр, тыныс белгілерін дұрыс қой.', 'От звука до текста: разбирайте состав слова, стройте предложения, ставьте знаки препинания.', 'From sounds to texts: take words apart, build sentences and punctuate them correctly.') },
  history: { slug: 'history', brand: 'HISTORY QUEST', c: ['#D49A2A', '#24346B', '#1FA79A', '#FBF3E2'],
    gradient: 'linear-gradient(135deg, #1B2A5C 0%, #2E4A8F 45%, #D49A2A 115%)',
    tagline: L('Ұлы даланың тарихы бойынша саяхат', 'Путешествие по истории Великой степи', 'A journey through the history of the Great Steppe'),
    intro: L('Тас дәуірінен Тәуелсіз Қазақстанға дейін: уақыт сызығы, тарихи карталар мен тұлғалар.', 'От каменного века до независимого Казахстана: лента времени, исторические карты и личности.', 'From the Stone Age to independent Kazakhstan: timelines, historical maps and key figures.') },
  biology: { slug: 'biology', brand: 'BIOLAB 3D', c: ['#2FB58C', '#48C9B0', '#62B9F4', '#E9FBF5'],
    gradient: 'linear-gradient(135deg, #12906B 0%, #2FB58C 40%, #48C9B0 70%, #62B9F4 120%)',
    tagline: L('Тірі табиғаттың виртуал зертханасы', 'Виртуальная лаборатория живой природы', 'A virtual laboratory of living nature'),
    intro: L('Жасушаны, жүректі, миды және экожүйені 3D форматта айналдырып зертте.', 'Изучайте клетку, сердце, мозг и экосистему в 3D — вращайте и рассматривайте каждую часть.', 'Explore the cell, the heart, the brain and an ecosystem in 3D — rotate them and study every part.') },
};

export const isWorld = (s?: string): s is WorldSlug => !!s && s in worlds;

/** colour for each topic category (used on cards and filters) */
export const categoryColor: Record<string, string> = {
  numbers: '#7558DB', algebra: '#5B7CF0', geometry: '#62B9F4', data: '#48C9B0', logic: '#FFB84D', olympiad: '#FF8295',
  grammar: '#62B9F4', vocabulary: '#FF8295', reading: '#7558DB', listening: '#48C9B0', writing: '#FFB84D', speaking: '#F06AA0', use_of_english: '#5B7CF0', phonetics: '#9C7CF0',
  lexis: '#D4A23A', morphology: '#1FA79A', syntax: '#3E9BE0', punctuation: '#E07A5F', text: '#7558DB',
  ancient: '#B5793A', medieval: '#2E4A8F', khanate: '#D49A2A', modern: '#8E4F3A', soviet: '#C0392B', contemporary: '#1FA79A',
  basics: '#48C9B0', cell: '#62B9F4', plants: '#3DBB7A', animals: '#E8A33D', ecology: '#86B83C', human: '#FF6B81', genetics: '#7558DB', micro: '#9C7CF0',
};
