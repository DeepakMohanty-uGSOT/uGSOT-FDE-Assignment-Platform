import type { SourceFile, TaskId } from "./types";

/**
 * Everything the platform remembers, kept in this browser's localStorage:
 * the display name, results per task, and the student's code.
 */
export interface TaskProgress {
  score: number;
  completedAt?: string;
  /** Code of the latest passing submission; later tasks build on it. */
  passedFiles?: SourceFile[];
}

export interface Progress {
  name: string;
  tasks: Partial<Record<TaskId, TaskProgress>>;
}

export const TASK_IDS: readonly TaskId[] = [1, 2, 3, 4];
export const NAME_MAX_LENGTH = 60;

const PROGRESS_KEY = "taskflow:v2:progress";
const draftKey = (task: TaskId) => `taskflow:v2:draft:${task}`;
export const EMPTY_PROGRESS: Progress = Object.freeze({ name: "", tasks: {} });

export const cleanName = (raw: string) =>
  raw.replace(/\s+/g, " ").trim().slice(0, NAME_MAX_LENGTH).trim();

export const hasStarted = (progress: Progress) => Object.keys(progress.tasks).length > 0;

export const isComplete = (progress: Progress, task: TaskId) =>
  Boolean(progress.tasks[task]?.completedAt);

export const isUnlocked = (progress: Progress, task: TaskId) =>
  TASK_IDS.filter((id) => id < task).every((id) => isComplete(progress, id));

export const completedCount = (progress: Progress) =>
  TASK_IDS.filter((id) => isComplete(progress, id)).length;

/** First unfinished task, or undefined when the assignment is finished. */
export const currentTask = (progress: Progress) =>
  TASK_IDS.find((id) => !isComplete(progress, id));

export const totalScore = (progress: Progress) =>
  TASK_IDS.reduce((sum, id) => sum + (progress.tasks[id]?.score ?? 0), 0);

export function finishedAt(progress: Progress): string | undefined {
  if (currentTask(progress)) return undefined;
  return TASK_IDS.map((id) => progress.tasks[id]!.completedAt!).sort().at(-1);
}

/** When a task was completed, or the whole assignment if no task is given. */
export const achievedAt = (progress: Progress, task?: TaskId): string | undefined =>
  task ? progress.tasks[task]?.completedAt : finishedAt(progress);

/** Keeps the best score, and never removes a completion already earned. */
export function withSubmission(
  progress: Progress,
  task: TaskId,
  submission: { score: number; complete: boolean; files: SourceFile[] },
  now = new Date(),
): Progress {
  const before = progress.tasks[task];
  const next: TaskProgress = {
    ...before,
    score: Math.max(before?.score ?? 0, submission.score),
  };
  if (submission.complete) {
    next.completedAt = before?.completedAt ?? now.toISOString();
    next.passedFiles = submission.files;
  }
  return { ...progress, tasks: { ...progress.tasks, [task]: next } };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const isFileList = (value: unknown): value is SourceFile[] =>
  Array.isArray(value) &&
  value.every((f) => isRecord(f) && typeof f.name === "string" && typeof f.code === "string");

/** Reads stored JSON defensively: anything unexpected is ignored, not trusted. */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return EMPTY_PROGRESS;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data)) return EMPTY_PROGRESS;
    const stored = isRecord(data.tasks) ? data.tasks : {};
    const tasks: Progress["tasks"] = {};
    for (const id of TASK_IDS) {
      const task = stored[id];
      if (!isRecord(task) || typeof task.score !== "number") continue;
      const passedFiles = isFileList(task.passedFiles) ? task.passedFiles : undefined;
      const completedAt =
        passedFiles && typeof task.completedAt === "string" && !Number.isNaN(Date.parse(task.completedAt))
          ? task.completedAt
          : undefined;
      tasks[id] = { score: task.score, completedAt, passedFiles };
    }
    return { name: typeof data.name === "string" ? cleanName(data.name) : "", tasks };
  } catch {
    return EMPTY_PROGRESS;
  }
}

// --- Browser store -------------------------------------------------------

const listeners = new Set<() => void>();
let cache: Progress | undefined;
let storageWorks = true;

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    storageWorks = false;
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
    storageWorks = true;
  } catch {
    // Blocked or full storage: the session continues in memory only.
    storageWorks = false;
  }
}

const notify = () => listeners.forEach((listener) => listener());

export const getProgress = (): Progress => (cache ??= parseProgress(read(PROGRESS_KEY)));

/** False when the browser refused to store data, so work lasts only this visit. */
export const canPersist = () => storageWorks;

export function updateProgress(change: (current: Progress) => Progress) {
  cache = change(getProgress());
  write(PROGRESS_KEY, JSON.stringify(cache));
  notify();
}

export function subscribeProgress(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== PROGRESS_KEY) return;
    cache = undefined;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function loadDraft(task: TaskId): SourceFile[] | undefined {
  try {
    const data: unknown = JSON.parse(read(draftKey(task)) ?? "null");
    return isFileList(data) ? data : undefined;
  } catch {
    return undefined;
  }
}

export function saveDraft(task: TaskId, files: SourceFile[] | null) {
  write(draftKey(task), files && JSON.stringify(files));
}

const DRAFT_DELAY_MS = 800;
const pendingDrafts = new Map<TaskId, SourceFile[]>();
let draftTimer: ReturnType<typeof setTimeout> | undefined;

/** Saves shortly after typing stops, so storage is not written per keystroke. */
export function scheduleDraft(task: TaskId, files: SourceFile[]) {
  pendingDrafts.set(task, files);
  clearTimeout(draftTimer);
  draftTimer = setTimeout(flushDrafts, DRAFT_DELAY_MS);
}

export function flushDrafts() {
  clearTimeout(draftTimer);
  pendingDrafts.forEach((files, task) => saveDraft(task, files));
  pendingDrafts.clear();
}

/** Removes results and saved code but keeps the display name. */
export function resetProgress() {
  clearTimeout(draftTimer);
  pendingDrafts.clear();
  TASK_IDS.forEach((id) => saveDraft(id, null));
  updateProgress(({ name }) => ({ name, tasks: {} }));
}
