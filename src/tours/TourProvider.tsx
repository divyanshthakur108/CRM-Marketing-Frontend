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
// The short tour that starts by itself on a user's first dashboard visit.
const AUTO_TOUR_ID = 'welcome-tour';

export function TourProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);

  const [activeTourId, setActiveTourId] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const handle = useRef<TourHandle | null>(null);
  const autoStartedFor = useRef('');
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

  const startTourRef = useRef<(tourId: string) => void>(() => undefined);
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
        onSwitch: (nextId) => {
          // the second button of a step: this tour has just ended, so start the other one
          if (getTour(nextId)) window.setTimeout(() => startTourRef.current(nextId), 0);
        },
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
  startTourRef.current = startTour;

  // Switching client, switching user or logging out ends any running tour without saving it.
  const identity = user ? `${user.organizationId}:${user.id}` : '';
  useEffect(() => {
    return () => {
      handle.current?.destroy();
      handle.current = null;
      setActiveTourId(null);
    };
  }, [identity]);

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

  // Every time the website is opened and the dashboard shows, the welcome tour starts by itself (product
  // decision: not limited to a first visit). Finishing or skipping is still saved, so the ? menu shows it, but
  // it does not stop the next visit from starting the tour again.
  const welcomeAvailable = tours.some((tour) => tour.id === AUTO_TOUR_ID);
  useEffect(() => {
    if (!user || !welcomeAvailable || location.pathname !== '/dashboard' || activeTourId) return;
    if (!getTour(AUTO_TOUR_ID)) return;
    // at most one automatic start per page load, so skipping it and returning to the dashboard in the same
    // visit does not bring it back
    if (autoStartedFor.current === identity) return;
    const timer = window.setTimeout(() => {
      if (pathRef.current !== '/dashboard') return;
      autoStartedFor.current = identity;
      startTour(AUTO_TOUR_ID);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [user, identity, welcomeAvailable, location.pathname, activeTourId, startTour]);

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
  // the welcome message's button starts the full overview (the short welcome tour starts by itself)
  const mainTour = tours.find((tour) => tour.id === 'platform-overview') ?? tours[0];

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
