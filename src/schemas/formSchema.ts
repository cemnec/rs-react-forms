import { z } from 'zod';

import { validateEmail } from '../utils/validateEmail';

export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;

export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg'] as const;

const GENDERS = ['male', 'female', 'other'] as const;

const hasUppercaseFirstLetter = (value: string): boolean => {
  const firstCharacter = value.trim().charAt(0);

  return (
    firstCharacter.length > 0 &&
    firstCharacter === firstCharacter.toUpperCase() &&
    firstCharacter !== firstCharacter.toLowerCase()
  );
};

const isAcceptedImageBase64 = (value: string): boolean =>
  value.startsWith('data:image/png;base64,') ||
  value.startsWith('data:image/jpeg;base64,');

const ACCEPTED_IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg'] as const;

const hasAcceptedImageExtension = (fileName: string): boolean => {
  const lowerCaseFileName = fileName.toLowerCase();

  return ACCEPTED_IMAGE_EXTENSIONS.some((extension) =>
    lowerCaseFileName.endsWith(extension),
  );
};

export const isAcceptedImageFile = (file: File): boolean =>
  ACCEPTED_IMAGE_TYPES.includes(
    file.type as (typeof ACCEPTED_IMAGE_TYPES)[number],
  ) &&
  hasAcceptedImageExtension(file.name) &&
  file.size <= MAX_IMAGE_SIZE_BYTES;

export const createFormSchema = (countries: readonly string[]) =>
  z
    .object({
      name: z
        .string()
        .trim()
        .min(1, 'Name is required.')
        .refine(hasUppercaseFirstLetter, {
          message: 'Name must start with an uppercase letter.',
        }),

      age: z.preprocess(
        (value) => (value === '' ? undefined : value),
        z.coerce
          .number('Age must be a number.')
          .int('Age must be an integer.')
          .min(0, 'Age must be a non-negative number.'),
      ),

      email: z
        .string()
        .trim()
        .min(1, 'Email is required.')
        .refine(validateEmail, {
          message: 'Email is invalid.',
        }),

      gender: z.enum(GENDERS, {
        error: 'Gender is required.',
      }),

      termsAccepted: z.boolean().refine((value) => value, {
        message: 'You must accept the terms and conditions.',
      }),

      imageBase64: z
        .string()
        .min(1, 'Image is required.')
        .refine(isAcceptedImageBase64, {
          message: 'Image must be PNG or JPEG.',
        }),

      password: z.string().min(1, 'Password is required.'),

      confirmPassword: z.string().min(1, 'Confirm password is required.'),

      country: z
        .string()
        .trim()
        .min(1, 'Country is required.')
        .refine((country) => countries.includes(country), {
          message: 'Country must be selected from the list.',
        }),
    })
    .refine((values) => values.password === values.confirmPassword, {
      path: ['confirmPassword'],
      message: 'Passwords must match.',
    });

export type FormSchemaInput = z.input<ReturnType<typeof createFormSchema>>;
export type FormSchemaValues = z.output<ReturnType<typeof createFormSchema>>;
