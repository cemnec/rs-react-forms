import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useFormStore } from '../../store/formStore';
import { HookForm } from './HookForm';

const fillValidForm = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText(/^name$/i), 'John');
  await user.type(screen.getByLabelText(/^age$/i), '30');
  await user.type(screen.getByLabelText(/^email$/i), 'john@example.com');

  await user.click(screen.getByRole('radio', { name: /^male$/i }));

  const file = new File(['image content'], 'avatar.png', {
    type: 'image/png',
  });

  await user.upload(screen.getByLabelText(/^image$/i), file);

  await user.type(screen.getByLabelText(/^password$/i), 'Password1!');
  await user.type(screen.getByLabelText(/^confirm password$/i), 'Password1!');
  await user.type(screen.getByLabelText(/^country$/i), 'Ukraine');

  await user.click(screen.getByLabelText(/i accept the terms and conditions/i));
};

describe('HookForm', () => {
  beforeEach(() => {
    useFormStore.setState({ submissions: [] });
  });

  it('renders form fields', () => {
    render(<HookForm onSuccess={vi.fn()} />);

    expect(screen.getByLabelText(/^name$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^age$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^email$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^image$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^confirm password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^country$/i)).toBeInTheDocument();
  });

  it('keeps submit button disabled while form is invalid', () => {
    render(<HookForm onSuccess={vi.fn()} />);

    expect(
      screen.getByRole('button', { name: /submit react hook form/i }),
    ).toBeDisabled();
  });

  it('enables submit button and adds submission after valid submit', async () => {
    const user = userEvent.setup();
    const handleSuccess = vi.fn();

    render(<HookForm onSuccess={handleSuccess} />);

    await fillValidForm(user);

    const submitButton = screen.getByRole('button', {
      name: /submit react hook form/i,
    });

    await waitFor(() => {
      expect(submitButton).toBeEnabled();
    });

    await user.click(submitButton);

    await waitFor(() => {
      expect(handleSuccess).toHaveBeenCalledTimes(1);
    });

    expect(useFormStore.getState().submissions[0]).toMatchObject({
      source: 'react-hook-form',
      name: 'John',
      age: 30,
      email: 'john@example.com',
      gender: 'male',
      country: 'Ukraine',
      termsAccepted: true,
    });
  });

  it('shows live validation errors', async () => {
    const user = userEvent.setup();

    render(<HookForm onSuccess={vi.fn()} />);

    await user.type(screen.getByLabelText(/^name$/i), 'john');
    await user.tab();

    expect(
      await screen.findByText(/name must start with an uppercase letter/i),
    ).toBeInTheDocument();
  });

  it('shows error for unsupported image type', async () => {
    const user = userEvent.setup({ applyAccept: false });

    render(<HookForm onSuccess={vi.fn()} />);

    const file = new File(['image content'], 'avatar.gif', {
      type: 'image/gif',
    });

    await user.upload(screen.getByLabelText(/^image$/i), file);

    expect(
      await screen.findByText(/image must be png or jpeg and less than 2mb/i),
    ).toBeInTheDocument();
  });
});
