"use client";

import { completedCount, TASK_IDS } from "@/lib/progress";
import { Bar } from "./Bar";
import { useProgress } from "./use-progress";

/** How many tasks are done, with the next step beside it. */
export function ProgressRow({ children }: { children: React.ReactNode }) {
  const progress = useProgress();
  const done = progress ? completedCount(progress) : 0;
  const percent = (done / TASK_IDS.length) * 100;
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <div className="min-w-[180px] flex-1">
        <p className={`flex items-baseline justify-between text-[12.5px] ${progress ? "" : "invisible"}`}>
          <span className="font-bold text-text">
            {done} of {TASK_IDS.length} tasks done
          </span>
          <span className="text-text-subtle tabular-nums">{percent}%</span>
        </p>
        <Bar percent={percent} className="mt-1.5 h-2" />
      </div>
      {children}
    </div>
  );
}
