import { useContext } from 'react';

import { AppStateContext } from './AppState';

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within provider');
  return ctx;
}
