"use client";

import { ArrowRight, Circle, CircleCheck, ClipboardList, Lock, Play } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { ASSIGNMENT_PATH } from "@/lib/paths";
import { completedCount, currentTask, hasStarted, isComplete } from "@/lib/progress";
import type { TaskId } from "@/lib/types";
import { Modal } from "./Modal";
import { NameForm } from "./NameForm";
import { CARD, EYEBROW } from "./ui";
import { useProgress } from "./use-progress";

interface Props {
  number: string;
  topic: string;
  text: string;
  assignment: { title: string; summary: string; facts: string[] };
  tasks: { id: TaskId; title: string; marks: number; badge: string }[];
  /** Stands beside the list of assignments. */
  children: React.ReactNode;
}

const ICON = "h-[18px] w-[18px] shrink-0";

/** A module and its assignments. The name is asked when an assignment is opened. */
export function ModuleHub({ number, topic, text, assignment, tasks, children }: Props) {
  const router = useRouter();
  const progress = useProgress();
  const dialog = useRef<HTMLDialogElement>(null);

  const started = progress !== null && hasStarted(progress);
  const done = progress ? completedCount(progress) : 0;
  const next = progress ? currentTask(progress) : 1;
  const action = !started ? "Start assignment" : next ? "Continue assignment" : "View assignment";
  const status = !started
    ? { text: "Not started", style: "bg-surface-hover text-text-muted" }
    : next
      ? { text: "In progress", style: "bg-brand-tint text-brand" }
      : { text: "Done", style: "bg-success-tint text-success" };

  const askName = (event: React.MouseEvent) => {
    if (progress?.name) return;
    event.preventDefault();
    dialog.current?.showModal();
  };

  return (
    <>
      <section className={`${CARD} relative overflow-hidden p-5 motion-safe:animate-fade-rise`}>
        <div
          aria-hidden
          className="pointer-events-none absolute -top-12 -right-10 h-40 w-40 rounded-full bg-brand/10 blur-2xl"
        />
        <div className="relative flex items-center gap-4">
          <Ring percent={(done / tasks.length) * 100} />
          <div className="min-w-0">
            <p className={`${EYEBROW} text-brand`}>Module {number}</p>
            <h1 className="text-[22px] leading-tight font-extrabold">{topic}</h1>
            <p className="mt-1 max-w-[80ch] text-[12.5px] text-text-muted">{text}</p>
          </div>
        </div>
        <Link
          href={ASSIGNMENT_PATH}
          onClick={askName}
          className="group relative mt-4 flex items-center gap-3 rounded-xl bg-brand px-4 py-3 text-brand-contrast shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-hover hover:shadow-md active:scale-[0.98] motion-reduce:transform-none"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20 transition group-hover:scale-110">
            <Play aria-hidden className="h-4 w-4 fill-current" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-semibold tracking-wide uppercase opacity-80 dark:opacity-100">{action}</span>{" "}
            <span className="block truncate text-[14.5px] font-bold">{assignment.title}</span>{" "}
            <span className="block truncate text-[11.5px] opacity-80 dark:opacity-100">
              {done} of {tasks.length} tasks done
            </span>
          </span>
          <ArrowRight aria-hidden className="h-5 w-5 shrink-0 transition group-hover:translate-x-1" />
        </Link>
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-[15px] font-extrabold">
          <ClipboardList aria-hidden className="h-5 w-5 text-brand" /> Assignments
        </h2>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <article className={`${CARD} group relative p-3 transition hover:border-border-strong hover:shadow-md`}>
            <div className="flex items-start gap-3 px-1.5 pt-1 pb-2">
              <span
                aria-hidden
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-[13px] font-extrabold text-brand"
              >
                1
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-[14px] leading-snug font-bold">
                  {/* The link covers the whole card. */}
                  <Link
                    href={ASSIGNMENT_PATH}
                    onClick={askName}
                    className="after:absolute after:inset-0 after:rounded-2xl"
                  >
                    {assignment.title}
                  </Link>
                </h3>
                <p className="text-[12px] text-text-subtle">{assignment.summary}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${status.style} ${progress ? "" : "invisible"}`}
              >
                {status.text}
              </span>
            </div>
            <ol>
              {tasks.map(({ id, title, marks, badge }) => {
                const complete = progress !== null && isComplete(progress, id);
                return (
                  <li key={id} className="flex items-center gap-3 rounded-xl px-2 py-2.5">
                    {complete ? (
                      <CircleCheck aria-label="Done" className={`${ICON} text-success`} />
                    ) : id === next ? (
                      <Circle aria-hidden className={`${ICON} text-brand`} />
                    ) : (
                      <Lock aria-hidden className={`${ICON} text-text-subtle`} />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold">{title}</span>
                      <span className="block truncate text-[11.5px] text-text-subtle">{badge} badge</span>
                    </span>
                    <span className="shrink-0 text-[11.5px] text-text-subtle tabular-nums">{marks} marks</span>
                  </li>
                );
              })}
            </ol>
            <ul className="flex flex-wrap gap-1.5 px-1.5 pt-2 pb-1">
              {assignment.facts.map((fact) => (
                <li
                  key={fact}
                  className="rounded-full bg-surface-hover px-2.5 py-1 text-[12px] font-semibold text-text-muted"
                >
                  {fact}
                </li>
              ))}
            </ul>
          </article>
          {children}
        </div>
      </section>

      <Modal ref={dialog} title={`Start ${assignment.title}`}>
        <NameForm
          action="Continue"
          onSaved={() => router.push(ASSIGNMENT_PATH)}
          onCancel={() => dialog.current?.close()}
        />
      </Modal>
    </>
  );
}

function Ring({ percent }: { percent: number }) {
  const length = 2 * Math.PI * 34;
  const circle = { cx: 38, cy: 38, r: 34, fill: "none", strokeWidth: 7 };
  return (
    <div className="relative shrink-0">
      <svg aria-hidden width="76" height="76" viewBox="0 0 76 76" className="-rotate-90">
        <circle {...circle} className="stroke-surface-sunken" />
        <circle
          {...circle}
          className="stroke-brand transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none"
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - percent / 100)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[14px] font-extrabold">{percent}%</span>
    </div>
  );
}
