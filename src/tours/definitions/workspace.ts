import type { TourDefinition } from '../types';

export const dashboardTour: TourDefinition = {
  id: 'dashboard',
  group: 'Getting started',
  version: 2,
  title: 'Dashboard',
  description: 'Your leads, spend and approvals at a glance.',
  startRoute: '/dashboard',
  steps: [
    {
      id: 'kpis',
      route: '/dashboard',
      selector: '[data-tour="dashboard-kpis"]',
      title: 'Key numbers',
      description: 'Leads, site visits, ad spend and approvals at a glance.',
      side: 'bottom',
    },
    {
      id: 'catalog',
      route: '/dashboard',
      selector: '[data-tour="dashboard-catalog"]',
      title: 'Your properties',
      description: 'See your developments or add a new one.',
      side: 'bottom',
    },
    {
      id: 'charts',
      route: '/dashboard',
      selector: '[data-tour="dashboard-charts"]',
      title: 'Trends',
      description: 'See how leads change and where they come from.',
      side: 'top',
    },
    {
      id: 'pipeline',
      route: '/dashboard',
      selector: '[data-tour="dashboard-pipeline"]',
      title: 'Pipeline',
      description: 'Follow leads through each stage.',
      side: 'top',
    },
  ],
};

export const navigationTour: TourDefinition = {
  id: 'navigation',
  group: 'Getting started',
  version: 2,
  title: 'Top bar and help',
  description: 'The menu button, your workspace, notifications and help.',
  startRoute: '/dashboard',
  steps: [
    {
      id: 'collapse',
      route: '/dashboard',
      desktopOnly: true,
      selector: 'button[title="Collapse sidebar"], button[title="Expand sidebar"]',
      title: 'Menu size',
      description: 'Shrink the menu to icons for more room.',
      side: 'right',
    },
    {
      id: 'workspace',
      route: '/dashboard',
      selector: 'header .MuiChip-root',
      title: 'Workspace',
      description: 'The organization you are working in.',
      side: 'bottom',
    },
    {
      id: 'notifications',
      route: '/dashboard',
      selector: 'header a[href="/notifications"]',
      title: 'Notifications',
      description: 'New leads and approvals arrive here.',
      side: 'bottom',
    },
    {
      id: 'help',
      route: '/dashboard',
      selector: '[data-tour="help-button"]',
      title: 'Guides',
      description: 'Replay any guide from this menu.',
      side: 'bottom',
    },
  ],
};
