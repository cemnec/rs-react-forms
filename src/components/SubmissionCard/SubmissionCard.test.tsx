import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { Submission } from '../../types/form';
import { SubmissionCard } from './SubmissionCard';

const submission: Submission = {
  id: 'submission-1',
  source: 'uncontrolled',
  name: 'John',
  age: 30,
  email: 'john@example.com',
  gender: 'male',
  termsAccepted: true,
  imageBase64: 'data:image/png;base64,test',
  country: 'Ukraine',
  createdAt: '2026-06-04T10:00:00.000Z',
};

describe('SubmissionCard', () => {
  it('renders submission information', () => {
    render(<SubmissionCard submission={submission} />);

    expect(
      screen.getByRole('article', { name: /john submission/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getByText('Ukraine')).toBeInTheDocument();
    expect(screen.getByText('Uncontrolled form')).toBeInTheDocument();
    expect(screen.getByAltText(/john submission/i)).toBeInTheDocument();
  });

  it('marks card as highlighted', () => {
    render(<SubmissionCard isHighlighted submission={submission} />);

    expect(
      screen.getByRole('article', { name: /john submission/i }),
    ).toHaveAttribute('data-highlighted', 'true');
  });

  it('does not mark card as highlighted by default', () => {
    render(<SubmissionCard submission={submission} />);

    expect(
      screen.getByRole('article', { name: /john submission/i }),
    ).toHaveAttribute('data-highlighted', 'false');
  });

  it('renders React Hook Form source label', () => {
    render(
      <SubmissionCard
        submission={{
          ...submission,
          source: 'react-hook-form',
        }}
      />,
    );

    expect(screen.getByText('React Hook Form')).toBeInTheDocument();
  });

  it('renders not accepted terms state', () => {
    render(
      <SubmissionCard
        submission={{
          ...submission,
          termsAccepted: false,
        }}
      />,
    );

    expect(screen.getByText('Not accepted')).toBeInTheDocument();
  });
});
