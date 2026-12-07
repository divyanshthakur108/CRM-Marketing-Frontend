import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { runTour, type TourHandle } from './engine';
import { availableTours, getTour } from './registry';
import { readTourRecord, writeTourRecord } from './storage';
import type { TourStatus } from './types';
import { TourContextValue, type TourApi } from './tourContext';
import { WelcomeModal } from './WelcomeModal';

// The welcome message is stored like a tour (same keys, separate id) so it is per client and per user too.
const WELCOME_ID = 'welcome';
const WELCOME_VERSION = 1;

export function TourProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);

  const [activeTourId, setActiveTourId] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const handle = useRef<TourHandle | null>(null);
  // the engine reads these when it needs them, so they are always current
  const pathRef = useRef(location.pathname);
  const userRef = useRef(user);
  pathRef.current = location.pathname;
  userRef.current = user;

  const stopTour = useCallback(() => {
    handle.current?.destroy();
    handle.current = null;
    setActiveTourId(null);
  }, []);

  const startTour = useCallback(
    (tourId: string) => {
      const current = userRef.current;
      const tour = getTour(tourId);
      if (!current || !tour) return;
      handle.current?.destroy();
      handle.current = null;

      const orgId = current.organizationId;
      const userId = current.id;
      setActiveTourId(tourId);

      handle.current = runTour({
        definition: tour,
        getContext: () => {
          const u = userRef.current;
          return {
            userId: u?.id ?? userId,
            organizationId: u?.organizationId ?? orgId,
            role: u?.role ?? current.role,
            isPlatformAdmin: Boolean(u?.isPlatformAdmin),
          };
        },
        navigate: (path) => navigate(path),
        getPath: () => pathRef.current,
        onEnd: (status: TourStatus) => {
          // saved under the client and user that STARTED the tour
          writeTourRecord(orgId, userId, tour.id, tour.version, status);
          handle.current = null;
          setActiveTourId(null);
          setRevision((n) => n + 1);
        },
      });
    },
    [navigate]
  );

  // Switching client, switching user or logging out ends any running tour without saving it.
  const identity = user ? `${user.organizationId}:${user.id}` : '';
  useEffect(() => {
    return () => {
      handle.current?.destroy();
      handle.current = null;
      setActiveTourId(null);
    };
  }, [identity]);

  // First visit to the dashboard: show the welcome message once per client + user.
  useEffect(() => {
    if (!user || location.pathname !== '/dashboard' || activeTourId) return;
    if (readTourRecord(user.organizationId, user.id, WELCOME_ID, WELCOME_VERSION)) return;
    const timer = window.setTimeout(() => setWelcomeOpen(true), 700);
    return () => window.clearTimeout(timer);
  }, [user, location.pathname, activeTourId]);

  // A different client or user must never inherit an open welcome message.
  useEffect(() => {
    setWelcomeOpen(false);
  }, [identity]);

  const closeWelcome = useCallback(() => {
    const u = userRef.current;
    if (u) writeTourRecord(u.organizationId, u.id, WELCOME_ID, WELCOME_VERSION, 'completed');
    setWelcomeOpen(false);
    setRevision((n) => n + 1);
  }, []);

  const showWelcome = useCallback(() => setWelcomeOpen(true), []);

  const tours = useMemo(
    () =>
      user
        ? availableTours({
            userId: user.id,
            organizationId: user.organizationId,
            role: user.role,
            isPlatformAdmin: Boolean(user.isPlatformAdmin),
          })
        : [],
    [user]
  );

  const getRecord = useCallback(
    (tourId: string) => {
      const tour = getTour(tourId);
      if (!user || !tour) return null;
      return readTourRecord(user.organizationId, user.id, tour.id, tour.version);
    },
    // revision is part of the key on purpose: it changes when progress is saved
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, revision]
  );

  const value = useMemo<TourApi>(
    () => ({ tours, activeTourId, startTour, stopTour, showWelcome, getRecord, revision }),
    [tours, activeTourId, startTour, stopTour, showWelcome, getRecord, revision]
  );

  const firstName = user?.name?.trim().split(/\s+/)[0];
  const mainTour = tours[0];

  return (
    <TourContextValue.Provider value={value}>
      {children}
      <WelcomeModal
        open={welcomeOpen && !activeTourId}
        firstName={firstName}
        canStartTour={Boolean(mainTour)}
        onExplore={closeWelcome}
        onStartTour={() => {
          closeWelcome();
          if (mainTour) startTour(mainTour.id);
        }}
      />
    </TourContextValue.Provider>
  );
}
