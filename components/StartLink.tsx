"use client";

import { ArrowRight, Play } from "lucide-react";
import Link from "next/link";
import { ASSIGNMENT_PATH, taskPath } from "@/lib/paths";
import { currentTask, hasStarted } from "@/lib/progress";
import { LINK, PRIMARY } from "./ui";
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
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      {started && from === "overview" && (
        <Link href={`${ASSIGNMENT_PATH}/instructions`} className={`text-[13px] ${LINK}`}>
          Read the instructions again
        </Link>
      )}
      <Link href={href} className={`${PRIMARY} hover:-translate-y-0.5`}>
        <Play aria-hidden className="h-4 w-4 fill-current" />
        {label}
        <ArrowRight aria-hidden className="h-4 w-4 transition group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}
