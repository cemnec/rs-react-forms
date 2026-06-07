import type { FormSchemaValues } from '../schemas/formSchema';
import type { FormSource, Submission } from '../types/form';

export const createSubmission = (
  values: FormSchemaValues,
  source: FormSource,
): Submission => ({
  id: crypto.randomUUID(),
  source,
  name: values.name,
  age: values.age,
  email: values.email,
  gender: values.gender,
  termsAccepted: values.termsAccepted,
  imageBase64: values.imageBase64,
  country: values.country,
  createdAt: new Date().toISOString(),
});
