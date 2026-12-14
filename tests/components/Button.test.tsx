import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Button } from '@/components/ui/Button';

import { renderWithProviders } from '../utils/render';

describe('Button component', () => {
  it('renders label and triggers onClick', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    renderWithProviders(
      <Button variant="primary" onClick={handleClick}>
        Save Changes
      </Button>,
    );

    const button = screen.getByRole('button', { name: /save changes/i });
    expect(button).toBeInTheDocument();

    await user.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('disables interaction when disabled', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    renderWithProviders(
      <Button variant="danger" disabled onClick={handleClick}>
        Delete
      </Button>,
    );

    const button = screen.getByRole('button', { name: /delete/i });
    expect(button).toBeDisabled();

    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });
});
