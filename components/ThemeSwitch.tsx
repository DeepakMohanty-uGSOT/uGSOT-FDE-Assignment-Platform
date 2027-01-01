"use client";

import { Moon, Sun } from "lucide-react";
import { useLayoutEffect } from "react";
import { applyTheme, switchTheme } from "@/lib/theme";

/** The switch of the campus menu. It names the look a click leads to. */
export function ThemeSwitch() {
  // React removes the attribute once while developing, so it is set again.
  useLayoutEffect(applyTheme, []);

  return (
    <button
      type="button"
      onClick={switchTheme}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-[12.5px] font-semibold text-text-muted transition hover:bg-surface-hover hover:text-text"
    >
      <Sun aria-hidden className="hidden h-4 w-4 dark:block" />
      <Moon aria-hidden className="h-4 w-4 dark:hidden" />
      <span className="hidden dark:inline">Light</span>
      <span className="dark:hidden">Dark</span>
      <span className="sr-only">theme</span>
    </button>
  );
}
