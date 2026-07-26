import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';

import '@/i18n';
import { AuthProvider } from '@/auth/AuthProvider';
import { LoginPage } from './LoginPage';

function renderLogin() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => localStorage.clear());

  it('lists staff and asks for a PIN once one is chosen', async () => {
    const user = userEvent.setup();
    renderLogin();

    const laia = await screen.findByText('Laia');
    await user.click(laia);

    expect(await screen.findByText('Hola, Laia')).toBeVisible();
  });

  it('shows an error on a wrong PIN', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.click(await screen.findByText('Laia'));
    // Laia's PIN is 1111; enter a wrong one.
    for (const d of ['9', '9', '9', '9']) {
      await user.click(screen.getByRole('button', { name: d }));
    }

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('PIN incorrecte'),
    );
  });
});
