// The rule engine: how a legal relay step is decided and explained.
import { isKnown } from './word-list.js';

export const TARGET_LENGTH = 4;
export const START_SECONDS = 90;
export const START_HEARTS = 3;

function counts(word) {
  const c = {};
  for (const ch of word) c[ch] = (c[ch] || 0) + 1;
  return c;
}

export function checkStep(previous, word, chain) {
  if (!/^[a-z]{3,9}$/.test(word)) {
    return { ok: false, reason: 'Use 3 to 9 letters, a to z only.' };
  }
  if (!isKnown(word)) {
    return { ok: false, reason: 'That word is not in the relay list. Try a common one.' };
  }
  if (chain.includes(word)) {
    return { ok: false, reason: 'That word is already in your chain.' };
  }
  const prev = counts(previous);
  const next = counts(word);
  let borrowed = 0;
  for (const ch of Object.keys(next)) borrowed += Math.min(prev[ch] || 0, next[ch]);
  if (borrowed !== 1) {
    return { ok: false, reason: borrowed === 0 ? 'No letter came from the previous word. Borrow exactly one.' : `You borrowed ${borrowed} letters. Borrow exactly one.` };
  }
  const seen = new Set(chain.join(''));
  const fresh = new Set(Object.keys(next).filter((ch) => !seen.has(ch)));
  if (fresh.size < 2) {
    return { ok: false, reason: 'Bring in at least two letters the chain has never used.' };
  }
  return {
    ok: true,
    reason: `Borrowed ${Object.keys(next).find((ch) => (prev[ch] || 0) > 0)}. Brought in ${[...fresh].join(' and ')}.`,
    borrowed: Object.keys(next).find((ch) => (prev[ch] || 0) > 0),
    fresh: [...fresh],
  };
}
