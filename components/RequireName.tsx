"use client";

import { NameForm } from "./NameForm";
import { useProgress } from "./use-progress";

/** Asks for a name in place when someone opens an assignment page directly. */
export function RequireName({ children }: { children: React.ReactNode }) {
  const progress = useProgress();
  if (progress && !progress.name) {
    return (
      <main className="hero-lines flex-1 px-5 py-16">
        <div className="panel mx-auto max-w-md p-8 shadow-[0_18px_40px_-30px_rgb(5_5_5/0.45)]">
          <h1 className="title-section mb-5">
            Before <span className="text-accent">you start</span>
          </h1>
          <NameForm action="Continue" />
        </div>
      </main>
    );
  }
  // The page keeps its layout while hidden, so nothing shifts when it appears.
  return <div className={`flex flex-1 flex-col ${progress ? "" : "invisible"}`}>{children}</div>;
}
