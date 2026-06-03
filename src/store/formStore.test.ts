import { describe, expect, it } from 'vitest';

import { COUNTRIES, useFormStore } from './formStore';

describe('formStore', () => {
  it('contains countries list', () => {
    const countries = useFormStore.getState().countries;

    expect(countries).toEqual([...COUNTRIES]);
    expect(countries).toContain('Ukraine');
  });

  it('adds submission to the beginning of submissions list', () => {
    useFormStore.setState({ submissions: [] });

    const submission = {
      id: 'submission-1',
      source: 'uncontrolled' as const,
      name: 'John',
      age: 30,
      email: 'john@example.com',
      gender: 'male' as const,
      termsAccepted: true,
      imageBase64: 'data:image/png;base64,test',
      country: 'Ukraine',
      createdAt: '2026-06-03T00:00:00.000Z',
    };

    useFormStore.getState().addSubmission(submission);

    expect(useFormStore.getState().submissions).toEqual([submission]);
  });
});
