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
// The browser's own speech engine: free, works offline on most phones and computers, nothing is sent anywhere.
export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

function englishVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === 'en-GB') ?? voices.find((v) => v.lang === 'en-US') ?? voices.find((v) => v.lang.startsWith('en'));
}

export function speak(text: string, rate = 0.9) {
  if (!canSpeak() || !text.trim()) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-GB';
  const v = englishVoice(); if (v) u.voice = v;
  u.rate = rate;
  synth.speak(u);
  return true;
}
