import type { TourDefinition } from '../types';

/** A short tour of the whole workspace. Only points at things every signed-in user can see. */
export const platformOverviewTour: TourDefinition = {
  id: 'platform-overview',
  group: 'Getting started',
  version: 1,
  title: 'Workspace overview',
  description: 'A two-minute look at the navigation, your dashboard and where your projects and media live.',
  startRoute: '/dashboard',
  steps: [
    {
      id: 'welcome',
      route: '/dashboard',
      title: 'Welcome to RealCRM',
      description:
        'This short tour shows you around. You can press Next, go Back, or Skip at any time. Nothing in the tour changes your data.',
    },
    {
      id: 'navigation',
      route: '/dashboard',
      selector: 'nav[aria-label="Sidebar Primary Navigation"]',
      mobileSelector: 'nav[aria-label="Mobile Navigation Bar"]',
      title: 'Your navigation',
      description:
        'Everything is grouped here: Overview, Marketing, Sales and your Workspace. You only see the sections your role can use.',
      nextHint: 'On a phone, tap More to open the full menu.',
      side: 'right',
      align: 'start',
    },
    {
      id: 'dashboard-kpis',
      route: '/dashboard',
      selector: '[data-tour="dashboard-kpis"]',
      title: 'Your key numbers',
      description: 'These cards show your leads and results at a glance, for your organization only.',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'topbar',
      route: '/dashboard',
      selector: 'header',
      title: 'Where you are',
      description:
        'The top bar shows the page you are on, your active workspace and your notifications. The Help button opens this tour again.',
      side: 'bottom',
      align: 'center',
    },
    {
      id: 'projects',
      route: '/projects',
      selector: '#main-content',
      title: 'Your projects',
      description: 'Each property project lives here with its details, status and units.',
      nextHint: 'Open a project to edit its information.',
    },
    {
      id: 'media',
      route: '/assets',
      selector: '#main-content',
      title: 'Media Library',
      description: 'Photos, videos and logos for your projects are stored here, kept apart from other clients.',
      nextHint: 'Upload files here before you use them in your marketing.',
      align: 'center',
    },
    {
      id: 'done',
      route: '/dashboard',
      title: 'You are ready',
      description: 'You can replay this tour any time from the Help button in the top bar.',
    },
  ],
};
