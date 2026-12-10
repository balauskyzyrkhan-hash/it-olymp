// Word flashcards: decks and cards are public; progress (vocab_reviews) is each student's own.
import { supabase } from './supabase';

export type VocabDeck = {
  id: string; grade: number | null; title_kz: string; title_ru: string | null; title_en: string;
  category: string | null; emoji: string | null; order_index: number;
};
export type VocabCard = {
  id: string; deck_id: string; word: string; translation_kz: string | null; translation_ru: string | null;
  definition_en: string | null; example_en: string | null; synonym: string | null; emoji: string | null;
  difficulty: number; order_index: number;
};
export type VocabReview = { card_id: string; box: number; next_review_at: string; review_count: number };

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

export const getDecks = async () =>
  must(await supabase.from('vocab_decks').select('*').order('grade').order('order_index')) as VocabDeck[];

export const getDeck = async (id: string) =>
  must(await supabase.from('vocab_decks').select('*').eq('id', id).maybeSingle()) as VocabDeck | null;

/** card ids and deck ids only — enough to count cards per deck */
export const getCardIndex = async () =>
  must(await supabase.from('vocab_cards').select('id, deck_id')) as { id: string; deck_id: string }[];

export const getCards = async (deckId: string) =>
  must(await supabase.from('vocab_cards').select('*').eq('deck_id', deckId).order('order_index')) as VocabCard[];

export const getMyReviews = async (studentId: string) =>
  must(await supabase.from('vocab_reviews').select('card_id, box, next_review_at, review_count').eq('student_id', studentId)) as VocabReview[];

export const reviewCard = async (cardId: string, known: boolean) =>
  must(await supabase.rpc('vocab_review', { p_card: cardId, p_known: known })) as { box: number; next_review_at: string; xp: number };

/** a card is "learned" from box 3 (it was known three times in a row, days apart) */
export const LEARNED_BOX = 3;

// ---------------------------------------------------------------- pronunciation
// 1) Recorded audio shipped with the site (public/audio/vocab/<card id>.mp3 and <card id>-ex.mp3):
//    works on every phone and computer, the same British voice everywhere.
// 2) For cards without a recording (e.g. added later by a teacher), the browser's own speech engine.
//    Many school computers and phones have no English voice installed — then speak() reports false.
let current: HTMLAudioElement | null = null;

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

function englishVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === 'en-GB') ?? voices.find((v) => v.lang === 'en-US') ?? voices.find((v) => v.lang?.toLowerCase().startsWith('en'));
}

/** browser speech; false when this device has no English voice */
export function speak(text: string, rate = 0.9): boolean {
  if (!canSpeak() || !text.trim()) return false;
  const synth = window.speechSynthesis;
  const voice = englishVoice();
  if (!voice) return false;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = voice.lang; u.voice = voice; u.rate = rate;
  if (synth.speaking || synth.pending) synth.cancel();
  // Chrome drops an utterance queued in the same tick as cancel()
  setTimeout(() => { synth.resume(); synth.speak(u); }, 60);
  return true;
}

/** play the recorded word (or example); fall back to browser speech. Resolves to false if nothing could play. */
export function playCard(card: { id: string; word: string; example_en?: string | null }, what: 'word' | 'example' = 'word', rate = 1): Promise<boolean> {
  const text = what === 'word' ? card.word : card.example_en ?? '';
  if (!text) return Promise.resolve(false);
  current?.pause();
  const url = `${import.meta.env.BASE_URL}audio/vocab/${card.id}${what === 'example' ? '-ex' : ''}.mp3`;
  return new Promise((resolve) => {
    const a = new Audio(url);
    current = a;
    a.playbackRate = rate;
    a.preservesPitch = true;
    const fallback = () => resolve(speak(text, 0.9 * rate));
    a.addEventListener('error', fallback, { once: true });
    a.play().then(() => resolve(true)).catch((e: DOMException) => {
      // NotAllowedError = autoplay before the first tap: not a missing file, just wait for a tap
      if (e?.name === 'NotAllowedError') resolve(false); else fallback();
    });
  });
}

// voices load asynchronously in Chrome
if (canSpeak()) { window.speechSynthesis.getVoices(); window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices(); }
