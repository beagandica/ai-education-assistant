import type { Quiz, Language } from '../types/content';
import { quizzesEn } from '../data/quizzes.en';
import { quizzesEs } from '../data/quizzes.es';

function getQuizzes(language: Language): Quiz[] {
  return language === 'es' ? quizzesEs : quizzesEn;
}

/** Fisher-Yates shuffle (returns a new array). */
function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Returns quiz questions filtered by topic, in shuffled order.
 * If topic is 'all', returns all quizzes.
 */
export function getPracticeQuestions(
  topic: string,
  language: Language = 'en',
): Quiz[] {
  const quizzes = getQuizzes(language);

  if (!topic || topic.toLowerCase() === 'all') {
    return shuffle(quizzes);
  }

  const normalized = topic.toLowerCase().trim();
  return shuffle(quizzes.filter(q => q.topic.toLowerCase() === normalized));
}

const TOPIC_LABELS: Record<string, Record<Language, string>> = {
  all: { en: 'All', es: 'Todos' },
  variables: { en: 'Variables', es: 'Variables' },
  loops: { en: 'Loops', es: 'Bucles' },
  conditionals: { en: 'Conditionals', es: 'Condicionales' },
  functions: { en: 'Functions', es: 'Funciones' },
  arrays: { en: 'Arrays', es: 'Arreglos' },
  objects: { en: 'Objects', es: 'Objetos' },
  debugging: { en: 'Debugging', es: 'Depuración' },
};

/** Returns the display name of a quiz topic in the given language. */
export function getTopicLabel(topic: string, language: Language = 'en'): string {
  return TOPIC_LABELS[topic]?.[language] ?? topic;
}

/** Returns the list of unique quiz topics available for the given language. */
export function getAvailableTopics(language: Language = 'en'): string[] {
  const quizzes = getQuizzes(language);
  const topics = new Set(quizzes.map(q => q.topic));
  return [...topics].sort();
}
