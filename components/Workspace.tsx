"use client";

import { ArrowRight, LoaderCircle, Lock, Monitor, Play, RotateCcw, Send, Square } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { findAchievement } from "@/content/achievements";
import { loadTests } from "@/content/tests";
import { buildPayload, evaluate, selectTests } from "@/lib/evaluation";
import { ASSIGNMENT_PATH, taskPath } from "@/lib/paths";
import {
  achievedAt,
  currentTask,
  flushDrafts,
  getProgress,
  isUnlocked,
  loadDraft,
  scheduleDraft,
  updateProgress,
  withSubmission,
  type Progress,
} from "@/lib/progress";
import { getPythonRuntime, STEP_TIMEOUT_MS, type RuntimeState } from "@/lib/python-runtime";
import type { RunKind, SourceFile, StarterFile, TaskDefinition } from "@/lib/types";
import { localDay } from "@/lib/share";
import { AchievementDialog, type Celebration } from "./AchievementDialog";
import { Notice } from "./Notice";
import { TaskNavigation, type NavigationItem } from "./TaskNavigation";
import { TestResults, type Outcome } from "./TestResults";
import { CARD, LINK, PRIMARY, SECONDARY } from "./ui";
import { useProgress } from "./use-progress";

const PythonEditor = dynamic(() => import("./PythonEditor"), {
  ssr: false,
  loading: () => <p className="p-4 text-[13px] text-white/50">Loading the editor…</p>,
});

type WorkspaceTask = Pick<TaskDefinition, "id" | "title" | "mode" | "files" | "buildsOn" | "groups">;

const WIDE = "(min-width: 768px)";
const subscribeWidth = (listener: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
};
/** null until the browser is known. Coding needs at least a tablet width. */
const useIsWide = () =>
  useSyncExternalStore<boolean | null>(
    subscribeWidth,
    () => window.matchMedia(WIDE).matches,
    () => null,
  );

const IDLE_RUNTIME: RuntimeState = { status: "idle" };
const useRuntimeState = () =>
  useSyncExternalStore(
    (listener) => getPythonRuntime().subscribe(listener),
    () => getPythonRuntime().getState(),
    () => IDLE_RUNTIME,
  );

const starterFiles = (files: StarterFile[], progress: Progress): SourceFile[] =>
  files.map(({ name, code, carryFrom }) => ({
    name,
    code: (carryFrom && progress.tasks[carryFrom]?.passedFiles?.[0]?.code) || code,
  }));

export function Workspace({
  task,
  navigation,
  children,
}: {
  task: WorkspaceTask;
  navigation: NavigationItem[];
  children: React.ReactNode;
}) {
  const progress = useProgress();
  const wide = useIsWide();
  const locked = progress !== null && !isUnlocked(progress, task.id);

  return (
    <main className="flex flex-col gap-3 px-4 pb-4 lg:h-[calc(100dvh-var(--header,0px))] lg:min-h-[32rem]">
      <TaskNavigation items={navigation} current={task.id} progress={progress} />
      {locked ? (
        <LockedTask id={task.id} next={currentTask(progress) ?? 1} />
      ) : (
        <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className={`${CARD} premium-scroll min-w-0 p-5 lg:overflow-y-auto`}>
            {wide === false && (
              <p className="mb-5 flex gap-2 rounded-xl bg-warning-tint px-3 py-2.5 text-[13px]">
                <Monitor aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                This screen is too narrow for writing code. You can read the task here, then open this site on a laptop
                or desktop to complete it. Progress does not move between devices.
              </p>
            )}
            {children}
          </div>
          {wide && progress ? (
            <CodingPane task={task} progress={progress} />
          ) : (
            <div className="hidden rounded-xl border border-border bg-[#0f1117] md:block md:min-h-[44rem] lg:min-h-0" />
          )}
        </div>
      )}
    </main>
  );
}

