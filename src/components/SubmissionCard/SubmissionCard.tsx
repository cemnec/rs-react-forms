import type { Submission } from '../../types/form';
import styles from './SubmissionCard.module.css';

type SubmissionCardProps = {
  submission: Submission;
  isHighlighted?: boolean;
};

const getSourceLabel = (source: Submission['source']): string =>
  source === 'react-hook-form' ? 'React Hook Form' : 'Uncontrolled form';

export function SubmissionCard({
  submission,
  isHighlighted = false,
}: SubmissionCardProps) {
  return (
    <article
      aria-label={`${submission.name} submission`}
      className={`${styles.card} ${isHighlighted ? styles.highlighted : ''}`}
      data-highlighted={isHighlighted}
    >
      <img
        alt={`${submission.name} submission`}
        className={styles.image}
        src={submission.imageBase64}
      />

      <div className={styles.content}>
        <div className={styles.header}>
          <div>
            <h3 className={styles.name}>{submission.name}</h3>
            <p className={styles.source}>{getSourceLabel(submission.source)}</p>
          </div>

          <span className={styles.age}>{submission.age} years</span>
        </div>

        <dl className={styles.details}>
          <div className={styles.detail}>
            <dt>Email</dt>
            <dd>{submission.email}</dd>
          </div>

          <div className={styles.detail}>
            <dt>Gender</dt>
            <dd>{submission.gender}</dd>
          </div>

          <div className={styles.detail}>
            <dt>Country</dt>
            <dd>{submission.country}</dd>
          </div>

          <div className={styles.detail}>
            <dt>Terms</dt>
            <dd>{submission.termsAccepted ? 'Accepted' : 'Not accepted'}</dd>
          </div>
        </dl>

        <time className={styles.date} dateTime={submission.createdAt}>
          {new Date(submission.createdAt).toLocaleString()}
        </time>
      </div>
    </article>
  );
}
