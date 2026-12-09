'use client';
// The founder's numbers for the React pages: a hook over lib/workbench.ts, which holds the store itself.
import { startTransition, useEffect, useState } from 'react';
import { SERVER_STATE, snapshot, subscribe, type Workbench } from './workbench.ts';

export { loadSample, setCurrency, setNumber, startBlank, type NumberField, type Workbench } from './workbench.ts';

/**
 * The founder's numbers. The first render (on the server, and while the page hydrates) uses the empty
 * profile, so the HTML matches. The catch-up to this browser's saved numbers is a transition: React spreads
 * that re-render over short tasks instead of one long one that would hold up a slow phone. Later changes
 * (typing in a field, another tab saving) apply at once.
 */
export function useWorkbench(): Workbench {
  const [s, setS] = useState<Workbench>(SERVER_STATE);
  useEffect(() => {
    startTransition(() => setS(snapshot()));
    return subscribe(() => setS(snapshot()));
  }, []);
  return s;
}