function LockedTask({ id, next }: { id: TaskDefinition["id"]; next: TaskDefinition["id"] }) {
  return (
    <Notice
      icon={Lock}
      eyebrow={`Task ${id}`}
      title={`Task ${id} is not open yet`}
      text={`Tasks build on each other. Complete Task ${next} first.`}
    >
      <Link href={taskPath(next)} className={PRIMARY}>
        Go to Task {next}
        <ArrowRight aria-hidden className="h-4 w-4" />
      </Link>
    </Notice>
  );
}

function CodingPane({ task, progress }: { task: WorkspaceTask; progress: Progress }) {
  const runtime = useRuntimeState();
  const [files, setFiles] = useState<SourceFile[]>(() => {
    const draft = loadDraft(task.id);
    return starterFiles(task.files, progress).map((file) => draft?.find((d) => d.name === file.name) ?? file);
  });
  const [revision, setRevision] = useState(0);
  const [active, setActive] = useState(task.files[0].name);
  const [outcome, setOutcome] = useState<Outcome>({ kind: "idle" });
  const [success, setSuccess] = useState<Celebration | null>(null);
  /** The party poppers belong to a new badge only, not to one that is opened again. */
  const [popup, setPopup] = useState<"closed" | "new" | "again">("closed");
  const [confirmRestore, setConfirmRestore] = useState(false);
  /** Live text. Kept out of state so typing does not re-render the page. */
  const code = useRef(files);
  const results = useRef<HTMLElement>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    getPythonRuntime().start();
    window.addEventListener("pagehide", flushDrafts);
    return () => {
      mounted.current = false;
      window.removeEventListener("pagehide", flushDrafts);
      flushDrafts();
      // Leaving the task stops its run, so the next task finds Python free.
      getPythonRuntime().cancel();
    };
  }, []);

  const change = useCallback(
    (name: string, text: string) => {
      code.current = code.current.map((file) => (file.name === name ? { name, code: text } : file));
      scheduleDraft(task.id, code.current);
    },
    [task.id],
  );

  const execute = async (run: RunKind) => {
    const python = getPythonRuntime();
    if (python.getState().status !== "ready") return;
    flushDrafts();
    const submitted = code.current;
    setSuccess(null);
    setOutcome({ kind: "running", run });
    results.current?.scrollTo(0, 0);

    let tests;
    try {
      tests = selectTests(await loadTests(task.id), run);
    } catch {
      setOutcome({
        kind: "stopped",
        title: "The checks could not be downloaded",
        detail: "Check your internet connection, then try again.",
      });
      return;
    }
    const support = task.buildsOn ? (progress.tasks[task.buildsOn]?.passedFiles ?? []) : [];
    const execution = await python.execute(
      buildPayload(
        task,
        submitted,
        tests,
        support.map((file) => file.code),
      ),
    );
    if (!mounted.current) return;

    switch (execution.kind) {
      case "timeout":
        setOutcome({
          kind: "stopped",
          title: "Your code took too long",
          detail: `It was stopped after ${STEP_TIMEOUT_MS / 1000} seconds at this step: ${execution.step}. Look for a loop that never ends.`,
        });
        return;
      case "cancelled":
        setOutcome({ kind: "stopped", title: "Run cancelled", detail: "Nothing was recorded." });
        return;
      case "crashed":
        setOutcome({
          kind: "stopped",
          title: "Python stopped unexpectedly",
          detail: `It is starting again. Nothing was recorded. Details: ${execution.message.slice(0, 300)}`,
        });
        return;
    }

    const evaluation = evaluate(task.groups, tests, execution.result);
    setOutcome({ kind: "done", run, result: execution.result, evaluation, tests });
    if (run !== "submit") return;

    updateProgress((current) =>
      withSubmission(current, task.id, {
        score: evaluation.score,
        complete: evaluation.complete,
        files: submitted,
      }),
    );
    if (evaluation.complete) {
      const last = task.id === 4;
      const achievement = findAchievement(last ? "taskflow" : `task-${task.id}`)!;
      setSuccess({
        achievement,
        // The day it was first earned, also when an old task is submitted again.
        details: { name: progress.name, day: localDay(achievedAt(getProgress(), achievement.task)!) },
        next: last
          ? { href: `${ASSIGNMENT_PATH}/complete`, label: "See your result" }
          : { href: taskPath((task.id + 1) as TaskDefinition["id"]), label: `Continue to Task ${task.id + 1}` },
      });
      setPopup("new");
    }
  };

  const restore = () => {
    const starter = starterFiles(task.files, progress);
    code.current = starter;
    scheduleDraft(task.id, starter);
    setFiles(starter);
    setRevision((n) => n + 1);
    setConfirmRestore(false);
  };

  const running = outcome.kind === "running";
  const ready = runtime.status === "ready";

  return (
    <div className="flex min-h-[44rem] min-w-0 flex-col gap-3 lg:min-h-0">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-[#0f1117] shadow-inner focus-within:border-brand focus-within:ring-2 focus-within:ring-brand-ring">
        <div
          role="group"
          aria-label="Files"
          className="flex shrink-0 overflow-x-auto border-b border-white/10 bg-white/[0.03] font-mono text-[12px]"
        >
          {files.map(({ name }) => (
            <button
              key={name}
              type="button"
              aria-pressed={files.length > 1 ? name === active : undefined}
              disabled={files.length === 1}
              className={`rounded-none px-4 py-2 transition-colors -outline-offset-2 ${
                name === active ? "font-semibold text-white" : "text-white/50 hover:text-white"
              } ${files.length > 1 && name === active ? "bg-[#0f1117] shadow-[inset_0_2px_0_var(--color-brand)]" : ""}`}
              onClick={() => setActive(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="min-h-0 flex-1">
          <PythonEditor
            key={revision}
            files={files}
            active={active}
            onChange={change}
            onRun={() => void execute("run")}
          />
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {running ? (
          <button type="button" className={SECONDARY} onClick={() => getPythonRuntime().cancel()}>
            <Square aria-hidden className="h-3.5 w-3.5 fill-current" />
            Cancel
          </button>
        ) : (
          <>
            <button type="button" className={SECONDARY} disabled={!ready} onClick={() => void execute("run")}>
              <Play aria-hidden className="h-4 w-4 fill-current" />
              Run Code
            </button>
            <button type="button" className={PRIMARY} disabled={!ready} onClick={() => void execute("submit")}>
              <Send aria-hidden className="h-4 w-4" />
              Submit Solution
            </button>
            {confirmRestore ? (
              <span className="flex flex-wrap items-center gap-2 pl-2 text-[13px]">
                Replace all your code for this task?
                <button type="button" className={SMALL} onClick={restore}>
                  Replace
                </button>
                <button type="button" className={SMALL} onClick={() => setConfirmRestore(false)}>
                  Keep
                </button>
              </span>
            ) : (
              <button type="button" className={SMALL} onClick={() => setConfirmRestore(true)}>
                <RotateCcw aria-hidden className="h-4 w-4" />
                Start over
              </button>
            )}
          </>
        )}
        {!confirmRestore && <RuntimeNotice state={runtime} />}
      </div>

      <TestResults ref={results} outcome={outcome} success={success} onShare={() => setPopup("again")} />
      {success && popup !== "closed" && (
        <AchievementDialog celebration={success} isNew={popup === "new"} onClose={() => setPopup("closed")} />
      )}
    </div>
  );
}

const SMALL =
  "inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2.5 text-[13px] font-bold text-text-muted transition hover:bg-surface-hover hover:text-text";

function RuntimeNotice({ state }: { state: RuntimeState }) {
  if (state.status === "failed") {
    return (
      <p role="alert" className="flex-1 pl-2 text-[13px]">
        Python could not load. {state.error}{" "}
        <button type="button" className={LINK} onClick={() => getPythonRuntime().start()}>
          Retry
        </button>
      </p>
    );
  }
  const loading = state.status === "loading" || state.status === "idle";
  return (
    <p role="status" className="ml-auto flex items-center gap-2 text-[11.5px] text-text-subtle">
      {loading ? (
        <>
          <LoaderCircle aria-hidden className="h-4 w-4 animate-spin" />
          Loading Python. The first time can take a minute.
        </>
      ) : (
        "⌘/Ctrl + Enter runs"
      )}
    </p>
  );
}
