"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createRationDesk, type RationDesk } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

/**
 * Loads the desk from this browser and saves it after every action.
 * The rules file knows nothing about storage.
 */
export function useDesk() {
  const deskRef = useRef<RationDesk | null>(null);
  const [ready, setReady] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let saved: unknown;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      saved = raw ? JSON.parse(raw) : undefined;
    } catch {
      saved = undefined;
    }

    try {
      deskRef.current = createRationDesk(saved);
    } catch {
      deskRef.current = createRationDesk();
    }
    setReady(true);
  }, []);

  const save = useCallback(() => {
    const desk = deskRef.current;
    if (!desk) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    } catch {
      // If the browser refuses storage, the screen still works for this visit.
    }
    setVersion((current) => current + 1);
  }, []);

  return { desk: deskRef.current, ready, save, version };
}
