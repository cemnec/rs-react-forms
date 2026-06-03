import { describe, expect, it } from 'vitest';

import { getPasswordStrength } from './getPasswordStrength';

describe('getPasswordStrength', () => {
  it('returns zero score for empty password', () => {
    expect(getPasswordStrength('')).toEqual({
      hasNumber: false,
      hasUppercase: false,
      hasLowercase: false,
      hasSpecialCharacter: false,
      score: 0,
    });
  });

  it('detects password strength checks', () => {
    expect(getPasswordStrength('Password1!')).toEqual({
      hasNumber: true,
      hasUppercase: true,
      hasLowercase: true,
      hasSpecialCharacter: true,
      score: 4,
    });
  });

  it('returns partial score when only some checks are passed', () => {
    expect(getPasswordStrength('password1')).toEqual({
      hasNumber: true,
      hasUppercase: false,
      hasLowercase: true,
      hasSpecialCharacter: false,
      score: 2,
    });
  });
});
