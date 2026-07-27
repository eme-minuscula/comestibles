import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import '@/i18n';
import { AuthContext, type AuthState } from '@/auth/authContext';
import type { AuthedStaff } from '@/auth/directory';

import { RequireAuth } from './RequireAuth';

function authState(over: Partial<AuthState>): AuthState {
  return {
    ready: true,
    staff: null,
    staffList: [],
    login: async () => false,
    logout: () => {},
    reloadStaff: async () => {},
    upsertStaff: async () => {},
    removeStaff: async () => {},
    ...over,
  };
}

function renderAt(
  path: string,
  state: AuthState,
  allow?: AuthedStaff['role'][],
) {
  return render(
    <AuthContext.Provider value={state}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/login" element={<p>Login screen</p>} />
          <Route path="/waiter" element={<p>Waiter home</p>} />
          <Route path="/kitchen" element={<p>Kitchen home</p>} />
          <Route path="/admin" element={<p>Admin home</p>} />
          <Route
            path="/protected"
            element={
              <RequireAuth {...(allow ? { allow } : {})}>
                <p>Protected content</p>
              </RequireAuth>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('RequireAuth', () => {
  it('shows a loading state while the session is being restored', () => {
    renderAt('/protected', authState({ ready: false }));
    expect(screen.getByText('Carregant…')).toBeVisible();
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument();
  });

  it('redirects to /login when logged out', () => {
    renderAt('/protected', authState({ ready: true, staff: null }));
    expect(screen.getByText('Login screen')).toBeVisible();
  });

  it('renders the children when no role restriction applies', () => {
    const staff: AuthedStaff = { id: 's1', name: 'Laia', role: 'waiter' };
    renderAt('/protected', authState({ staff }));
    expect(screen.getByText('Protected content')).toBeVisible();
  });

  it('redirects to the user’s own home when their role is not allowed', () => {
    const staff: AuthedStaff = { id: 's3', name: 'Marta', role: 'kitchen' };
    renderAt('/protected', authState({ staff }), ['waiter']);
    expect(screen.getByText('Kitchen home')).toBeVisible();
    expect(screen.queryByText('Protected content')).not.toBeInTheDocument();
  });

  it('renders the children when the role is explicitly allowed', () => {
    const staff: AuthedStaff = { id: 's1', name: 'Laia', role: 'waiter' };
    renderAt('/protected', authState({ staff }), ['waiter']);
    expect(screen.getByText('Protected content')).toBeVisible();
  });

  it('lets admin through any role restriction', () => {
    const staff: AuthedStaff = { id: 's4', name: 'Jordi', role: 'admin' };
    renderAt('/protected', authState({ staff }), ['waiter']);
    expect(screen.getByText('Protected content')).toBeVisible();
  });
});
