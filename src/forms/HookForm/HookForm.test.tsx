import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useFormStore } from '../../store/formStore';
import { HookForm } from './HookForm';

const fillValidForm = async (
  user: ReturnType<typeof userEvent.setup>,
  options: { confirmPassword?: string; file?: File } = {},
) => {
  await user.type(screen.getByLabelText(/^name$/i), 'John');
  await user.type(screen.getByLabelText(/^age$/i), '30');
  await user.type(screen.getByLabelText(/^email$/i), 'john@example.com');

  await user.click(screen.getByRole('radio', { name: /^male$/i }));

  const file =
    options.file ??
    new File(['image content'], 'avatar.png', {
      type: 'image/png',
    });

  await user.upload(screen.getByLabelText(/^image$/i), file);

  await user.type(screen.getByLabelText(/^country$/i), 'Ukraine');

  await user.click(screen.getByLabelText(/i accept the terms and conditions/i));

  await user.type(screen.getByLabelText(/^password$/i), 'Password1!');
  await user.type(
    screen.getByLabelText(/^confirm password$/i),
    options.confirmPassword ?? 'Password1!',
  );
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

  it('disables submit button when selected image becomes invalid', async () => {
    const user = userEvent.setup({ applyAccept: false });

    render(<HookForm onSuccess={vi.fn()} />);

    await fillValidForm(user);

    const submitButton = screen.getByRole('button', {
      name: /submit react hook form/i,
    });

    await waitFor(() => {
      expect(submitButton).toBeEnabled();
    });

    const invalidFile = new File(['image content'], 'avatar.gif', {
      type: 'image/gif',
    });

    await user.upload(screen.getByLabelText(/^image$/i), invalidFile);

    expect(
      await screen.findByText(/image must be png or jpeg and less than 2mb/i),
    ).toBeInTheDocument();

    expect(submitButton).toBeDisabled();
  });

  it('shows error when country is not from stored countries list', async () => {
    const user = userEvent.setup();

    render(<HookForm onSuccess={vi.fn()} />);

    await user.type(screen.getByLabelText(/^country$/i), 'Atlantis');
    await user.tab();

    expect(
      await screen.findByText(/country must be selected from the list/i),
    ).toBeInTheDocument();
  });

  it('shows error when passwords do not match', async () => {
    const user = userEvent.setup();

    render(<HookForm onSuccess={vi.fn()} />);

    await fillValidForm(user, {
      confirmPassword: 'Different1!',
    });

    expect(
      await screen.findByText(/passwords must match/i),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /submit react hook form/i }),
    ).toBeDisabled();
  });

  it('shows image validation error for file larger than 2MB', async () => {
    const user = userEvent.setup();

    render(<HookForm onSuccess={vi.fn()} />);

    const largeFile = new File(
      [new Uint8Array(2 * 1024 * 1024 + 1)],
      'large.png',
      {
        type: 'image/png',
      },
    );

    await user.upload(screen.getByLabelText(/^image$/i), largeFile);

    expect(
      await screen.findByText(/image must be png or jpeg and less than 2mb/i),
    ).toBeInTheDocument();
  });
});
