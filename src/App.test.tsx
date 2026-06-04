import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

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
});
