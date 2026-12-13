import { describe, expect, it } from 'vitest';
import { topicsEn } from './topics.en';
import { topicsEs } from './topics.es';
import { errorsEn } from './errors.en';
import { errorsEs } from './errors.es';
import { quizzesEn } from './quizzes.en';
import { quizzesEs } from './quizzes.es';
import { learningPathsEn, learningPathsEs } from './learningPaths';

// These checks catch content mistakes when someone adds or edits a topic,
// error, quiz question or learning path.

const ids = (items: { id: string }[]) => items.map((item) => item.id);

describe('English and Spanish content stay in sync', () => {
  it.each([
    ['topics', topicsEn, topicsEs],
    ['errors', errorsEn, errorsEs],
    ['quizzes', quizzesEn, quizzesEs],
    ['learning paths', learningPathsEn, learningPathsEs],
  ])('%s have the same ids in the same order', (_name, en, es) => {
    expect(ids(es)).toEqual(ids(en));
  });

  it.each([
    ['topics', topicsEn],
    ['errors', errorsEn],
    ['quizzes', quizzesEn],
  ])('%s have no duplicate ids', (_name, items) => {
    expect(new Set(ids(items)).size).toBe(items.length);
  });

  it('learning paths have the same steps and links in both languages', () => {
    learningPathsEn.forEach((pathEn, i) => {
      const pathEs = learningPathsEs[i];
      expect(pathEs.steps.length).toBe(pathEn.steps.length);
      pathEn.steps.forEach((step, j) => {
        expect(pathEs.steps[j].askTopic).toBe(step.askTopic);
        expect(pathEs.steps[j].quizTopic).toBe(step.quizTopic);
      });
    });
  });
});

describe('content is valid', () => {
  it.each([
    ['en', quizzesEn],
    ['es', quizzesEs],
  ])('[%s] every quiz question has a valid correct answer', (_lang, quizzes) => {
    for (const quiz of quizzes) {
      expect(quiz.options.length, quiz.id).toBeGreaterThanOrEqual(2);
      expect(quiz.correctIndex, quiz.id).toBeGreaterThanOrEqual(0);
      expect(quiz.correctIndex, quiz.id).toBeLessThan(quiz.options.length);
    }
  });

  it.each([
    ['en', errorsEn],
    ['es', errorsEs],
  ])('[%s] every error pattern is a valid regular expression', (_lang, errors) => {
    for (const error of errors) {
      expect(() => new RegExp(error.pattern, 'i'), error.id).not.toThrow();
    }
  });

  it('every learning path link points to content that exists', () => {
    const topicIds = new Set(ids(topicsEn));
    const quizTopics = new Set(['all', ...quizzesEn.map((quiz) => quiz.topic)]);
    for (const path of learningPathsEn) {
      for (const step of path.steps) {
        if (step.askTopic) expect(topicIds.has(step.askTopic), step.askTopic).toBe(true);
        if (step.quizTopic) expect(quizTopics.has(step.quizTopic), step.quizTopic).toBe(true);
      }
    }
  });
});
