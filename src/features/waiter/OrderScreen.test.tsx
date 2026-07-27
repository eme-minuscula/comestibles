import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';

import '@/i18n';
import { AuthContext, type AuthState } from '@/auth/authContext';
import { RepositoryContext } from '@/data/context';
import { MockRepository } from '@/data/mock/MockRepository';

import { OrderScreen } from './OrderScreen';

const noAuth: AuthState = {
  ready: true,
  staff: null,
  staffList: [],
  login: async () => false,
  logout: () => {},
  reloadStaff: async () => {},
  upsertStaff: async () => {},
  removeStaff: async () => {},
};

function renderOrderScreen(tableId: string, repo: MockRepository) {
  return render(
    <AuthContext.Provider value={noAuth}>
      <RepositoryContext.Provider value={repo}>
        <MemoryRouter initialEntries={[`/waiter/${tableId}`]}>
          <Routes>
            <Route path="/waiter" element={<p>Waiter home</p>} />
            <Route path="/waiter/:tableId" element={<OrderScreen />} />
          </Routes>
        </MemoryRouter>
      </RepositoryContext.Provider>
    </AuthContext.Provider>,
  );
}

describe('OrderScreen', () => {
  let repo: MockRepository;

  beforeEach(() => {
    repo = new MockRepository();
  });

  it('adding a dish then sending puts it in the current order as "Nova"', async () => {
    const user = userEvent.setup();
    // t1 is seeded free with no open order.
    renderOrderScreen('t1', repo);

    expect(
      await screen.findByRole('heading', { name: 'Taula 1', level: 1 }),
    ).toBeVisible();
    expect(
      screen.getByText('Encara no hi ha plats en aquesta taula'),
    ).toBeVisible();

    await user.click(screen.getByRole('button', { name: /Afegeix plats/ }));
    await user.click(
      await screen.findByRole('button', { name: /Pa amb tomàquet/ }),
    );
    await user.click(screen.getByRole('button', { name: 'Desa' }));

    // Draft section shows the picked line before sending.
    expect(screen.getByText('Per enviar')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Envia a cuina' }));

    await waitFor(() => {
      const current = screen
        .getByText('Comanda actual')
        .closest('section') as HTMLElement;
      expect(within(current).getByText('Pa amb tomàquet')).toBeVisible();
      expect(within(current).getByText('Nova')).toBeVisible();
    });

    // The draft is cleared after sending.
    expect(screen.queryByText('Per enviar')).not.toBeInTheDocument();
  });

  it('adding a dish to a table with an open order shows "Afegeix a la comanda" instead', async () => {
    const user = userEvent.setup();
    // t3 already has an open order seeded.
    renderOrderScreen('t3', repo);

    await screen.findByRole('heading', { name: 'Taula 3', level: 1 });
    await user.click(screen.getByRole('button', { name: /Afegeix plats/ }));
    await user.click(
      await screen.findByRole('button', { name: /Pa amb tomàquet/ }),
    );
    await user.click(screen.getByRole('button', { name: 'Desa' }));

    expect(
      screen.getByRole('button', { name: 'Afegeix a la comanda' }),
    ).toBeVisible();
  });
});
