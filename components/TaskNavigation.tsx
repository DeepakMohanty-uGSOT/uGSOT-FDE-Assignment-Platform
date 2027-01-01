import { CircleCheck, Lock } from "lucide-react";
import Link from "next/link";
import { taskPath } from "@/lib/paths";
import { isComplete, isUnlocked, type Progress } from "@/lib/progress";
import type { TaskDefinition, TaskId } from "@/lib/types";

export type NavigationItem = Pick<TaskDefinition, "id" | "shortTitle">;

const PILL = "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-bold whitespace-nowrap";

export function TaskNavigation({
  items,
  current,
  progress,
}: {
  items: NavigationItem[];
  current: TaskId;
  progress: Progress | null;
}) {
  return (
    <nav aria-label="Tasks" className="relative -mx-4 shrink-0 overflow-x-auto px-4 [scrollbar-width:none]">
      <ol className="flex gap-2">
        {items.map(({ id, shortTitle }) => {
          const done = progress !== null && isComplete(progress, id);
          const open = progress !== null && isUnlocked(progress, id);
          const active = id === current;
          const look = active ? "border-transparent bg-text text-canvas" : "border-border bg-surface";
          const content = (
            <>
              {done ? (
                <CircleCheck aria-hidden className={`h-4 w-4 ${active ? "" : "text-success"}`} />
              ) : open ? (
                <span aria-hidden className="tabular-nums">
                  {id}
                </span>
              ) : (
                <Lock aria-hidden className="h-3.5 w-3.5" />
              )}
              {shortTitle}
              <span className="sr-only">{done ? "(complete)" : open ? "" : "(locked)"}</span>
            </>
          );
          return (
            <li key={id}>
              {open ? (
                <Link
                  href={taskPath(id)}
                  aria-current={active ? "page" : undefined}
                  className={`${PILL} ${look} transition -outline-offset-1 ${active ? "" : "text-text-muted hover:text-text"}`}
                >
                  {content}
                </Link>
              ) : (
                <span
                  className={`${PILL} ${look} ${active ? "" : "text-text-subtle"}`}
                  title={`Complete Task ${id - 1} to open this task`}
                >
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
