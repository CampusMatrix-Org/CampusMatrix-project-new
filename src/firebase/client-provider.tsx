'use client';

import { FirebaseProvider } from './provider';

/**
 * This is a client-side only wrapper for the FirebaseProvider.
 * It ensures that the Firebase context is only initialized and used in the browser.
 */
export function FirebaseClientProvider({ children }: { children: React.ReactNode }) {
  return <FirebaseProvider>{children}</FirebaseProvider>;
}
