import { describe, expect, it } from 'vitest';

import { validateEmail } from './validateEmail';

describe('validateEmail', () => {
  it('returns true for valid email', () => {
    expect(validateEmail('test@example.com')).toBe(true);
  });

  it.each([
    '',
    'testexample.com',
    'test@@example.com',
    '@example.com',
    'test@',
    'test@example',
    'test@example.',
    'test@.com',
    'test @example.com',
  ])('returns false for invalid email: %s', (email) => {
    expect(validateEmail(email)).toBe(false);
  });
});
