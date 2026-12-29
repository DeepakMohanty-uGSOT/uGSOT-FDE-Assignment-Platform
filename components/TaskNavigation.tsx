import Link from "next/link";
import { taskPath } from "@/lib/paths";
import { isComplete, isUnlocked, type Progress } from "@/lib/progress";
import type { TaskDefinition, TaskId } from "@/lib/types";

export type NavigationItem = Pick<TaskDefinition, "id" | "shortTitle">;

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
    <nav aria-label="Tasks" className="relative overflow-x-auto bg-night px-3 py-1.5 lg:px-4">
      <ol className="flex gap-1">
        {items.map(({ id, shortTitle }) => {
          const done = progress !== null && isComplete(progress, id);
          const open = progress !== null && isUnlocked(progress, id);
          const active = id === current;
          const content = (
            <>
              <span aria-hidden className="font-semibold tabular-nums">
                {done ? "✓" : id}
              </span>
              {shortTitle}
              <span className="sr-only">{done ? "(complete)" : open ? "" : "(locked)"}</span>
            </>
          );
          const style = "flex items-center gap-2 rounded-sm px-3 py-1.5 text-[0.9375rem] font-medium whitespace-nowrap";
          return (
            <li key={id}>
              {open ? (
                <Link
                  href={taskPath(id)}
                  aria-current={active ? "page" : undefined}
                  className={`${style} transition-colors focus-visible:outline-offset-0 focus-visible:outline-white ${
                    active ? "bg-accent text-white" : "text-white/80 hover:bg-[#1e1e1e] hover:text-white"
                  }`}
                >
                  {content}
                </Link>
              ) : (
                <span
                  className={`${style} ${active ? "bg-accent text-white" : "text-night-muted"}`}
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
