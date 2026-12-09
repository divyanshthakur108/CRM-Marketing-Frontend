import { Check, CircleHelp } from 'lucide-react';
import { useTours } from './tourContext';

/**
 * Small "Guide" button for a page header. Starts that page's walkthrough, also after it was finished or
 * skipped. It is hidden when this user's role is not offered the walkthrough.
 * "Viewed" is shown once the walkthrough was completed (saved per client and user in localStorage).
 */
export function GuideButton({ tourId, className = '' }: { tourId: string; className?: string }) {
  const { tours, startTour, getRecord, activeTourId } = useTours();
  if (!tours.some((tour) => tour.id === tourId)) return null;
  const viewed = getRecord(tourId)?.status === 'completed';

  return (
    <button
      type="button"
      onClick={() => startTour(tourId)}
      disabled={activeTourId === tourId}
      data-tour="guide-button"
      aria-label={viewed ? 'Guide for this page, viewed. Start again' : 'Guide for this page'}
      className={`inline-flex items-center gap-1.5 rounded-full border border-app-border bg-white px-2.5 py-1 text-xs font-semibold text-ink-muted shadow-xs transition-colors hover:bg-app-surface-muted hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary disabled:cursor-default disabled:opacity-60 cursor-pointer ${className}`}
    >
      <CircleHelp className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Guide</span>
      {viewed && (
        <span className="inline-flex items-center gap-0.5 text-feedback-success">
          <Check className="h-3 w-3" aria-hidden="true" />
          Viewed
        </span>
      )}
    </button>
  );
}
