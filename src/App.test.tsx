import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import App from './App';

const renderModalRoot = () => {
  const modalRoot = document.createElement('div');

  modalRoot.setAttribute('id', 'modal-root');
  document.body.appendChild(modalRoot);
};

describe('App', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    renderModalRoot();
  });

  it('renders application title', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /react forms/i }),
    ).toBeInTheDocument();
  });

  it('opens and closes modal', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: /open modal/i }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close modal/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
