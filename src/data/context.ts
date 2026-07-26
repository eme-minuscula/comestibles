import { createContext } from 'react';

import type { DataRepository } from './repository';

/** Holds the active {@link DataRepository} for the component tree. */
export const RepositoryContext = createContext<DataRepository | null>(null);
