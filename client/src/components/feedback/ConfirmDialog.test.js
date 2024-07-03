import { render, screen, fireEvent } from '@testing-library/react';
import ConfirmDialog from './ConfirmDialog';

describe('ConfirmDialog', () => {
  test('renders title and message when open', () => {
    render(
      <ConfirmDialog open title="Delete chronicle?" message="This cannot be undone." onConfirm={() => {}} onClose={() => {}} />
    );
    expect(screen.getByText('Delete chronicle?')).toBeInTheDocument();
    expect(screen.getByText('This cannot be undone.')).toBeInTheDocument();
  });

  test('does not render content when closed', () => {
    render(<ConfirmDialog open={false} title="Hidden" message="nope" onConfirm={() => {}} onClose={() => {}} />);
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
  });

  test('fires onConfirm then onClose when confirm button clicked', () => {
    const onConfirm = jest.fn();
    const onClose = jest.fn();
    render(
      <ConfirmDialog open title="Sure?" message="do it" confirmLabel="Delete" onConfirm={onConfirm} onClose={onClose} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
