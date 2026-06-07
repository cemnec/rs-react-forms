export type Gender = 'male' | 'female' | 'other';

export type FormSource = 'uncontrolled' | 'react-hook-form';

export type FormValues = {
  name: string;
  age: number;
  email: string;
  gender: Gender;
  termsAccepted: boolean;
  imageBase64: string;
  password: string;
  confirmPassword: string;
  country: string;
};

export type Submission = Omit<FormValues, 'password' | 'confirmPassword'> & {
  id: string;
  source: FormSource;
  createdAt: string;
};
