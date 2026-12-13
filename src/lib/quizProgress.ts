const STORAGE_KEY = 'ai-edu-quiz-best';

/** Best quiz score (as a percent) for each quiz topic, saved in this browser. */
export type BestScores = Record<string, number>;

export function readBestScores(): BestScores {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return Object.fromEntries(
        Object.entries(parsed).filter(([, value]) => typeof value === 'number'),
      );
    }
  } catch {
    // localStorage may be unavailable (e.g. private browsing) or hold bad data
  }
  return {};
}

/** Saves the score if it beats the topic's best. Returns the updated best scores. */
export function saveBestScore(scores: BestScores, topic: string, percent: number): BestScores {
  if (percent <= (scores[topic] ?? -1)) return scores;
  const updated = { ...scores, [topic]: percent };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // silently ignore storage errors
  }
  return updated;
}
