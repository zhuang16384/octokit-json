import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@solidjs/testing-library';
import { Modal } from '@/components/ui/modal';

// Mock lucide-solid icons
vi.mock('lucide-solid', () => ({
  X: (props: any) => <svg data-testid="x-icon" {...props} />,
}));

describe('Modal Component', () => {
  it('should not render when isOpen is false', () => {
    render(() => (
      <Modal isOpen={false} onClose={vi.fn()} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    ));

    expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();
    expect(screen.queryByText('Modal Content')).not.toBeInTheDocument();
  });

  it('should render when isOpen is true', () => {
    render(() => (
      <Modal isOpen={true} onClose={vi.fn()} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    ));

    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Modal Content')).toBeInTheDocument();
  });

  it('should display title in header', () => {
    render(() => (
      <Modal isOpen={true} onClose={vi.fn()} title="My Custom Title">
        <div>Content</div>
      </Modal>
    ));

    expect(screen.getByText('My Custom Title')).toBeInTheDocument();
  });

  it('should render children content', () => {
    render(() => (
      <Modal isOpen={true} onClose={vi.fn()} title="Test">
        <div data-testid="custom-content">Custom Content</div>
      </Modal>
    ));

    expect(screen.getByTestId('custom-content')).toBeInTheDocument();
    expect(screen.getByText('Custom Content')).toBeInTheDocument();
  });

  it('should call onClose when clicking close button', () => {
    const handleClose = vi.fn();
    render(() => (
      <Modal isOpen={true} onClose={handleClose} title="Test">
        <div>Content</div>
      </Modal>
    ));

    const closeButton = screen.getByLabelText('Close');
    fireEvent.click(closeButton);

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when clicking backdrop', () => {
    const handleClose = vi.fn();
    const { container } = render(() => (
      <Modal isOpen={true} onClose={handleClose} title="Test">
        <div>Content</div>
      </Modal>
    ));

    const backdrop = container.querySelector('.bg-black\\/60');
    expect(backdrop).toBeInTheDocument();

    fireEvent.click(backdrop!);

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('should not call onClose when clicking modal content', () => {
    const handleClose = vi.fn();
    render(() => (
      <Modal isOpen={true} onClose={handleClose} title="Test">
        <div data-testid="modal-content">Content</div>
      </Modal>
    ));

    const modalContent = screen.getByTestId('modal-content').closest('.bg-\\[\\#1e1e1e\\]');
    fireEvent.click(modalContent!);

    expect(handleClose).not.toHaveBeenCalled();
  });

  it('should call onClose when pressing ESC key', () => {
    const handleClose = vi.fn();
    render(() => (
      <Modal isOpen={true} onClose={handleClose} title="Test">
        <div>Content</div>
      </Modal>
    ));

    fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('should not call onClose when pressing other keys', () => {
    const handleClose = vi.fn();
    render(() => (
      <Modal isOpen={true} onClose={handleClose} title="Test">
        <div>Content</div>
      </Modal>
    ));

    fireEvent.keyDown(document, { key: 'Enter', code: 'Enter' });
    fireEvent.keyDown(document, { key: 'A', code: 'KeyA' });

    expect(handleClose).not.toHaveBeenCalled();
  });

  it('should apply custom class name', () => {
    const { container } = render(() => (
      <Modal isOpen={true} onClose={vi.fn()} title="Test" class="custom-class">
        <div>Content</div>
      </Modal>
    ));

    const modalContent = container.querySelector('.custom-class');
    expect(modalContent).toBeInTheDocument();
  });

  it('should have correct styling classes', () => {
    const { container } = render(() => (
      <Modal isOpen={true} onClose={vi.fn()} title="Test">
        <div>Content</div>
      </Modal>
    ));

    // Check backdrop
    const backdrop = container.querySelector('.bg-black\\/60');
    expect(backdrop).toBeInTheDocument();

    // Check modal content wrapper
    const modalWrapper = container.querySelector('.bg-\\[\\#1e1e1e\\]');
    expect(modalWrapper).toBeInTheDocument();
  });

  it('should render close button with X icon', () => {
    render(() => (
      <Modal isOpen={true} onClose={vi.fn()} title="Test">
        <div>Content</div>
      </Modal>
    ));

    expect(screen.getByTestId('x-icon')).toBeInTheDocument();
    expect(screen.getByLabelText('Close')).toBeInTheDocument();
  });
});
