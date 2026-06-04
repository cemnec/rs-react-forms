import {
  type ChangeEventHandler,
  type ComponentProps,
  useMemo,
  useState,
} from 'react';
import type { z } from 'zod';

import { FieldError } from '../../components/FieldError/FieldError';
import { PasswordStrength } from '../../components/PasswordStrength/PasswordStrength';
import {
  createFormSchema,
  type FormSchemaValues,
  isAcceptedImageFile,
} from '../../schemas/formSchema';
import { useFormStore } from '../../store/formStore';
import type { Gender, Submission } from '../../types/form';
import { fileToBase64 } from '../../utils/fileToBase64';
import styles from './UncontrolledForm.module.css';

type UncontrolledFormProps = {
  onSuccess: () => void;
};

type FormErrors = Partial<Record<keyof FormSchemaValues, string>>;

const getStringValue = (formData: FormData, fieldName: string): string =>
  String(formData.get(fieldName) ?? '');

const mapZodErrors = (error: z.ZodError): FormErrors => {
  const formErrors: FormErrors = {};

  for (const issue of error.issues) {
    const fieldName = issue.path[0] as keyof FormSchemaValues | undefined;

    if (fieldName && !formErrors[fieldName]) {
      formErrors[fieldName] = issue.message;
    }
  }

  return formErrors;
};

const createSubmission = (values: FormSchemaValues): Submission => ({
  id: crypto.randomUUID(),
  source: 'uncontrolled',
  name: values.name,
  age: values.age,
  email: values.email,
  gender: values.gender,
  termsAccepted: values.termsAccepted,
  imageBase64: values.imageBase64,
  country: values.country,
  createdAt: new Date().toISOString(),
});

export function UncontrolledForm({ onSuccess }: UncontrolledFormProps) {
  const countries = useFormStore((state) => state.countries);
  const addSubmission = useFormStore((state) => state.addSubmission);

  const formSchema = useMemo(() => createFormSchema(countries), [countries]);

  const [errors, setErrors] = useState<FormErrors>({});
  const [imageBase64, setImageBase64] = useState('');
  const [passwordPreview, setPasswordPreview] = useState('');
  const [imageValidationError, setImageValidationError] = useState('');

  const handleImageChange: ChangeEventHandler<HTMLInputElement> = async (
    event,
  ) => {
    const file = event.currentTarget.files?.[0];

    setImageBase64('');
    setImageValidationError('');
    setErrors((currentErrors) => ({
      ...currentErrors,
      imageBase64: undefined,
    }));

    if (!file) {
      setImageValidationError('Image is required.');
      return;
    }

    if (!isAcceptedImageFile(file)) {
      setImageValidationError('Image must be PNG or JPEG and less than 2MB.');
      return;
    }

    try {
      const base64 = await fileToBase64(file);

      setImageBase64(base64);
    } catch {
      setImageValidationError('Failed to read image file.');
    }
  };

  const handleSubmit: NonNullable<ComponentProps<'form'>['onSubmit']> = (
    event,
  ) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const rawValues = {
      name: getStringValue(formData, 'name'),
      age: getStringValue(formData, 'age'),
      email: getStringValue(formData, 'email'),
      gender: getStringValue(formData, 'gender'),
      termsAccepted: formData.get('termsAccepted') === 'on',
      imageBase64,
      password: getStringValue(formData, 'password'),
      confirmPassword: getStringValue(formData, 'confirmPassword'),
      country: getStringValue(formData, 'country'),
    };

    const result = formSchema.safeParse(rawValues);
    const validationErrors = result.success ? {} : mapZodErrors(result.error);

    if (imageValidationError) {
      validationErrors.imageBase64 = imageValidationError;
    }

    if (!result.success || imageValidationError) {
      setErrors(validationErrors);
      return;
    }

    addSubmission(createSubmission(result.data));

    form.reset();
    setErrors({});
    setImageBase64('');
    setPasswordPreview('');
    onSuccess();
  };

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="uncontrolled-name">
          Name
        </label>
        <input
          className={styles.input}
          id="uncontrolled-name"
          name="name"
          placeholder="John"
          type="text"
        />
        <FieldError message={errors.name} />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="uncontrolled-age">
          Age
        </label>
        <input
          className={styles.input}
          id="uncontrolled-age"
          min="0"
          name="age"
          placeholder="30"
          type="number"
        />
        <FieldError message={errors.age} />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="uncontrolled-email">
          Email
        </label>
        <input
          className={styles.input}
          id="uncontrolled-email"
          name="email"
          placeholder="john@example.com"
          type="email"
        />
        <FieldError message={errors.email} />
      </div>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Gender</legend>

        <div className={styles.radioGroup}>
          {(['male', 'female', 'other'] as const).map((gender: Gender) => {
            const genderId = `uncontrolled-gender-${gender}`;

            return (
              <div className={styles.radioOption} key={gender}>
                <input
                  id={genderId}
                  name="gender"
                  type="radio"
                  value={gender}
                />
                <label className={styles.radioLabel} htmlFor={genderId}>
                  {gender}
                </label>
              </div>
            );
          })}
        </div>

        <FieldError message={errors.gender} />
      </fieldset>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="uncontrolled-image">
          Image
        </label>
        <input
          accept="image/png,image/jpeg"
          className={styles.input}
          id="uncontrolled-image"
          name="image"
          type="file"
          onChange={handleImageChange}
        />
        <p className={styles.hint}>
          Accepted formats: PNG, JPEG. Max size: 2MB.
        </p>
        <FieldError message={errors.imageBase64} />
      </div>

      {imageBase64 && (
        <img
          alt="Selected preview"
          className={styles.imagePreview}
          src={imageBase64}
        />
      )}

      <div className={styles.field}>
        <label className={styles.label} htmlFor="uncontrolled-password">
          Password
        </label>
        <input
          className={styles.input}
          id="uncontrolled-password"
          name="password"
          type="password"
          onChange={(event) => setPasswordPreview(event.currentTarget.value)}
        />
        <PasswordStrength password={passwordPreview} />
        <FieldError message={errors.password} />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="uncontrolled-confirm-password">
          Confirm password
        </label>
        <input
          className={styles.input}
          id="uncontrolled-confirm-password"
          name="confirmPassword"
          type="password"
        />
        <FieldError message={errors.confirmPassword} />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="uncontrolled-country">
          Country
        </label>
        <input
          className={styles.input}
          id="uncontrolled-country"
          list="uncontrolled-country-list"
          name="country"
          placeholder="Start typing..."
          type="text"
        />
        <datalist id="uncontrolled-country-list">
          {countries.map((country) => (
            <option key={country} value={country} />
          ))}
        </datalist>
        <FieldError message={errors.country} />
      </div>

      <div className={styles.checkboxField}>
        <div className={styles.checkboxOption}>
          <input
            id="uncontrolled-terms-accepted"
            name="termsAccepted"
            type="checkbox"
          />
          <label
            className={styles.checkboxLabel}
            htmlFor="uncontrolled-terms-accepted"
          >
            I accept the terms and conditions
          </label>
        </div>

        <FieldError message={errors.termsAccepted} />
      </div>

      <button className={styles.submitButton} type="submit">
        Submit uncontrolled form
      </button>
    </form>
  );
}
