import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';

import '@/i18n';
import { AuthContext, type AuthState } from '@/auth/authContext';
import { RepositoryContext } from '@/data/context';
import { MockRepository } from '@/data/mock/MockRepository';

import { KitchenPage } from './KitchenPage';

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

function renderKitchen(repo: MockRepository) {
  return render(
    <AuthContext.Provider value={noAuth}>
      <RepositoryContext.Provider value={repo}>
        <MemoryRouter>
          <KitchenPage />
        </MemoryRouter>
      </RepositoryContext.Provider>
    </AuthContext.Provider>,
  );
}

/** Close every seeded order so tests start from a clean, predictable queue. */
async function closeSeeded(repo: MockRepository) {
  for (const id of ['o1', 'o2', 'o3']) {
    await repo.bumpOrder(id);
  }
}

describe('KitchenPage', () => {
  let repo: MockRepository;

  beforeEach(async () => {
    repo = new MockRepository();
    await closeSeeded(repo);
  });

  it('advances an order through sent -> ready -> served, leaving the board when all lines are served', async () => {
    const user = userEvent.setup();
    await repo.createOrder('t1', [
      { menuItemId: 'm1', name: 'Pa amb tomàquet', qty: 1 },
      { menuItemId: 'm2', name: 'Croquetes de bolets', qty: 1 },
    ]);

    renderKitchen(repo);

    expect(await screen.findByText('Taula 1')).toBeVisible();
    expect(screen.getAllByText('Nova')).toHaveLength(2);

    const advance = () =>
      screen.getAllByRole('button', { name: 'Següent estat' });

    // Fully advance the first line: new -> preparing -> ready -> served.
    await user.click(advance()[0]!);
    await user.click(advance()[0]!);
    await user.click(advance()[0]!);

    await waitFor(() => expect(screen.getByText('Servida')).toBeVisible());
    expect(screen.getByText('Nova')).toBeVisible(); // second line untouched

    // Advance the second line to "ready": the order becomes ready once every
    // line is ready-or-served (but not all served yet).
    await user.click(advance()[0]!);
    await user.click(advance()[0]!);

    await waitFor(() => {
      expect(screen.getByText('A punt')).toBeVisible();
      expect(screen.getByText('Servida')).toBeVisible();
    });
    // Table 1 should now be visible with only one remaining line to advance.
    expect(
      screen.getAllByRole('button', { name: 'Següent estat' }),
    ).toHaveLength(1);

    // Final line served -> order auto-closes and drops off the active queue.
    await user.click(screen.getByRole('button', { name: 'Següent estat' }));

    await waitFor(() =>
      expect(screen.getByText('Cap comanda pendent')).toBeVisible(),
    );
    expect(screen.queryByText('Taula 1')).not.toBeInTheDocument();
  });

  it('keeps drinks off the board and hides drink-only orders', async () => {
    // A drink-only order (Cervesa is in "Begudes", not kitchen-prepared).
    await repo.createOrder('t1', [
      { menuItemId: 'm13', name: 'Cervesa', qty: 1 },
    ]);
    renderKitchen(repo);
    expect(await screen.findByText('Cap comanda pendent')).toBeVisible();

    // A mixed order shows only its food line, never the drink.
    await repo.createOrder('t2', [
      { menuItemId: 'm1', name: 'Pa amb tomàquet', qty: 1 },
      { menuItemId: 'm13', name: 'Cervesa', qty: 1 },
    ]);
    expect(await screen.findByText('Taula 2')).toBeVisible();
    expect(screen.getByText('Pa amb tomàquet')).toBeVisible();
    expect(screen.queryByText('Cervesa')).not.toBeInTheDocument();
  });

  it('"Fet" (bump) clears an order off the board regardless of line progress', async () => {
    const user = userEvent.setup();
    await repo.createOrder('t2', [
      { menuItemId: 'm1', name: 'Pa amb tomàquet', qty: 1 },
    ]);

    renderKitchen(repo);

    expect(await screen.findByText('Taula 2')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Fet' }));

    await waitFor(() =>
      expect(screen.getByText('Cap comanda pendent')).toBeVisible(),
    );
  });
});
