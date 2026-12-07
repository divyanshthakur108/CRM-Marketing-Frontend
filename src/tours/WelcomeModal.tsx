import * as Dialog from '@radix-ui/react-dialog';
import { Compass, FolderKanban, Megaphone, Sparkles, X } from 'lucide-react';

interface WelcomeModalProps {
  open: boolean;
  /** First name of the signed-in user, if known. */
  firstName?: string;
  /** Hide the tour button when this user has no tour to start. */
  canStartTour: boolean;
  onStartTour: () => void;
  onExplore: () => void;
}

const HIGHLIGHTS = [
  {
    icon: FolderKanban,
    title: 'Projects and media',
    text: 'Keep every property, its units, photos and videos in one organized place.',
  },
  {
    icon: Sparkles,
    title: 'Creative tools',
    text: 'Create posts, write captions and prepare marketing content for your projects.',
  },
  {
    icon: Megaphone,
    title: 'Approvals, publishing and leads',
    text: 'Review content before it goes out, then follow the leads it brings in.',
  },
];

/** Shown once to a new user. Closing it in any way counts as "explore on my own". */
export function WelcomeModal({ open, firstName, canStartTour, onStartTour, onExplore }: WelcomeModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onExplore()}>
      <Dialog.Portal>
        <Dialog.Overlay className="rc-welcome-overlay" />
        <Dialog.Content className="rc-welcome" aria-describedby="rc-welcome-desc">
          <Dialog.Close className="rc-welcome-close" aria-label="Close welcome message">
            <X size={18} />
          </Dialog.Close>

          <div className="rc-welcome-badge" aria-hidden="true">
            <Compass size={28} />
          </div>

          <Dialog.Title className="rc-welcome-title">
            {firstName ? `Welcome to RealCRM, ${firstName}` : 'Welcome to RealCRM'}
          </Dialog.Title>
          <Dialog.Description id="rc-welcome-desc" className="rc-welcome-text">
            Your workspace for marketing and selling real estate projects. Take a two-minute tour, or look around on
            your own. You can open the tour again any time from the Help button in the top bar.
          </Dialog.Description>

          <ul className="rc-welcome-list">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <span className="rc-welcome-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="rc-welcome-actions">
            <button type="button" className="rc-welcome-secondary" onClick={onExplore}>
              Explore on my own
            </button>
            {canStartTour && (
              <button type="button" className="rc-welcome-primary" onClick={onStartTour} autoFocus>
                Start Product Tour
              </button>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
