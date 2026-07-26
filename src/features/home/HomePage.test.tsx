import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import '@/i18n';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  it('shows the app name and all three role entries', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Comestibles' })).toBeVisible();
    expect(screen.getByText('Cambrer/a')).toBeVisible();
    expect(screen.getByText('Cuina')).toBeVisible();
    expect(screen.getByText('Administració')).toBeVisible();
  });

  it('links each role to its route', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );
    const links = screen.getAllByRole('link');
    const hrefs = links.map((l) => l.getAttribute('href'));
    expect(hrefs).toEqual(
      expect.arrayContaining(['/waiter', '/kitchen', '/admin']),
    );
  });
});
