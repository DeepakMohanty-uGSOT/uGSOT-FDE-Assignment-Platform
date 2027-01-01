"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";
import { Notice } from "@/components/Notice";
import { PRIMARY } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="p-4">
      <Notice
        icon={TriangleAlert}
        eyebrow="FDE Assignments"
        title="This page stopped working"
        text="Your saved code and progress are still in this browser. Try loading the page again."
      >
        <button type="button" className={PRIMARY} onClick={reset}>
          <RotateCcw aria-hidden className="h-4 w-4" />
          Try again
        </button>
      </Notice>
    </main>
  );
}
