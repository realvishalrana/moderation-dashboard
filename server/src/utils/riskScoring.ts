export const BANNED_WORDS = [
  'spam', 'fake', 'scam', 'fraud', 'cheat',
  'hack', 'free', 'click', 'buy now', 'discount',
];

export interface HeuristicResult {
  score: number;
  flag: string;
}

export const checkLowRating = (rating: number): HeuristicResult | null => {
  if (rating === 1) return { score: 30, flag: 'low-rating' };
  if (rating === 2) return { score: 15, flag: 'low-rating' };
  return null;
};

export const checkBannedWords = (text: string): HeuristicResult | null => {
  const lower = text.toLowerCase();
  const found = BANNED_WORDS.some((w) => lower.includes(w));
  return found ? { score: 25, flag: 'banned-words' } : null;
};

export const checkExcessiveUppercase = (text: string): HeuristicResult | null => {
  const letters = text.replace(/[^a-zA-Z]/g, '');
  if (letters.length === 0) return null;
  const upperRatio = text.replace(/[^A-Z]/g, '').length / letters.length;
  return upperRatio > 0.5 ? { score: 20, flag: 'excessive-uppercase' } : null;
};

export const checkMultipleExclamations = (text: string): HeuristicResult | null => {
  const count = (text.match(/!/g) || []).length;
  return count >= 3 ? { score: 15, flag: 'multiple-exclamations' } : null;
};

export const checkShortReview = (text: string): HeuristicResult | null => {
  return text.trim().length < 10 ? { score: 20, flag: 'short-review' } : null;
};

export const checkRepeatedCharacters = (text: string): HeuristicResult | null => {
  return /(.)\1{3,}/.test(text) ? { score: 15, flag: 'repeated-characters' } : null;
};

export const clampScore = (score: number): number => Math.min(100, Math.max(0, score));
