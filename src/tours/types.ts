import type { Action } from '../lib/rbac';

/** Who is running the tour. Built from the signed-in session only. */
export interface TourContext {
  userId: string;
  organizationId: string;
  role: string;
  isPlatformAdmin: boolean;
  /** true below the 1024 px desktop layout */
  isMobile: boolean;
}

export type Side = 'top' | 'right' | 'bottom' | 'left';
export type Align = 'start' | 'center' | 'end';

export interface TourStep {
  id: string;
  /** Page the step belongs to (exact path). The engine navigates there when needed. */
  route?: string;
  /** CSS selector of the element to highlight on desktop. */
  selector?: string;
  /** Selector to use below 1024 px instead of `selector`. */
  mobileSelector?: string;
  title: string;
  description: string;
  /** Short hint on what to do next. Shown under the text. */
  nextHint?: string;
  side?: Side;
  align?: Align;
  /** Only users whose role may do this action see the step. */
  permission?: Action;
  platformAdminOnly?: boolean;
  /** The target does not exist on phones and tablets: skip the step there without waiting. */
  desktopOnly?: boolean;
  /** Extra check for a step (for example a feature flag). */
  when?: (ctx: TourContext) => boolean;
}

export interface TourDefinition {
  id: string;
  /** Heading in the Help menu. */
  group: string;
  /** Only users whose role may do this action see the tour. */
  permission?: Action;
  /** Raise when the steps change enough that people should see the tour again. */
  version: number;
  title: string;
  description: string;
  /** Page the tour starts on. */
  startRoute: string;
  steps: TourStep[];
  /** Hide the tour from the menu for some users. */
  when?: (ctx: TourContext) => boolean;
}

export type TourStatus = 'completed' | 'skipped';

export interface TourRecord {
  status: TourStatus;
  version: number;
  at: string;
}
