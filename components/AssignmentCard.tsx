"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { ASSIGNMENT_PATH } from "@/lib/paths";
import { completedCount, currentTask, hasStarted, isComplete } from "@/lib/progress";
import { Arrow } from "./Arrow";
import { NameForm } from "./NameForm";
import type { NavigationItem } from "./TaskNavigation";
import { useProgress } from "./use-progress";

interface Props {
  number: string;
  title: string;
  summary: string;
  facts: string[];
  tasks: NavigationItem[];
}

export function AssignmentCard({ number, title, summary, facts, tasks }: Props) {
  const router = useRouter();
  const progress = useProgress();
  const dialog = useRef<HTMLDialogElement>(null);

  const started = progress !== null && hasStarted(progress);
  const done = progress ? completedCount(progress) : 0;
  const next = progress ? currentTask(progress) : 1;
  const action = !started ? "Start assignment" : next ? "Continue assignment" : "View assignment";
  const status = !started ? "Not started" : next ? `${done} of ${tasks.length} tasks complete` : "Completed";

  return (
    <article className="group relative mt-5 rounded-sm border border-line bg-white shadow-[0_18px_40px_-30px_rgb(5_5_5/0.45)] transition-colors before:absolute before:-inset-x-px before:-top-px before:h-[3px] before:rounded-t-sm before:bg-accent hover:border-ink/30">
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6 px-6 pt-8 pb-7 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-[0.8125rem] font-semibold tracking-[0.08em] text-accent uppercase">Assignment {number}</p>
          <h3 className="mt-1.5 text-[1.75rem] leading-[1.15] tracking-[-0.03em]">{title}</h3>
          <p className="mt-2.5 text-lg text-body">{summary}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {facts.map((fact) => (
              <li key={fact} className="rounded-sm border border-line bg-panel px-2.5 py-1 text-[0.8125rem] font-medium">
                {fact}
              </li>
            ))}
          </ul>
        </div>
        {/* The link covers the whole card. */}
        <Link
          href={ASSIGNMENT_PATH}
          className="btn btn-primary btn-large after:absolute after:inset-0"
          onClick={(event) => {
            if (progress?.name) return;
            event.preventDefault();
            dialog.current?.showModal();
          }}
        >
          {action}
          <Arrow />
        </Link>
      </div>

      <div className="border-t border-line bg-panel px-6 py-5 sm:px-8">
        <p className={`text-sm font-semibold ${progress ? "" : "invisible"}`}>{status}</p>
        <ol className="mt-3 grid gap-x-2 gap-y-4 sm:grid-cols-4">
          {tasks.map(({ id, shortTitle }) => {
            const complete = progress !== null && isComplete(progress, id);
            const current = started && id === next;
            return (
              <li key={id}>
                <div className={`h-1 ${complete ? "bg-accent" : current ? "bg-ink" : "bg-ink/12"}`} />
                <p className={`mt-2.5 text-sm ${complete || current ? "font-medium" : "text-body"}`}>
                  {id}. {shortTitle}
                  {complete && <span className="sr-only"> (complete)</span>}
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="start-title"
        className="w-[min(28rem,calc(100vw-2rem))] rounded-sm bg-white p-8 text-ink"
      >
        <h2 id="start-title" className="title-section mb-5">
          Start <span className="text-accent">{title}</span>
        </h2>
        <NameForm
          action="Continue"
          onSaved={() => router.push(ASSIGNMENT_PATH)}
          onCancel={() => dialog.current?.close()}
        />
      </dialog>
    </article>
  );
}
