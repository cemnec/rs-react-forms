import { describe, expect, it } from 'vitest';

import { useFormStore } from '../store/formStore';
import { createFormSchema, isAcceptedImageFile } from './formSchema';

const validValues = {
  name: 'John',
  age: 30,
  email: 'john@example.com',
  gender: 'male',
  termsAccepted: true,
  imageBase64: 'data:image/png;base64,test',
  password: 'Password1!',
  confirmPassword: 'Password1!',
  country: 'Ukraine',
} as const;

describe('createFormSchema', () => {
  const schema = createFormSchema(useFormStore.getState().countries);

  it('validates correct form values', () => {
    const result = schema.safeParse(validValues);

    expect(result.success).toBe(true);
  });

  it('coerces age from string to number', () => {
    const result = schema.safeParse({
      ...validValues,
      age: '25',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.age).toBe(25);
    }
  });

  it('rejects name that does not start with uppercase letter', () => {
    const result = schema.safeParse({
      ...validValues,
      name: 'john',
    });

    expect(result.success).toBe(false);
  });

  it('rejects negative age', () => {
    const result = schema.safeParse({
      ...validValues,
      age: -1,
    });

    expect(result.success).toBe(false);
  });

  it('rejects invalid email', () => {
    const result = schema.safeParse({
      ...validValues,
      email: 'johnexample.com',
    });

    expect(result.success).toBe(false);
  });

  it('rejects not accepted terms', () => {
    const result = schema.safeParse({
      ...validValues,
      termsAccepted: false,
    });

    expect(result.success).toBe(false);
  });

  it('rejects unsupported image data url', () => {
    const result = schema.safeParse({
      ...validValues,
      imageBase64: 'data:image/gif;base64,test',
    });

    expect(result.success).toBe(false);
  });

  it('rejects mismatched passwords', () => {
    const result = schema.safeParse({
      ...validValues,
      confirmPassword: 'DifferentPassword1!',
    });

    expect(result.success).toBe(false);
  });

  it('rejects country outside stored countries list', () => {
    const result = schema.safeParse({
      ...validValues,
      country: 'Atlantis',
    });

    expect(result.success).toBe(false);
  });
});

describe('isAcceptedImageFile', () => {
  it('returns true for accepted image file', () => {
    const file = new File(['image'], 'avatar.png', {
      type: 'image/png',
    });

    expect(isAcceptedImageFile(file)).toBe(true);
  });

  it('returns false for unsupported file type', () => {
    const file = new File(['image'], 'avatar.gif', {
      type: 'image/gif',
    });

    expect(isAcceptedImageFile(file)).toBe(false);
  });

  it('returns false when file extension is not accepted even with valid mime type', () => {
    const file = new File(['image'], 'avatar.gif', {
      type: 'image/png',
    });

    expect(isAcceptedImageFile(file)).toBe(false);
  });
});
