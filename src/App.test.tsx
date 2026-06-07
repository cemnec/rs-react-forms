import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from './App';
import { useFormStore } from './store/formStore';

const renderModalRoot = () => {
  const modalRoot = document.createElement('div');

  modalRoot.setAttribute('id', 'modal-root');
  document.body.appendChild(modalRoot);
};

describe('App', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    renderModalRoot();
    useFormStore.setState({ submissions: [] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders application title', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /react forms/i }),
    ).toBeInTheDocument();
  });

  it('opens and closes uncontrolled form modal', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(
      screen.getByRole('button', { name: /open uncontrolled form/i }),
    );

    expect(
      screen.getByRole('heading', { name: /uncontrolled form/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close modal/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders submissions from store', () => {
    useFormStore.setState({
      submissions: [
        {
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
        },
      ],
    });

    render(<App />);

    expect(
      screen.getByRole('article', { name: /john submission/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
  });

  it('highlights newest submission and removes highlight after timeout', () => {
    vi.useFakeTimers();

    useFormStore.setState({ submissions: [] });

    render(<App />);

    act(() => {
      useFormStore.setState({
        submissions: [
          {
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
          },
        ],
      });
    });

    const card = screen.getByRole('article', { name: /john submission/i });

    expect(card).toHaveAttribute('data-highlighted', 'true');

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(card).toHaveAttribute('data-highlighted', 'false');
  });

  it('opens and closes React Hook Form modal', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(
      screen.getByRole('button', { name: /open react hook form/i }),
    );

    expect(
      screen.getByRole('heading', { name: /react hook form/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close modal/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('submits uncontrolled form from modal and displays card', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(
      screen.getByRole('button', { name: /open uncontrolled form/i }),
    );

    expect(
      await screen.findByRole('heading', { name: /uncontrolled form/i }),
    ).toBeInTheDocument();

    await user.type(await screen.findByLabelText(/^name$/i), 'John');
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
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    expect(
      screen.getByRole('article', { name: /john submission/i }),
    ).toBeInTheDocument();

    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getByText('Ukraine')).toBeInTheDocument();
  });
});
