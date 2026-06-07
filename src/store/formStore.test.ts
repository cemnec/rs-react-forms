import { describe, expect, it } from 'vitest';

import { useFormStore } from './formStore';

describe('formStore', () => {
  it('contains countries list', () => {
    const countries = useFormStore.getState().countries;

    expect(countries).toContain('Ukraine');
    expect(countries.length).toBeGreaterThan(0);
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

  it('keeps all submissions and adds newest submission first', () => {
    useFormStore.setState({ submissions: [] });

    const firstSubmission = {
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

    const secondSubmission = {
      ...firstSubmission,
      id: 'submission-2',
      name: 'Jane',
      email: 'jane@example.com',
    };

    useFormStore.getState().addSubmission(firstSubmission);
    useFormStore.getState().addSubmission(secondSubmission);

    expect(useFormStore.getState().submissions).toEqual([
      secondSubmission,
      firstSubmission,
    ]);
  });
});
