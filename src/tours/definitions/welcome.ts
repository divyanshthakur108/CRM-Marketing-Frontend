import type { TourDefinition } from '../types';

const sidebarNav = 'nav[aria-label="Sidebar Primary Navigation"]';
const mobileNav = 'nav[aria-label="Mobile Navigation Bar"]';

/**
 * Four-step tour that starts by itself the first time someone reaches the dashboard (see TourProvider).
 * All steps are on the dashboard, so it never changes page or data. Longer guides are one button away.
 */
export const welcomeTour: TourDefinition = {
  id: 'welcome-tour',
  group: 'Getting started',
  version: 2,
  title: 'Welcome tour',
  description: 'A quick look at the menu, your numbers, your properties and help.',
  startRoute: '/dashboard',
  steps: [
    {
      id: 'menu',
      route: '/dashboard',
      selector: sidebarNav,
      mobileSelector: mobileNav,
      title: 'Welcome to RealCRM',
      description: 'Everything you need, grouped by job.',
      // said once, on the first step only
      nextHint: 'This tour never changes your data.',
      mobileHint: 'Tap More for the full menu.',
      secondaryAction: { label: 'Learn about the menu →', tourId: 'menu' },
      side: 'right',
      align: 'start',
    },
    {
      id: 'kpis',
      route: '/dashboard',
      selector: '[data-tour="dashboard-kpis"]',
      title: 'Key numbers',
      description: 'Your key numbers at a glance.',
      side: 'bottom',
    },
    {
      id: 'catalog',
      route: '/dashboard',
      selector: '[data-tour="dashboard-catalog"]',
      title: 'Property Catalog',
      description: 'Your projects live here. Start with Add Property.',
      side: 'bottom',
    },
    {
      id: 'help',
      route: '/dashboard',
      selector: '[data-tour="help-button"]',
      title: 'Guides',
      description: 'Stuck? Start a guide for any page here.',
      side: 'bottom',
    },
  ],
};
