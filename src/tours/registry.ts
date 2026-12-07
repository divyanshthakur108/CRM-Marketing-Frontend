import { roleCan } from './roles';
import type { TourContext, TourDefinition } from './types';
import { platformOverviewTour } from './definitions/platformOverview';
import { dashboardTour, navigationTour } from './definitions/workspace';
import { projectsTour, addPropertyTour, mediaTour } from './definitions/projects';
import { creationStudioTour, captionStudioTour, planReviewTour } from './definitions/marketing';
import { approvalsTour, publishingTour, connectionsTour } from './definitions/publishing';
import { leadsTour, analyticsTour } from './definitions/sales';

/**
 * Add a new feature tour here: create a file in ./definitions and list it below.
 * Order = order in the Help menu.
 */
export const TOURS: TourDefinition[] = [
  platformOverviewTour,
  dashboardTour,
  navigationTour,
  projectsTour,
  addPropertyTour,
  mediaTour,
  creationStudioTour,
  captionStudioTour,
  planReviewTour,
  approvalsTour,
  publishingTour,
  connectionsTour,
  leadsTour,
  analyticsTour,
];

export function availableTours(ctx: Omit<TourContext, 'isMobile'>): TourDefinition[] {
  const full: TourContext = { ...ctx, isMobile: false };
  return TOURS.filter((tour) => (!tour.permission || roleCan(ctx.role, tour.permission)) && (!tour.when || tour.when(full)));
}

export const getTour = (id: string): TourDefinition | undefined => TOURS.find((tour) => tour.id === id);
