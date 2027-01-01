"use client";

import { useState } from "react";
import { achievements } from "@/content/achievements";
import { achievedAt } from "@/lib/progress";
import { localDay } from "@/lib/share";
import type { TaskDefinition } from "@/lib/types";
import { AchievementDialog, type Celebration } from "./AchievementDialog";
import { Badge } from "./Badge";
import { useProgress } from "./use-progress";

const ROW = "flex w-full items-center gap-3 rounded-xl border p-3 text-left";

/** The four tasks and the special badge. An earned badge can be opened and shared again. */
export function TaskBadges({ tasks }: { tasks: Pick<TaskDefinition, "id" | "title" | "marks">[] }) {
  const progress = useProgress();
  const [open, setOpen] = useState<Celebration | null>(null);

  return (
    <>
      <ol className="mt-4 space-y-2.5">
        {achievements.map((achievement) => {
          const task = tasks.find(({ id }) => id === achievement.task);
          const earned = progress && achievedAt(progress, achievement.task);
          const content = (
            <>
              <Badge id={achievement.id} size={56} locked={!earned} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">
                  {task ? `${task.id}. ${task.title}` : "Special badge"}
                </span>
                <span className="mt-0.5 block text-[12px] leading-snug text-text-muted">
                  {achievement.badge}
                  {!task && ", for all four tasks"}
                </span>
              </span>
              <span className="shrink-0 text-right text-[11px] font-medium text-text-subtle">
                {task && <span className="block tabular-nums">{task.marks} marks</span>}
                {earned && <span className="mt-0.5 block text-[12px] font-bold text-brand">View badge</span>}
              </span>
            </>
          );
          return (
            <li key={achievement.id}>
              {earned ? (
                <button
                  type="button"
                  aria-label={`View the ${achievement.badge} badge`}
                  className={`${ROW} border-border bg-surface transition-colors hover:border-border-strong hover:bg-surface-hover`}
                  onClick={() => setOpen({ achievement, details: { name: progress.name, day: localDay(earned) } })}
                >
                  {content}
                </button>
              ) : (
                <div className={`${ROW} border-dashed border-border`}>{content}</div>
              )}
            </li>
          );
        })}
      </ol>
      {open && <AchievementDialog celebration={open} onClose={() => setOpen(null)} />}
    </>
  );
}
