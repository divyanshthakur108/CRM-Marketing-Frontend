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
  /** Extra tip shown only on phones and tablets (below 1024 px). */
  mobileHint?: string;
  side?: Side;
  align?: Align;
  /** Only users whose role may do this action see the step. */
  permission?: Action;
  platformAdminOnly?: boolean;
  /** The target does not exist on phones and tablets: skip the step there without waiting. */
  desktopOnly?: boolean;
  /** Extra check for a step (for example a feature flag). */
  when?: (ctx: TourContext) => boolean;
  /**
   * Text worked out when the step is about to show, for facts that only the page knows
   * (for example how many properties are loaded). Returning nothing keeps `description`.
   */
  describe?: () => string | undefined;
  /**
   * The step needs an existing project. Use route `FIRST_PROJECT_ROUTE` to open the first one (read-only).
   * With no projects the step is left out and `noteIfSkipped` is shown on the next step instead.
   */
  needsProject?: boolean;
  noteIfSkipped?: string;
  /** Small label above the title instead of the tour name (for example "SALES · 2 of 3"). */
  eyebrow?: string;
  /** Small labelled chips under the text, written as "Name · short note". */
  chips?: string[];
  /** Runs before the step looks for its element (for example open the phone menu). */
  prepare?: () => void | Promise<void>;
  /** Runs once the element is found, before it is highlighted (for example scroll it into view). */
  reveal?: (el: HTMLElement) => void | Promise<void>;
  /** A second, optional button inside the step. Pressing it ends this tour and starts another one. */
  secondaryAction?: { label: string; tourId: string };
}

/** Placeholder route: the details page of the first project in the catalog. */
export const FIRST_PROJECT_ROUTE = '/projects/:first';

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
  /** Steps worked out when the tour starts (for example from the real menu). Replaces `steps` when set. */
  buildSteps?: (ctx: TourContext) => TourStep[];
  /** Runs when the tour ends for any reason (for example close the phone menu it opened). */
  onClose?: () => void;
  /** Hide the tour from the menu for some users. */
  when?: (ctx: TourContext) => boolean;
}

export type TourStatus = 'completed' | 'skipped';

export interface TourRecord {
  status: TourStatus;
  version: number;
  at: string;
}
