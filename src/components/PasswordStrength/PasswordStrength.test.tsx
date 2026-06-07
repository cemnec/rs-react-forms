import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PasswordStrength } from './PasswordStrength';

describe('PasswordStrength', () => {
  it('renders password requirements', () => {
    render(<PasswordStrength password="" />);

    expect(screen.getByText(/at least one number/i)).toBeInTheDocument();
    expect(
      screen.getByText(/at least one uppercase letter/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/at least one lowercase letter/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/at least one special character/i),
    ).toBeInTheDocument();
  });

  it('marks passed requirements', () => {
    render(<PasswordStrength password="Password1!" />);

    expect(screen.getByText(/at least one number/i)).toHaveTextContent('✓');
    expect(
      screen.getByText(/at least one uppercase letter/i),
    ).toHaveTextContent('✓');
    expect(
      screen.getByText(/at least one lowercase letter/i),
    ).toHaveTextContent('✓');
    expect(
      screen.getByText(/at least one special character/i),
    ).toHaveTextContent('✓');
  });
});
