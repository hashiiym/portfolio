'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ProjectWorld } from '@/types/project';

const STORAGE_KEY = 'portfolio_project_world';

function isValidWorld(value: string | null): value is ProjectWorld {
  return value === 'hardware' || value === 'software';
}

export function useSessionWorld(defaultWorld: ProjectWorld = 'hardware') {
  const [world, setWorldState] = useState<ProjectWorld>(defaultWorld);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (isValidWorld(saved) && saved !== defaultWorld) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setWorldState(saved);
      }
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  }, [defaultWorld]);

  const setWorld = useCallback((nextWorld: ProjectWorld) => {
    setWorldState(nextWorld);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, nextWorld);
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  }, []);

  return [world, setWorld] as const;
}
