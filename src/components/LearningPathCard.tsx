import { Link } from 'react-router-dom';
import { useLanguage } from '../lib/i18n';
import type { LearningPath } from '../types/content';
import './LearningPathCard.css';

interface LearningPathCardProps {
  path: LearningPath;
}

export function LearningPathCard({ path }: LearningPathCardProps) {
  const { language } = useLanguage();

  return (
    <article className="learning-path-card">
      <div className="learning-path-card__header">
        <span className="learning-path-card__icon">{path.icon}</span>
        <h3 className="learning-path-card__title">{path.title}</h3>
      </div>
      <p className="learning-path-card__description">{path.description}</p>
      <ol className="learning-path-card__steps">
        {path.steps.map((step, index) => (
          <li key={index} className="learning-path-card__step">
            <span className="learning-path-card__step-number">{index + 1}</span>
            <span className="learning-path-card__step-text">{step.title}</span>
            {(step.askTopic || step.quizTopic) && (
              <span className="learning-path-card__links">
                {step.askTopic && (
                  <Link
                    to={`/ask?topic=${step.askTopic}`}
                    className="learning-path-card__link learning-path-card__link--learn"
                    aria-label={`${language === 'es' ? 'Aprender' : 'Learn'}: ${step.title}`}
                  >
                    {language === 'es' ? 'Aprender' : 'Learn'}
                  </Link>
                )}
                {step.quizTopic && (
                  <Link
                    to={step.quizTopic === 'all' ? '/practice' : `/practice?topic=${step.quizTopic}`}
                    className="learning-path-card__link learning-path-card__link--practice"
                    aria-label={`${language === 'es' ? 'Practicar' : 'Practice'}: ${step.title}`}
                  >
                    {language === 'es' ? 'Practicar' : 'Practice'}
                  </Link>
                )}
              </span>
            )}
          </li>
        ))}
      </ol>
    </article>
  );
}
