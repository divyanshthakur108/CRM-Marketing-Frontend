import type { TourDefinition } from '../types';

/** A short tour of the whole workspace. Only points at things every signed-in user can see. */
export const platformOverviewTour: TourDefinition = {
  id: 'platform-overview',
  group: 'Getting started',
  version: 2,
  title: 'Workspace overview',
  description: 'The menu, your numbers, your projects and your media.',
  startRoute: '/dashboard',
  steps: [
    {
      id: 'welcome',
      route: '/dashboard',
      title: 'Welcome',
      description: 'A quick look around. This tour never changes your data.',
    },
    {
      id: 'navigation',
      route: '/dashboard',
      selector: 'nav[aria-label="Sidebar Primary Navigation"]',
      mobileSelector: 'nav[aria-label="Mobile Navigation Bar"]',
      title: 'Menu',
      description: 'Pages are grouped by job.',
      mobileHint: 'Tap More for the full menu.',
      side: 'right',
      align: 'start',
    },
    {
      id: 'dashboard-kpis',
      route: '/dashboard',
      selector: '[data-tour="dashboard-kpis"]',
      title: 'Key numbers',
      description: 'Your leads and results at a glance.',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'projects',
      route: '/projects',
      selector: '#main-content',
      title: 'Projects',
      description: 'Each property lives here with its status and units.',
    },
    {
      id: 'media',
      route: '/assets',
      selector: '#main-content',
      title: 'Media Library',
      description: 'Photos, videos and logos for your projects.',
      align: 'center',
    },
  ],
};
