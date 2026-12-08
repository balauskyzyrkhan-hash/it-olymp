// ENGLISH ISLAND — practice bank: 15 questions per topic. Questions are in English (it is the subject);
// every topic carries a short rule in kz / ru / en that is shown as the explanation.
// Topic format in english-g*.mjs: key: [rule [kz, ru, en], items]; item = [question, correct, wrong1, wrong2, wrong3?]
import { parts as g5 } from './english-g5.mjs';
import { parts as g6 } from './english-g6.mjs';
import { parts as g7 } from './english-g7.mjs';
import { parts as g8 } from './english-g8.mjs';
import { parts as g9 } from './english-g9.mjs';
import { bank } from './bank.mjs';

export const questions = bank({ ...g5, ...g6, ...g7, ...g8, ...g9 });
