import { createContext, useContext } from 'react';
import type { TourDefinition, TourRecord } from './types';

export interface TourApi {
  /** Tours this user may see in the Help menu. */
  tours: TourDefinition[];
  activeTourId: string | null;
  startTour: (tourId: string) => void;
  stopTour: () => void;
  /** Open the welcome message again (Help menu). */
  showWelcome: () => void;
  /** Saved result for a tour (completed / skipped) for this client + user, or null. */
  getRecord: (tourId: string) => TourRecord | null;
  /** Changes every time progress is saved, so menus can refresh. */
  revision: number;
}

export const TourContextValue = createContext<TourApi | null>(null);

export function useTours(): TourApi {
  const ctx = useContext(TourContextValue);
  if (!ctx) throw new Error('useTours must be used inside <TourProvider>');
  return ctx;
}
