// QAZAQ TILI — practice bank: 15 questions per topic. Questions are in Kazakh (it is the subject);
// each topic carries a short rule in kz / ru / en shown as the explanation. Format: see bank.mjs.
import { parts as g5 } from './kazakh-g5.mjs';
import { parts as g6 } from './kazakh-g6.mjs';
import { parts as g7 } from './kazakh-g7.mjs';
import { parts as g8 } from './kazakh-g8.mjs';
import { parts as g9 } from './kazakh-g9.mjs';
import { bank } from './bank.mjs';

export const questions = bank({ ...g5, ...g6, ...g7, ...g8, ...g9 });
