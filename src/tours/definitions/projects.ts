import { roleCan } from '../roles';
import { FIRST_PROJECT_ROUTE, type TourDefinition } from '../types';

export const projectsTour: TourDefinition = {
  id: 'projects',
  group: 'Projects and media',
  version: 2,
  title: 'Property catalog',
  description: 'Find, filter and open your developments.',
  startRoute: '/projects',
  steps: [
    {
      id: 'header',
      route: '/projects',
      selector: '#main-content h1',
      title: 'Catalog',
      description: 'Every development you market, with its status.',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'search',
      route: '/projects',
      selector: '#main-content input',
      title: 'Search',
      description: 'Find a project by name or place.',
      side: 'bottom',
    },
    {
      id: 'filters',
      route: '/projects',
      selector: 'button::text(All Types)',
      title: 'Filters',
      description: 'Narrow the list by type and status.',
      side: 'bottom',
    },
    {
      id: 'add',
      route: '/projects',
      selector: 'button::text(Add Development)',
      permission: 'create:project',
      title: 'Add property',
      description: 'Start a new development here.',
      side: 'left',
    },
  ],
};

export const addPropertyTour: TourDefinition = {
  id: 'add-property',
  group: 'Projects and media',
  version: 2,
  title: 'Add a property',
  description: 'What to fill in when you create a development.',
  permission: 'create:project',
  startRoute: '/projects/new',
  steps: [
    {
      id: 'form',
      route: '/projects/new',
      selector: '#main-content h1',
      title: 'New property',
      description: 'Four sections. Nothing is saved until you press save.',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'identity',
      route: '/projects/new',
      selector: 'h3::text(Identity & Classification)',
      title: 'Name and type',
      description: 'Use the real marketing name of the project.',
      side: 'bottom',
    },
    {
      id: 'location',
      route: '/projects/new',
      selector: 'h3::text(Location & Postal Address)',
      title: 'Location',
      description: 'Enter the address exactly; your marketing uses it.',
      side: 'bottom',
    },
    {
      id: 'rera',
      route: '/projects/new',
      selector: 'h3::text(RERA Registration)',
      title: 'RERA number',
      description: 'Enter the real number if there is one. Never guess.',
      side: 'bottom',
    },
    {
      id: 'finish',
      route: '/projects/new',
      selector: 'button::text(Finish & Mark as Ready)',
      title: 'Finish',
      description: 'Mark the project ready when all sections are done.',
      side: 'left',
    },
  ],
};

export const mediaTour: TourDefinition = {
  id: 'media-library',
  group: 'Projects and media',
  version: 2,
  title: 'Media Library',
  description: 'Upload and organize photos, videos and logos.',
  startRoute: '/assets',
  steps: [
    {
      id: 'header',
      route: '/assets',
      selector: '#main-content h1',
      title: 'Media Library',
      description: 'All your property photos, videos and brand files.',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'upload',
      route: '/assets',
      selector: 'button::text(Upload Media)',
      title: 'Upload',
      description: 'Add real property photos and videos here.',
      side: 'left',
    },
    {
      id: 'filters',
      route: '/assets',
      selector: '#main-content input',
      title: 'Search',
      description: 'Find files by name or narrow by type.',
      side: 'bottom',
    },
  ],
};

const countFromPage = (): number | null => {
  const raw = document.querySelector<HTMLElement>('[data-tour="projects-count"]')?.dataset.count;
  const n = raw === undefined ? NaN : Number(raw);
  return Number.isFinite(n) ? n : null;
};

/**
 * Detailed, optional walkthrough of the catalog and one project's page. Every step only explains.
 * The details steps open the first existing project to look at it; nothing is created, edited or saved.
 */
export const projectCatalogTour: TourDefinition = {
  id: 'project-catalog',
  group: 'Projects and media',
  version: 2,
  title: 'Project Catalog',
  description: 'Properties, project pages and units.',
  startRoute: '/projects',
  steps: [
    {
      id: 'catalog',
      route: '/projects',
      // waits until the page has loaded its properties, so the number below is the real one
      selector: '[data-tour="projects-count"][data-ready="true"]',
      title: 'Your catalog',
      description: 'Each property is one development you market.',
      describe: () => {
        const n = countFromPage();
        if (n === null) return undefined;
        const have = n === 0 ? 'You have no properties yet.' : n === 1 ? 'You have 1 property.' : `You have ${n} properties.`;
        return `${have} Each one is a development you market.`;
      },
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'card',
      route: '/projects',
      selector: '[data-tour="project-card"]',
      needsProject: true,
      title: 'Project card',
      description: 'Cover photo, name, type and status in one card.',
      side: 'right',
      align: 'start',
    },
    {
      id: 'add',
      route: '/projects',
      selector: 'button::text(Add Development)',
      // platform admins are not a role in rbac.ts, so they are allowed explicitly
      when: (ctx) => ctx.isPlatformAdmin || roleCan(ctx.role, 'create:project'),
      title: 'Add property',
      description: 'Start a new development here.',
      side: 'left',
    },
    {
      id: 'details',
      route: FIRST_PROJECT_ROUTE,
      selector: '[data-tour="project-sections"]',
      needsProject: true,
      title: 'Project page',
      description: 'Location, price, units, amenities and photos live in these sections.',
      side: 'right',
      align: 'start',
    },
    {
      id: 'units',
      route: FIRST_PROJECT_ROUTE,
      selector: 'button::text(Unit & Tower Inventory)',
      needsProject: true,
      title: 'Units',
      description: 'Mark each unit Available, Blocked or Sold.',
      side: 'bottom',
      align: 'start',
    },
  ],
};
