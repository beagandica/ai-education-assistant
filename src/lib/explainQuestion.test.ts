import { describe, expect, it } from 'vitest';
import { explainQuestion, getAllTopics } from './explainQuestion';

describe('explainQuestion', () => {
  for (const language of ['en', 'es'] as const) {
    it(`[${language}] finds every topic by its own name and id`, () => {
      for (const topic of getAllTopics(language)) {
        expect(explainQuestion(topic.topic, language)?.id).toBe(topic.id);
        expect(explainQuestion(topic.id, language)?.id).toBe(topic.id);
      }
    });
  }

  it('finds a topic inside a full question', () => {
    expect(explainQuestion('what is a while loop?')?.id).toBe('while-loop');
    expect(explainQuestion('¿qué es una función?', 'es')?.id).toBe('functions');
  });

  it('returns null when nothing matches', () => {
    expect(explainQuestion('pizza recipe')).toBeNull();
    expect(explainQuestion('')).toBeNull();
  });
});
