import { zodResolver } from '@hookform/resolvers/zod';
import { type ChangeEventHandler, useMemo, useState } from 'react';
import {
  type DefaultValues,
  type SubmitHandler,
  useForm,
  useWatch,
} from 'react-hook-form';

import { FieldError } from '../../components/FieldError/FieldError';
import { PasswordStrength } from '../../components/PasswordStrength/PasswordStrength';
import {
  createFormSchema,
  type FormSchemaInput,
  type FormSchemaValues,
  isAcceptedImageFile,
} from '../../schemas/formSchema';
import { useFormStore } from '../../store/formStore';
import styles from '../../styles/form.module.css';
import type { Gender } from '../../types/form';
import { createSubmission } from '../../utils/createSubmission';
import { fileToBase64 } from '../../utils/fileToBase64';

type HookFormProps = {
  onSuccess: () => void;
};

const DEFAULT_VALUES: DefaultValues<FormSchemaInput> = {
  name: '',
  age: '',
  email: '',
  termsAccepted: false,
  imageBase64: '',
  password: '',
  confirmPassword: '',
  country: '',
};

export function HookForm({ onSuccess }: HookFormProps) {
  const countries = useFormStore((state) => state.countries);
  const addSubmission = useFormStore((state) => state.addSubmission);

  const formSchema = useMemo(() => createFormSchema(countries), [countries]);

  const {
    clearErrors,
    control,
    formState: { errors, isValid },
    handleSubmit,
    register,
    reset,
    setError,
    setValue,
  } = useForm<FormSchemaInput, unknown, FormSchemaValues>({
    defaultValues: DEFAULT_VALUES,
    mode: 'onChange',
    resolver: zodResolver(formSchema),
  });

  const [imagePreview, setImagePreview] = useState('');
  const [imageFileError, setImageFileError] = useState('');

  const password =
    useWatch({
      control,
      name: 'password',
    }) ?? '';

  const handleImageChange: ChangeEventHandler<HTMLInputElement> = async (
    event,
  ) => {
    const file = event.currentTarget.files?.[0];

    setImagePreview('');
    setImageFileError('');
    clearErrors('imageBase64');

    setValue('imageBase64', '', {
      shouldDirty: true,
      shouldValidate: false,
    });

    if (!file) {
      const message = 'Image is required.';

      setImageFileError(message);
      setError('imageBase64', {
        message,
        type: 'manual',
      });
      return;
    }

    if (!isAcceptedImageFile(file)) {
      const message = 'Image must be PNG or JPEG and less than 2MB.';

      setImageFileError(message);
      setError('imageBase64', {
        message,
        type: 'manual',
      });
      return;
    }

    try {
      const base64 = await fileToBase64(file);

      setImagePreview(base64);
      setImageFileError('');

      setValue('imageBase64', base64, {
        shouldDirty: true,
        shouldValidate: true,
      });

      clearErrors('imageBase64');
    } catch {
      const message = 'Failed to read image file.';

      setImageFileError(message);
      setError('imageBase64', {
        message,
        type: 'manual',
      });
    }
  };

  const onSubmit: SubmitHandler<FormSchemaValues> = (values) => {
    addSubmission(createSubmission(values, 'react-hook-form'));

    reset(DEFAULT_VALUES);
    setImagePreview('');
    setImageFileError('');
    onSuccess();
  };

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="hook-form-name">
          Name
        </label>
        <input
          className={styles.input}
          id="hook-form-name"
          placeholder="John"
          type="text"
          {...register('name')}
        />
        <FieldError message={errors.name?.message} />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="hook-form-age">
          Age
        </label>
        <input
          className={styles.input}
          id="hook-form-age"
          min="0"
          placeholder="30"
          type="number"
          {...register('age', { valueAsNumber: true })}
        />
        <FieldError message={errors.age?.message} />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="hook-form-email">
          Email
        </label>
        <input
          className={styles.input}
          id="hook-form-email"
          placeholder="john@example.com"
          type="email"
          {...register('email')}
        />
        <FieldError message={errors.email?.message} />
      </div>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Gender</legend>

        <div className={styles.radioGroup}>
          {(['male', 'female', 'other'] as const).map((gender: Gender) => {
            const genderId = `hook-form-gender-${gender}`;

            return (
              <div className={styles.radioOption} key={gender}>
                <input
                  id={genderId}
                  type="radio"
                  value={gender}
                  {...register('gender')}
                />
                <label className={styles.radioLabel} htmlFor={genderId}>
                  {gender}
                </label>
              </div>
            );
          })}
        </div>

        <FieldError message={errors.gender?.message} />
      </fieldset>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="hook-form-image">
          Image
        </label>
        <input
          accept="image/png,image/jpeg"
          className={styles.input}
          id="hook-form-image"
          type="file"
          onChange={handleImageChange}
        />
        <input type="hidden" {...register('imageBase64')} />
        <p className={styles.hint}>
          Accepted formats: PNG, JPEG. Max size: 2MB.
        </p>
        <FieldError message={imageFileError || errors.imageBase64?.message} />
      </div>

      {imagePreview && (
        <img
          alt="Selected preview"
          className={styles.imagePreview}
          src={imagePreview}
        />
      )}

      <div className={styles.field}>
        <label className={styles.label} htmlFor="hook-form-password">
          Password
        </label>
        <input
          className={styles.input}
          id="hook-form-password"
          type="password"
          {...register('password')}
        />
        <PasswordStrength password={password} />
        <FieldError message={errors.password?.message} />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="hook-form-confirm-password">
          Confirm password
        </label>
        <input
          className={styles.input}
          id="hook-form-confirm-password"
          type="password"
          {...register('confirmPassword')}
        />
        <FieldError message={errors.confirmPassword?.message} />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="hook-form-country">
          Country
        </label>
        <input
          className={styles.input}
          id="hook-form-country"
          list="hook-form-country-list"
          placeholder="Start typing..."
          type="text"
          {...register('country')}
        />
        <datalist id="hook-form-country-list">
          {countries.map((country) => (
            <option key={country} value={country} />
          ))}
        </datalist>
        <FieldError message={errors.country?.message} />
      </div>

      <div className={styles.checkboxField}>
        <div className={styles.checkboxOption}>
          <input
            id="hook-form-terms-accepted"
            type="checkbox"
            {...register('termsAccepted')}
          />
          <label
            className={styles.checkboxLabel}
            htmlFor="hook-form-terms-accepted"
          >
            I accept the terms and conditions
          </label>
        </div>

        <FieldError message={errors.termsAccepted?.message} />
      </div>

      <button
        className={styles.submitButton}
        disabled={!isValid || Boolean(imageFileError)}
        type="submit"
      >
        Submit React Hook Form
      </button>
    </form>
  );
}
