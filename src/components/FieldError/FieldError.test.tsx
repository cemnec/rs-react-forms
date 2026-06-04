import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FieldError } from './FieldError';

describe('FieldError', () => {
  it('renders nothing when message is not provided', () => {
    const { container } = render(<FieldError />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders error message when message is provided', () => {
    render(<FieldError message="Name is required." />);

    expect(screen.getByRole('alert')).toHaveTextContent('Name is required.');
  });
});
