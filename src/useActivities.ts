import { useEffect, useMemo, useState } from "react";
import type { Activity, ActivityMode } from "./types";
import { STARTER_ACTIVITIES } from "./starterContent";

const STORAGE_KEY = "buildit:activities:v1";

function loadFromStorage(): Activity[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed as Activity[];
  } catch {
    return null;
  }
}

export function useActivities() {
  const [activities, setActivities] = useState<Activity[]>(() => {
    const stored = loadFromStorage();
    return stored ?? STARTER_ACTIVITIES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
    } catch {
      // localStorage may be disabled — failures are non-fatal in demo mode.
    }
  }, [activities]);

  const byMode = useMemo(() => {
    return {
      math: activities.filter((a) => a.mode === "math"),
      english: activities.filter((a) => a.mode === "english"),
    };
  }, [activities]);

  const upsert = (a: Activity) => {
    setActivities((prev) => {
      const idx = prev.findIndex((x) => x.id === a.id);
      if (idx === -1) return [...prev, a];
      const next = [...prev];
      next[idx] = a;
      return next;
    });
  };

  const remove = (id: string) => {
    setActivities((prev) => prev.filter((a) => a.id !== id));
  };

  const resetToStarter = () => setActivities(STARTER_ACTIVITIES);

  const getForMode = (mode: ActivityMode) =>
    activities.filter((a) => a.mode === mode);

  return { activities, byMode, upsert, remove, resetToStarter, getForMode };
}
