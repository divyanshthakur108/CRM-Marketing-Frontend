export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as
  string | undefined;

/** True when a Google OAuth client ID is configured for this build. */
export const isGoogleSignInEnabled = Boolean(GOOGLE_CLIENT_ID);
