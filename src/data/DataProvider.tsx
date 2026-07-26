import { useRef, type ReactNode } from 'react';

import { RepositoryContext } from './context';
import { createRepository } from './createRepository';
import type { DataRepository } from './repository';

/**
 * Provides a single {@link DataRepository} instance to the app for its whole
 * lifetime. Which concrete backend is used is decided by {@link createRepository}.
 */
export function DataProvider({ children }: { children: ReactNode }) {
  const repoRef = useRef<DataRepository>();
  if (!repoRef.current) {
    repoRef.current = createRepository();
  }
  return (
    <RepositoryContext.Provider value={repoRef.current}>
      {children}
    </RepositoryContext.Provider>
  );
}
