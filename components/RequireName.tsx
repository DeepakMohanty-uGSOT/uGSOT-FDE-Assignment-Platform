"use client";

import { NameForm } from "./NameForm";
import { CARD } from "./ui";
import { useProgress } from "./use-progress";

/** Asks for a name in place when someone opens an assignment page directly. */
export function RequireName({ children }: { children: React.ReactNode }) {
  const progress = useProgress();
  if (progress && !progress.name) {
    return (
      <main className="flex-1 px-4 pt-[8vh] pb-10">
        <section className={`${CARD} mx-auto max-w-md overflow-hidden shadow-card motion-safe:animate-fade-rise`}>
          <h1 className="border-b border-border px-5 py-4 text-base font-semibold">Before you start</h1>
          <NameForm action="Continue" />
        </section>
      </main>
    );
  }
  // The page keeps its layout while hidden, so nothing shifts when it appears.
  return <div className={`flex flex-1 flex-col ${progress ? "" : "invisible"}`}>{children}</div>;
}
