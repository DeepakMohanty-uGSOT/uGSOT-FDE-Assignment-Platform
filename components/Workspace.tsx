"use client";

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
import { TaskNavigation, type NavigationItem } from "./TaskNavigation";
import { AchievementDialog, type Celebration } from "./AchievementDialog";
import { Arrow } from "./Arrow";
import { TestResults, type Outcome } from "./TestResults";
import { localDay } from "@/lib/share";
import { useProgress } from "./use-progress";

const PythonEditor = dynamic(() => import("./PythonEditor"), {
  ssr: false,
  loading: () => <p className="p-5 text-sm text-night-muted">Loading the editor…</p>,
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
    <main className="flex flex-col lg:h-[calc(100dvh-var(--nav-h))]">
      <TaskNavigation items={navigation} current={task.id} progress={progress} />
      {locked ? (
        <LockedTask task={task} next={currentTask(progress) ?? 1} />
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="min-w-0 bg-white lg:overflow-y-auto">
            {wide === false && (
              <p className="bg-ink px-5 py-4 text-sm text-white">
                This screen is too narrow for writing code. You can read the task here, then open this site on a laptop
                or desktop to complete it. Progress does not move between devices.
              </p>
            )}
            {children}
          </div>
          {wide && progress ? (
            <CodingPane task={task} progress={progress} />
          ) : (
            <div className="hidden bg-night md:block md:min-h-[44rem] lg:min-h-0" />
          )}
        </div>
      )}
    </main>
  );
}

function LockedTask({ task, next }: { task: WorkspaceTask; next: TaskDefinition["id"] }) {
  return (
    <div className="hero-lines flex-1 px-5 py-20 text-center">
      <h1 className="title-page">
        Task {task.id} is <span className="text-accent">not open yet</span>
      </h1>
      <p className="mt-4 text-lg text-body">Tasks build on each other. Complete Task {next} first.</p>
      <Link href={taskPath(next)} className="group btn btn-primary btn-large mt-8">
        Go to Task {next}
        <Arrow />
      </Link>
    </div>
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
  const results = useRef<HTMLDivElement>(null);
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
    <div className="flex min-h-[44rem] min-w-0 flex-col bg-white lg:min-h-0">
      <div className="flex min-h-11 items-stretch justify-between gap-4 bg-night-raised pr-5 text-sm text-night-muted">
        <div role="group" aria-label="Files" className="flex overflow-x-auto">
          {files.map(({ name }) => (
            <button
              key={name}
              type="button"
              aria-pressed={files.length > 1 ? name === active : undefined}
              disabled={files.length === 1}
              className={`px-5 font-mono text-[0.8125rem] transition-colors focus-visible:-outline-offset-4 focus-visible:outline-white ${
                name === active ? "bg-night font-semibold text-white" : "hover:text-white"
              } ${files.length > 1 && name === active ? "shadow-[inset_0_2px_0_var(--color-accent)]" : ""}`}
              onClick={() => setActive(name)}
            >
              {name}
            </button>
          ))}
        </div>
        {confirmRestore ? (
          <span className="flex shrink-0 items-center gap-3">
            Replace all your code for this task?
            <button type="button" className="font-medium text-white underline underline-offset-4 focus-visible:outline-white" onClick={restore}>
              Replace
            </button>
            <button
              type="button"
              className="font-medium text-white underline underline-offset-4 focus-visible:outline-white"
              onClick={() => setConfirmRestore(false)}
            >
              Keep
            </button>
          </span>
        ) : (
          <button
            type="button"
            className="shrink-0 transition-colors hover:text-white focus-visible:outline-white"
            onClick={() => setConfirmRestore(true)}
            disabled={running}
          >
            Restore starter code
          </button>
        )}
      </div>

      <div className="min-h-0 flex-[3] overflow-hidden bg-night">
        <PythonEditor
          key={revision}
          files={files}
          active={active}
          onChange={change}
          onRun={() => void execute("run")}
        />
      </div>

      <div className="flex min-h-18 flex-wrap items-center gap-3 border-b border-line px-5 py-3 lg:px-6">
        {running ? (
          <button type="button" className="btn btn-secondary" onClick={() => getPythonRuntime().cancel()}>
            Cancel
          </button>
        ) : (
          <>
            <button type="button" className="btn btn-secondary" disabled={!ready} onClick={() => void execute("run")}>
              Run Code
            </button>
            <button
              type="button"
              className={`btn ${success ? "btn-secondary" : "btn-primary"}`}
              disabled={!ready}
              onClick={() => void execute("submit")}
            >
              Submit Solution
            </button>
          </>
        )}
        <RuntimeNotice state={runtime} />
      </div>

      <div ref={results} className="min-h-0 flex-[2] overflow-y-auto">
        <TestResults outcome={outcome} success={success} onShare={() => setPopup("again")} />
      </div>
      {success && popup !== "closed" && (
        <AchievementDialog celebration={success} isNew={popup === "new"} onClose={() => setPopup("closed")} />
      )}
    </div>
  );
}

function RuntimeNotice({ state }: { state: RuntimeState }) {
  if (state.status === "failed") {
    return (
      <p role="alert" className="flex-1 text-sm">
        Python could not load. {state.error}{" "}
        <button
          type="button"
          className="link"
          onClick={() => getPythonRuntime().start()}
        >
          Retry
        </button>
      </p>
    );
  }
  const loading = state.status === "loading" || state.status === "idle";
  return (
    <p role="status" className="flex-1 text-sm text-muted">
      {loading && "Loading Python. The first time can take a minute."}
    </p>
  );
}
