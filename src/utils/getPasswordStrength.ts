const SPECIAL_CHARACTERS = new Set('!@#$%^&*()_+-=[]{};\':"\\|,.<>/?`~');

export type PasswordStrength = {
  hasNumber: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasSpecialCharacter: boolean;
  score: number;
};

export const getPasswordStrength = (password: string): PasswordStrength => {
  let hasNumber = false;
  let hasUppercase = false;
  let hasLowercase = false;
  let hasSpecialCharacter = false;

  for (const character of password) {
    if (character >= '0' && character <= '9') {
      hasNumber = true;
    }

    if (character >= 'A' && character <= 'Z') {
      hasUppercase = true;
    }

    if (character >= 'a' && character <= 'z') {
      hasLowercase = true;
    }

    if (SPECIAL_CHARACTERS.has(character)) {
      hasSpecialCharacter = true;
    }
  }

  const checks = [hasNumber, hasUppercase, hasLowercase, hasSpecialCharacter];

  return {
    hasNumber,
    hasUppercase,
    hasLowercase,
    hasSpecialCharacter,
    score: checks.filter(Boolean).length,
  };
};
