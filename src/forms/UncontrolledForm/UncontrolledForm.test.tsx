import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useFormStore } from '../../store/formStore';
import { UncontrolledForm } from './UncontrolledForm';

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

  await user.type(screen.getByLabelText(/^password$/i), 'Password1!');
  await user.type(
    screen.getByLabelText(/^confirm password$/i),
    options.confirmPassword ?? 'Password1!',
  );

  await user.type(screen.getByLabelText(/^country$/i), 'Ukraine');

  await user.click(screen.getByLabelText(/i accept the terms and conditions/i));
};

describe('UncontrolledForm', () => {
  beforeEach(() => {
    useFormStore.setState({ submissions: [] });
  });

  it('renders form fields', () => {
    render(<UncontrolledForm onSuccess={vi.fn()} />);

    expect(screen.getByLabelText(/^name$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^age$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^email$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^image$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^confirm password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^country$/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /submit uncontrolled form/i }),
    ).toBeInTheDocument();
  });

  it('shows validation errors on invalid submit', async () => {
    const user = userEvent.setup();

    render(<UncontrolledForm onSuccess={vi.fn()} />);

    await user.click(
      screen.getByRole('button', { name: /submit uncontrolled form/i }),
    );

    expect(await screen.findAllByRole('alert')).not.toHaveLength(0);
    expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/image is required/i)).toBeInTheDocument();
  });

  it('adds submission and calls onSuccess after valid submit', async () => {
    const user = userEvent.setup();
    const handleSuccess = vi.fn();

    render(<UncontrolledForm onSuccess={handleSuccess} />);

    await user.type(screen.getByLabelText(/^name$/i), 'John');
    await user.type(screen.getByLabelText(/^age$/i), '30');
    await user.type(screen.getByLabelText(/^email$/i), 'john@example.com');

    await user.click(screen.getByLabelText(/^male$/i));

    const file = new File(['image content'], 'avatar.png', {
      type: 'image/png',
    });

    await user.upload(screen.getByLabelText(/^image$/i), file);

    await user.type(screen.getByLabelText(/^password$/i), 'Password1!');
    await user.type(screen.getByLabelText(/^confirm password$/i), 'Password1!');
    await user.type(screen.getByLabelText(/^country$/i), 'Ukraine');

    await user.click(
      screen.getByLabelText(/i accept the terms and conditions/i),
    );

    await user.click(
      screen.getByRole('button', { name: /submit uncontrolled form/i }),
    );

    await waitFor(() => {
      expect(handleSuccess).toHaveBeenCalledTimes(1);
    });

    const submissions = useFormStore.getState().submissions;

    expect(submissions).toHaveLength(1);
    expect(submissions[0]).toMatchObject({
      source: 'uncontrolled',
      name: 'John',
      age: 30,
      email: 'john@example.com',
      gender: 'male',
      termsAccepted: true,
      country: 'Ukraine',
    });
    expect(submissions[0]?.imageBase64).toMatch(/^data:image\/png;base64,/);
  });

  it('does not show validation errors before submit', async () => {
    const user = userEvent.setup();

    render(<UncontrolledForm onSuccess={vi.fn()} />);

    await user.type(screen.getByLabelText(/^name$/i), 'john');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows image validation error for unsupported file type after submit', async () => {
    const user = userEvent.setup({ applyAccept: false });

    render(<UncontrolledForm onSuccess={vi.fn()} />);

    const file = new File(['image content'], 'avatar.gif', {
      type: 'image/gif',
    });

    await user.upload(screen.getByLabelText(/^image$/i), file);

    expect(
      screen.queryByText(/image must be png or jpeg and less than 2mb/i),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /submit uncontrolled form/i }),
    );

    expect(
      await screen.findByText(/image must be png or jpeg and less than 2mb/i),
    ).toBeInTheDocument();
  });

  it('shows error when name does not start with uppercase letter', async () => {
    const user = userEvent.setup();

    render(<UncontrolledForm onSuccess={vi.fn()} />);

    await user.type(screen.getByLabelText(/^name$/i), 'john');

    await user.click(
      screen.getByRole('button', { name: /submit uncontrolled form/i }),
    );

    expect(
      await screen.findByText(/name must start with an uppercase letter/i),
    ).toBeInTheDocument();
  });

  it('shows error when country is not from stored countries list', async () => {
    const user = userEvent.setup();

    render(<UncontrolledForm onSuccess={vi.fn()} />);

    await user.type(screen.getByLabelText(/^country$/i), 'Atlantis');

    await user.click(
      screen.getByRole('button', { name: /submit uncontrolled form/i }),
    );

    expect(
      await screen.findByText(/country must be selected from the list/i),
    ).toBeInTheDocument();
  });

  it('shows error when passwords do not match', async () => {
    const user = userEvent.setup();

    render(<UncontrolledForm onSuccess={vi.fn()} />);

    await fillValidForm(user, {
      confirmPassword: 'Different1!',
    });

    await user.click(
      screen.getByRole('button', { name: /submit uncontrolled form/i }),
    );

    expect(
      await screen.findByText(/passwords must match/i),
    ).toBeInTheDocument();
  });

  it('shows image validation error for file larger than 2MB after submit', async () => {
    const user = userEvent.setup();

    render(<UncontrolledForm onSuccess={vi.fn()} />);

    const largeFile = new File(
      [new Uint8Array(2 * 1024 * 1024 + 1)],
      'large.png',
      {
        type: 'image/png',
      },
    );

    await user.upload(screen.getByLabelText(/^image$/i), largeFile);

    await user.click(
      screen.getByRole('button', { name: /submit uncontrolled form/i }),
    );

    expect(
      await screen.findByText(/image must be png or jpeg and less than 2mb/i),
    ).toBeInTheDocument();
  });

  it('resets form after successful submit', async () => {
    const user = userEvent.setup();

    render(<UncontrolledForm onSuccess={vi.fn()} />);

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
    await user.click(
      screen.getByLabelText(/i accept the terms and conditions/i),
    );

    await user.click(
      screen.getByRole('button', { name: /submit uncontrolled form/i }),
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/^name$/i)).toHaveValue('');
    });

    expect(screen.getByLabelText(/^age$/i)).toHaveValue(null);
    expect(screen.getByLabelText(/^email$/i)).toHaveValue('');
    expect(screen.queryByAltText(/selected preview/i)).not.toBeInTheDocument();
  });
});
