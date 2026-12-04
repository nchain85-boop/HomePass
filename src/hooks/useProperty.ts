import { useCallback, useEffect, useRef, useState } from 'react';
import { loadProperty, saveProperty } from '../lib/storage';
import type { Property } from '../types/property';

export type Recipe = (draft: Property) => void;

/**
 * Single source of truth for the property passport.
 * `update` takes a mutating recipe applied to a deep clone, and every change
 * is auto-saved to localStorage (debounced).
 */
export function useProperty() {
  const [property, setProperty] = useState<Property>(() => loadProperty());
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const first = useRef(true);

  const update = useCallback((recipe: Recipe) => {
    setProperty((prev) => {
      const next = structuredClone(prev);
      recipe(next);
      next.updatedAt = new Date().toISOString();
      return next;
    });
  }, []);

  const replace = useCallback((next: Property) => setProperty(next), []);

  useEffect(() => {
    const delay = first.current ? 0 : 300;
    first.current = false;
    const timer = window.setTimeout(() => {
      const ok = saveProperty(property);
      setSaveFailed(!ok);
      if (ok) setSavedAt(new Date());
    }, delay);
    return () => window.clearTimeout(timer);
  }, [property]);

  return { property, update, replace, savedAt, saveFailed };
}
