"use client";

import { useSyncExternalStore } from "react";
import { getProgress, subscribeProgress, type Progress } from "@/lib/progress";

/** Saved progress, or null while the page is still static HTML. */
export const useProgress = (): Progress | null =>
  useSyncExternalStore<Progress | null>(subscribeProgress, getProgress, () => null);
