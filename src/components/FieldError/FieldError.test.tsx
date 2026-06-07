import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FieldError } from './FieldError';

describe('FieldError', () => {
  it('reserves space when message is not provided', () => {
    render(<FieldError />);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('renders error message when message is provided', () => {
    render(<FieldError message="Name is required." />);

    expect(screen.getByRole('alert')).toHaveTextContent('Name is required.');
  });
});
