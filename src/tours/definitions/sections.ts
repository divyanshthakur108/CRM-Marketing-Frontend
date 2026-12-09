import { roleCan } from '../roles';
import type { TourDefinition } from '../types';

/**
 * Optional section guides. They never start by themselves: a person picks them from the Guide button or the
 * ? menu. Every step only explains. Dashboard, Property catalog, Leads, Creation Studio, Approvals, Publishing
 * and Media Library have their guides in their own files; Campaigns and Settings live here.
 */

export const campaignsTour: TourDefinition = {
  id: 'campaigns',
  group: 'Marketing',
  version: 2,
  title: 'Campaigns',
  description: 'Follow your Meta ad campaigns.',
  startRoute: '/campaigns',
  // Platform admins are not a role in rbac.ts, so they are allowed explicitly.
  when: (ctx) => ctx.isPlatformAdmin || roleCan(ctx.role, 'publish:campaign'),
  steps: [
    {
      id: 'header',
      route: '/campaigns',
      selector: '#main-content h1',
      title: 'Campaigns',
      description: 'Every campaign for your properties, with its status.',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'kpis',
      route: '/campaigns',
      selector: '[data-tour="campaigns-kpis"]',
      title: 'Key numbers',
      description: 'Spend, leads, live ads and anything stuck.',
      side: 'bottom',
    },
    {
      id: 'filters',
      route: '/campaigns',
      selector: '[data-tour="campaigns-filters"]',
      title: 'Find one',
      description: 'Search, or show only active or paused campaigns.',
      side: 'bottom',
    },
  ],
};

export const settingsTour: TourDefinition = {
  id: 'settings',
  group: 'Account',
  version: 2,
  title: 'Settings',
  description: 'Your profile and organization details.',
  startRoute: '/settings',
  steps: [
    {
      id: 'header',
      route: '/settings',
      selector: '#main-content h1',
      title: 'Settings',
      description: 'Your account and organization live here.',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'profile',
      route: '/settings',
      selector: '#main-content h2',
      title: 'Profile',
      description: 'Your name and role. Log out or change your password.',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'organization',
      route: '/settings',
      selector: 'h3::text(Tenant Organization Profile)',
      title: 'Organization',
      description: 'Name and contact email. Press Save Settings to keep changes.',
      side: 'bottom',
    },
  ],
};
