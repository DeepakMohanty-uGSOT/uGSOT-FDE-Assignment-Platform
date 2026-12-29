"use client";

import { useState } from "react";
import { achievements } from "@/content/achievements";
import { achievedAt } from "@/lib/progress";
import { localDay } from "@/lib/share";
import type { TaskDefinition } from "@/lib/types";
import { AchievementDialog, type Celebration } from "./AchievementDialog";
import { Badge } from "./Badge";
import { useProgress } from "./use-progress";

/** The four tasks and the special badge. An earned badge can be opened and shared again. */
export function TaskBadges({ tasks }: { tasks: Pick<TaskDefinition, "id" | "title" | "marks">[] }) {
  const progress = useProgress();
  const [open, setOpen] = useState<Celebration | null>(null);

  return (
    <>
      <ol className="mt-5">
        {achievements.map((achievement) => {
          const task = tasks.find(({ id }) => id === achievement.task);
          const earned = progress && achievedAt(progress, achievement.task);
          return (
            <li key={achievement.id} className="flex items-center gap-4 border-t border-line py-3.5">
              <Badge id={achievement.id} size={60} locked={!earned} />
              <div className="min-w-0 flex-1">
                <p className="leading-snug font-semibold tracking-[-0.01em]">
                  {task ? `${task.id}. ${task.title}` : "Special badge"}
                </p>
                <p className="mt-0.5 text-sm text-body">
                  {achievement.badge}
                  {!task && ", for all four tasks"}
                </p>
              </div>
              <div className="shrink-0 text-right text-sm text-body">
                {task && <p>{task.marks} marks</p>}
                {earned && (
                  <button
                    type="button"
                    className="link"
                    aria-label={`View the ${achievement.badge} badge`}
                    onClick={() => setOpen({ achievement, details: { name: progress.name, day: localDay(earned) } })}
                  >
                    View badge
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {open && <AchievementDialog celebration={open} onClose={() => setOpen(null)} />}
    </>
  );
}
