'use client';

import { useEffect } from 'react';

/**
 * Sets `<html data-hydrated="true">` once React has hydrated the page.
 *
 * E2E tests wait for it before typing: an input filled before hydration can
 * lose or mangle the typed value. Part of the E2E selector contract.
 */
export function HydrationMarker() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = 'true';
  }, []);
  return null;
}
