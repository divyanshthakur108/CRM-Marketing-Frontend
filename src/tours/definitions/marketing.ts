import type { TourDefinition } from '../types';

export const creationStudioTour: TourDefinition = {
  id: 'creation-studio',
  group: 'Marketing',
  version: 2,
  title: 'Creation Studio',
  description: 'Turn property photos into images and reels.',
  startRoute: '/studio',
  steps: [
    {
      id: 'header',
      route: '/studio',
      selector: '#main-content h1',
      title: 'Creation Studio',
      description: 'A guided flow from photos to finished images and reels.',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'steps',
      route: '/studio',
      selector: '[data-tour="studio-steps"]',
      title: 'Steps',
      description: 'Each step opens when the one before is done.',
      side: 'bottom',
    },
    {
      id: 'upload',
      route: '/studio',
      // The Step 1 card is always on screen; the "Upload Property Photos" panel heading only exists while Step 1 is open.
      selector: 'button::text(Step 1)',
      title: 'Real photos',
      description: 'Start by adding your own property photos.',
      side: 'bottom',
    },
    {
      id: 'reviews',
      route: '/studio',
      selector: 'button::text(Creative Reviews)',
      title: 'Reviews',
      description: 'Finished creatives wait here for approval.',
      side: 'bottom',
    },
  ],
};

export const captionStudioTour: TourDefinition = {
  id: 'caption-studio',
  group: 'Marketing',
  version: 2,
  title: 'Caption Studio',
  description: 'Write captions and hashtags for a property.',
  startRoute: '/captions',
  steps: [
    {
      id: 'header',
      route: '/captions',
      selector: '#main-content h1',
      title: 'Caption Studio',
      description: 'Choose a property, write a brief, then edit the result.',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'brief',
      route: '/captions',
      selector: 'h2::text(Campaign Brief)',
      title: 'Brief',
      description: 'Say what the post is about, in plain words.',
      side: 'bottom',
    },
    {
      id: 'generate',
      route: '/captions',
      selector: 'button::text(Generate Caption)',
      title: 'Generate',
      description: 'Creates a caption. It may use AI credits.',
      side: 'top',
    },
    {
      id: 'save',
      route: '/captions',
      selector: 'button::text(Save Caption)',
      title: 'Save',
      description: 'Save the caption to the project, or copy it.',
      side: 'top',
    },
  ],
};

export const planReviewTour: TourDefinition = {
  id: 'plan-review',
  group: 'Marketing',
  version: 2,
  title: 'Marketing plan review',
  description: 'Read a campaign plan and approve it.',
  startRoute: '/plan-review',
  steps: [
    {
      id: 'header',
      route: '/plan-review',
      selector: '#main-content h1',
      title: 'Plan review',
      description: 'Campaign plans prepared for you appear here.',
      side: 'bottom',
      align: 'start',
    },
    {
      id: 'deliverables',
      route: '/plan-review',
      selector: 'h3::text(Scheduled Deliverables)',
      title: 'What is planned',
      description: 'The posts and creatives, and when they go out.',
      side: 'bottom',
    },
    {
      id: 'decide',
      route: '/plan-review',
      selector: 'button::text(Approve Campaign Plan)',
      permission: 'approve:creative',
      title: 'Approve',
      description: 'Approve the plan, or send it back with notes.',
      side: 'top',
    },
  ],
};
