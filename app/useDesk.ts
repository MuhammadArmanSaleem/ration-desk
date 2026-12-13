"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createRationDesk, type RationDesk } from "@/lib/ration-desk";

/**
 * Loads the desk from the shared database API and saves it after every action.
 * The rules file knows nothing about storage.
 */
export function useDesk() {
  const deskRef = useRef<RationDesk | null>(null);
  const [ready, setReady] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/desk", { cache: "no-store" });
        const json = await res.json();
        if (!cancelled && res.ok && json?.ok) {
          deskRef.current = createRationDesk(json.data);
        } else if (!cancelled) {
          deskRef.current = createRationDesk();
        }
      } catch {
        if (!cancelled) {
          deskRef.current = createRationDesk();
        }
      } finally {
        if (!cancelled) {
          setReady(true);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const save = useCallback(() => {
    const desk = deskRef.current;
    if (!desk) return;
    setVersion((current) => current + 1);
    void fetch("/api/desk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(desk.getData()),
    }).catch(() => {
      // Network error; UI remains responsive for the current session.
    });
  }, []);

  return { desk: deskRef.current, ready, save, version };
}
