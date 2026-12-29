"use client";

import Link from "next/link";
import { ASSIGNMENT_PATH, taskPath } from "@/lib/paths";
import { currentTask, hasStarted } from "@/lib/progress";
import { Arrow } from "./Arrow";
import { useProgress } from "./use-progress";

/** The one next step: read the instructions, open the current task, or see the result. */
export function StartLink({ from }: { from: "overview" | "instructions" }) {
  const progress = useProgress();
  const next = progress ? currentTask(progress) : 1;
  const started = progress !== null && hasStarted(progress);

  let href = next ? taskPath(next) : `${ASSIGNMENT_PATH}/complete`;
  let label = next ? `Continue with Task ${next}` : "See your result";
  if (!started) {
    label = from === "overview" ? "Start Assignment" : "Start Task 1";
    if (from === "overview") href = `${ASSIGNMENT_PATH}/instructions`;
  }

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <Link href={href} className="group btn btn-primary btn-large">
        {label}
        <Arrow />
      </Link>
      {started && from === "overview" && (
        <Link href={`${ASSIGNMENT_PATH}/instructions`} className="link">
          Read the instructions again
        </Link>
      )}
    </div>
  );
}
