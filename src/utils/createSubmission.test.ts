import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createSubmission } from './createSubmission';

describe('createSubmission', () => {
  beforeEach(() => {
    vi.stubGlobal('crypto', {
      randomUUID: () => 'submission-1',
    });

    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-04T10:00:00.000Z'));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('creates submission without passwords', () => {
    const submission = createSubmission(
      {
        name: 'John',
        age: 30,
        email: 'john@example.com',
        gender: 'male',
        termsAccepted: true,
        imageBase64: 'data:image/png;base64,test',
        password: 'Password1!',
        confirmPassword: 'Password1!',
        country: 'Ukraine',
      },
      'react-hook-form',
    );

    expect(submission).toEqual({
      id: 'submission-1',
      source: 'react-hook-form',
      name: 'John',
      age: 30,
      email: 'john@example.com',
      gender: 'male',
      termsAccepted: true,
      imageBase64: 'data:image/png;base64,test',
      country: 'Ukraine',
      createdAt: '2026-06-04T10:00:00.000Z',
    });

    expect(submission).not.toHaveProperty('password');
    expect(submission).not.toHaveProperty('confirmPassword');
  });
});
