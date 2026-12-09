import { getVisibleNavGroups } from '../../components/layout/navConfig';
import { MOBILE_BREAKPOINT } from '../steps';
import type { TourDefinition, TourStep } from '../types';

/** One short sentence per menu group, by its name. */
const GROUP_TEXT: Record<string, string> = {
  Overview: 'Your home base and alerts.',
  Marketing: 'Create, approve and publish content.',
  Sales: 'Follow buyers from first chat to visit.',
  Library: 'Your properties and their media.',
  Workspace: 'Your brand, budget and team.',
};

/** Three to five words per menu item, by its address. An item added later without a line still gets a chip. */
const ITEM_NOTE: Record<string, string> = {
  '/dashboard': 'daily overview',
  '/dashboard/analytics': 'what brings leads',
  '/notifications': 'alerts and messages',
  '/studio': 'make images and reels',
  '/captions': 'write post copy',
  '/plan-review': 'check campaign plans',
  '/approvals': 'approve before publishing',
  '/campaigns': 'run Meta ads',
  '/publishing': 'see what went out',
  '/connections': 'link Facebook and Instagram',
  '/leads': 'follow up buyers',
  '/whatsapp': 'chat with buyers',
  '/appointments': 'site visit schedule',
  '/projects': 'your properties',
  '/assets': 'photos and videos',
  '/branding': 'logo and colours',
  '/audience': 'who ads reach',
  '/budget': 'ad spend limits',
  '/team': 'people and roles',
  '/settings': 'account and organization',
};

const DESKTOP_NAV = 'nav[aria-label="Sidebar Primary Navigation"]';
const PHONE_NAV = 'nav[aria-label="Mobile Grouped Navigation"]';
const MORE_BUTTON = 'button[aria-label="More navigation options"]';
const CLOSE_BUTTON = 'button[aria-label="Close navigation"]';

const isPhone = () => window.innerWidth < MOBILE_BREAKPOINT;
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** On a phone the full menu sits behind "More". Open it before the step looks for its group. */
async function openMoreMenu(): Promise<void> {
  if (!isPhone()) return;
  const more = document.querySelector<HTMLElement>(MORE_BUTTON);
  if (!more || more.getAttribute('aria-expanded') === 'true') return;
  more.click();
  await wait(450); // the drawer slides in
}

/** The tour opened the phone menu, so it closes it again when it ends. */
function closeMoreMenu(): void {
  if (!isPhone()) return;
  const more = document.querySelector<HTMLElement>(MORE_BUTTON);
  if (more?.getAttribute('aria-expanded') !== 'true') return;
  document.querySelector<HTMLElement>(CLOSE_BUTTON)?.click();
}

/** Scroll the menu list (not the page) until the group is fully in view. Instant, so nothing is still moving. */
async function scrollGroupIntoView(el: HTMLElement): Promise<void> {
  const nav = el.closest('nav');
  if (!nav) return;
  const box = nav.getBoundingClientRect();
  const group = el.getBoundingClientRect();
  if (group.top >= box.top + 4 && group.bottom <= box.bottom - 4) return;
  nav.scrollTo({ top: nav.scrollTop + (group.top - box.top) - Math.max((box.height - group.height) / 2, 0), behavior: 'auto' });
  await new Promise<void>((resolve) => window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve())));
}

/**
 * One step per menu group (Overview, Marketing, Sales, Library, Workspace), built from the same config the
 * sidebar draws, so it only holds the groups and items this user can see. The whole group is highlighted and
 * its items are listed as chips. Steps only explain: they never open a page. The admin-only Platform group
 * is left out so the tour stays at five steps.
 */
export const menuTour: TourDefinition = {
  id: 'menu',
  group: 'Getting started',
  version: 2,
  title: 'Menu',
  description: 'Each menu group and what is inside it.',
  // the menu is on every page, so this tour never changes the page
  startRoute: '',
  steps: [],
  onClose: closeMoreMenu,
  buildSteps: (ctx) =>
    getVisibleNavGroups({ role: ctx.role, isPlatformAdmin: ctx.isPlatformAdmin })
      .filter((group) => group.label in GROUP_TEXT)
      .map((group): TourStep => ({
        id: `menu-${group.label}`,
        selector: `${DESKTOP_NAV} [data-tour-group="${group.label}"]`,
        mobileSelector: `${PHONE_NAV} [data-tour-group="${group.label}"]`,
        title: group.label,
        description: GROUP_TEXT[group.label],
        chips: group.items.map((item) => `${item.name} · ${ITEM_NOTE[item.href] ?? 'open page'}`),
        side: 'right',
        align: 'center',
        prepare: openMoreMenu,
        reveal: scrollGroupIntoView,
      })),
};
