import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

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

    vi.useRealTimers();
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
});
