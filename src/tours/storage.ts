import type { TourRecord, TourStatus } from './types';

/**
 * Tour progress lives in this browser only (for now).
 * Every key carries organization id, user id, tour id and version, so two clients or two users on
 * one computer never see each other's progress, and a new tour version shows again.
 */
const PREFIX = 'realcrm:tour:v1';

const key = (orgId: string, userId: string, tourId: string, version: number) =>
  `${PREFIX}:${orgId}:${userId}:${tourId}:${version}`;

export function readTourRecord(orgId: string, userId: string, tourId: string, version: number): TourRecord | null {
  try {
    const raw = localStorage.getItem(key(orgId, userId, tourId, version));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TourRecord>;
    if ((parsed.status !== 'completed' && parsed.status !== 'skipped') || typeof parsed.at !== 'string') return null;
    return { status: parsed.status, version, at: parsed.at };
  } catch {
    return null;
  }
}

export function writeTourRecord(orgId: string, userId: string, tourId: string, version: number, status: TourStatus): void {
  try {
    const record: TourRecord = { status, version, at: new Date().toISOString() };
    localStorage.setItem(key(orgId, userId, tourId, version), JSON.stringify(record));
  } catch {
    // storage full or blocked: the tour still works, it just will not be remembered
  }
}

export function clearTourRecord(orgId: string, userId: string, tourId: string, version: number): void {
  try {
    localStorage.removeItem(key(orgId, userId, tourId, version));
  } catch {
    // ignore
  }
}
