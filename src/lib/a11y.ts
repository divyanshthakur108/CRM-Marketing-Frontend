import type { KeyboardEvent, MouseEvent } from 'react';

/**
 * Props that make a non-button element (card, table row) keyboard-operable:
 * focusable, announced as a button, and activated with Enter or Space.
 * Key presses that bubble up from nested controls are ignored.
 */
export function clickable(handler: (e?: MouseEvent<HTMLElement>) => void) {
  return {
    role: 'button' as const,
    tabIndex: 0,
    onClick: handler,
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handler();
      }
    },
  };
}
