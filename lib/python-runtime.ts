import type { RunPayload, RunResult, WorkerRequest, WorkerResponse } from "./types";

export type RuntimeStatus = "idle" | "loading" | "ready" | "running" | "failed";

export interface RuntimeState {
  status: RuntimeStatus;
  error?: string;
}

export type Execution =
  | { kind: "result"; result: RunResult }
  | { kind: "timeout"; step: string }
  | { kind: "cancelled" }
  | { kind: "crashed"; message: string };

/** Longest a single step (loading the code, or one test) may take. */
export const STEP_TIMEOUT_MS = 5_000;
/** The first download can be slow on a home connection. */
export const INIT_TIMEOUT_MS = 180_000;

interface ActiveRun {
  id: number;
  step: string;
  timer: ReturnType<typeof setTimeout>;
  settle: (outcome: Execution) => void;
}

/**
 * Owns the single Python worker. One interpreter is reused across runs and
 * tasks; it is replaced after a time-out, a cancel or a crash, because a busy
 * worker can only be stopped by terminating it.
 */
export class PythonRuntime {
  private state: RuntimeState = { status: "idle" };
  private listeners = new Set<() => void>();
  private worker?: Worker;
  private initTimer?: ReturnType<typeof setTimeout>;
  private active?: ActiveRun;
  private lastRunId = 0;

  constructor(
    private readonly createWorker: () => Worker,
    private readonly getIndexURL: () => string,
  ) {}

  getState = () => this.state;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  /** Starts loading Python if needed. Safe to call repeatedly, and to retry. */
  start = () => {
    if (this.state.status !== "idle" && this.state.status !== "failed") return;
    if (typeof WebAssembly === "undefined" || typeof Worker === "undefined") {
      this.fail("This browser cannot run Python. Use a current version of Chrome, Edge, Firefox or Safari.");
      return;
    }
    this.setState({ status: "loading" });
    try {
      const worker = this.createWorker();
      this.worker = worker;
      worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        if (worker === this.worker) this.receive(event.data);
      };
      worker.onerror = (event) => {
        event.preventDefault();
        if (worker === this.worker) this.breakdown(event.message || "The Python worker could not start.");
      };
      this.initTimer = setTimeout(
        () => this.fail("Loading Python took too long. Check your connection and try again."),
        INIT_TIMEOUT_MS,
      );
      this.post({ type: "init", indexURL: this.getIndexURL() });
    } catch (error) {
      this.fail(error instanceof Error ? error.message : String(error));
    }
  };

  execute(payload: RunPayload): Promise<Execution> {
    if (this.state.status !== "ready") {
      return Promise.resolve({ kind: "crashed", message: "Python is not ready yet." });
    }
    const id = ++this.lastRunId;
    this.setState({ status: "running" });
    return new Promise((settle) => {
      this.active = { id, step: "Loading your code", timer: this.watch(), settle };
      this.post({ type: "run", runId: id, payload });
    });
  }

  cancel = () => this.replaceWorker({ kind: "cancelled" });

  private watch() {
    return setTimeout(
      () => this.replaceWorker({ kind: "timeout", step: this.active?.step ?? "" }),
      STEP_TIMEOUT_MS,
    );
  }

  private receive(message: WorkerResponse) {
    if (message.type === "ready") {
      clearTimeout(this.initTimer);
      this.setState({ status: "ready" });
      return;
    }
    if (message.type === "init-error") {
      this.fail(message.message);
      return;
    }
    const run = this.active;
    if (!run || run.id !== message.runId) return;
    if (message.type === "progress") {
      clearTimeout(run.timer);
      run.step = message.step;
      run.timer = this.watch();
    } else if (message.type === "result") {
      this.finish({ kind: "result", result: message.result });
      this.setState({ status: "ready" });
    } else {
      this.replaceWorker({ kind: "crashed", message: message.message });
    }
  }

  private breakdown(message: string) {
    if (this.active) this.replaceWorker({ kind: "crashed", message });
    else this.fail(message);
  }

  private finish(outcome: Execution) {
    const run = this.active;
    if (!run) return;
    clearTimeout(run.timer);
    this.active = undefined;
    run.settle(outcome);
  }

  private replaceWorker(outcome: Execution) {
    if (!this.active) return;
    this.dropWorker();
    this.finish(outcome);
    this.setState({ status: "idle" });
    this.start();
  }

  private fail(error: string) {
    this.dropWorker();
    this.setState({ status: "failed", error });
  }

  private dropWorker() {
    clearTimeout(this.initTimer);
    this.worker?.terminate();
    this.worker = undefined;
  }

  private post(message: WorkerRequest) {
    this.worker?.postMessage(message);
  }

  private setState(state: RuntimeState) {
    this.state = state;
    this.listeners.forEach((listener) => listener());
  }
}

let shared: PythonRuntime | undefined;

/** The runtime shared by every task page, so navigation never reloads Python. */
export function getPythonRuntime(): PythonRuntime {
  shared ??= new PythonRuntime(
    () => new Worker("/python/worker.mjs", { type: "module" }),
    () => `${window.location.origin}/pyodide/${process.env.NEXT_PUBLIC_PYODIDE_VERSION}/`,
  );
  return shared;
}
