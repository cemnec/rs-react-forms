import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Modal } from './Modal';

const renderModalRoot = () => {
  const modalRoot = document.createElement('div');

  modalRoot.setAttribute('id', 'modal-root');
  document.body.appendChild(modalRoot);
};

describe('Modal', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    renderModalRoot();
  });

  it('renders dialog through portal when open', () => {
    render(
      <Modal isOpen title="Test modal" onClose={vi.fn()}>
        <p>Modal content</p>
      </Modal>,
    );

    const modalRoot = document.getElementById('modal-root');
    const overlay = screen.getByTestId('modal-overlay');

    expect(modalRoot).toContainElement(overlay);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /test modal/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/modal content/i)).toBeInTheDocument();
  });

  it('does not render dialog when closed', () => {
    render(
      <Modal isOpen={false} title="Test modal" onClose={vi.fn()}>
        <p>Modal content</p>
      </Modal>,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(
      <Modal isOpen title="Test modal" onClose={handleClose}>
        <p>Modal content</p>
      </Modal>,
    );

    await user.click(screen.getByRole('button', { name: /close modal/i }));

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Escape is pressed', async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(
      <Modal isOpen title="Test modal" onClose={handleClose}>
        <p>Modal content</p>
      </Modal>,
    );

    await user.keyboard('{Escape}');

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when overlay is clicked', async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(
      <Modal isOpen title="Test modal" onClose={handleClose}>
        <p>Modal content</p>
      </Modal>,
    );

    await user.click(screen.getByTestId('modal-overlay'));

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('does not call onClose when dialog content is clicked', async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    render(
      <Modal isOpen title="Test modal" onClose={handleClose}>
        <button type="button">Inner button</button>
      </Modal>,
    );

    await user.click(screen.getByRole('button', { name: /inner button/i }));

    expect(handleClose).not.toHaveBeenCalled();
  });

  it('moves focus to dialog after open', () => {
    render(
      <Modal isOpen title="Test modal" onClose={vi.fn()}>
        <p>Modal content</p>
      </Modal>,
    );

    expect(screen.getByRole('dialog')).toHaveFocus();
  });

  it('returns focus to previously focused element after close', async () => {
    const user = userEvent.setup();

    function TestComponent() {
      const [isOpen, setIsOpen] = useState(false);

      return (
        <>
          <button type="button" onClick={() => setIsOpen(true)}>
            Open modal
          </button>

          <Modal
            isOpen={isOpen}
            title="Test modal"
            onClose={() => setIsOpen(false)}
          >
            <p>Modal content</p>
          </Modal>
        </>
      );
    }

    render(<TestComponent />);

    const openButton = screen.getByRole('button', { name: /open modal/i });

    await user.click(openButton);
    expect(screen.getByRole('dialog')).toHaveFocus();

    await user.keyboard('{Escape}');

    expect(openButton).toHaveFocus();
  });

  it('traps focus inside modal when Tab is pressed', async () => {
    const user = userEvent.setup();

    render(
      <Modal isOpen title="Test modal" onClose={vi.fn()}>
        <button type="button">First action</button>
        <button type="button">Second action</button>
      </Modal>,
    );

    const closeButton = screen.getByRole('button', { name: /close modal/i });
    const firstAction = screen.getByRole('button', { name: /first action/i });
    const secondAction = screen.getByRole('button', { name: /second action/i });

    closeButton.focus();

    await user.tab();
    expect(firstAction).toHaveFocus();

    await user.tab();
    expect(secondAction).toHaveFocus();

    await user.tab();
    expect(closeButton).toHaveFocus();

    await user.tab({ shift: true });
    expect(secondAction).toHaveFocus();
  });
});
