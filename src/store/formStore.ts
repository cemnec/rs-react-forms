import { create } from 'zustand';

import type { Submission } from '../types/form';

type FormStore = {
  countries: string[];
  submissions: Submission[];
  addSubmission: (submission: Submission) => void;
};

const DEFAULT_COUNTRIES = [
  'Ukraine',
  'Poland',
  'Germany',
  'France',
  'Spain',
  'Italy',
  'United Kingdom',
  'United States',
  'Canada',
  'Japan',
] as const;

export const useFormStore = create<FormStore>((set) => ({
  countries: [...DEFAULT_COUNTRIES],
  submissions: [],
  addSubmission: (submission) => {
    set((state) => ({
      submissions: [submission, ...state.submissions],
    }));
  },
}));
