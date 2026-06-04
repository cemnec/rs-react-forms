import { getPasswordStrength } from '../../utils/getPasswordStrength';
import styles from './PasswordStrength.module.css';

type PasswordStrengthProps = {
  password: string;
};

const PASSWORD_REQUIREMENTS = [
  {
    key: 'hasNumber',
    label: 'At least one number',
  },
  {
    key: 'hasUppercase',
    label: 'At least one uppercase letter',
  },
  {
    key: 'hasLowercase',
    label: 'At least one lowercase letter',
  },
  {
    key: 'hasSpecialCharacter',
    label: 'At least one special character',
  },
] as const;

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const strength = getPasswordStrength(password);

  return (
    <div className={styles.wrapper} aria-label="Password strength">
      <div className={styles.meter} aria-hidden="true">
        {PASSWORD_REQUIREMENTS.map((requirement, index) => (
          <span
            className={
              index < strength.score ? styles.meterItemActive : styles.meterItem
            }
            key={requirement.key}
          />
        ))}
      </div>

      <ul className={styles.list}>
        {PASSWORD_REQUIREMENTS.map((requirement) => {
          const isPassed = strength[requirement.key];

          return (
            <li
              className={isPassed ? styles.itemPassed : styles.item}
              key={requirement.key}
            >
              <span aria-hidden="true">{isPassed ? '✓' : '•'}</span>
              {requirement.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
