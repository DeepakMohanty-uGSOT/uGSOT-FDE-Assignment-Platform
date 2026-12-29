import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { evaluate } from "@/lib/evaluation";
import * as progress from "@/lib/progress";
import { projectFiles } from "@/lib/project";
import { PythonRuntime, STEP_TIMEOUT_MS, type Execution } from "@/lib/python-runtime";
import type { RunPayload, TestCase, WorkerRequest, WorkerResponse } from "@/lib/types";
import {
  imagePath,
  isPublicHost,
  linkedInUrl,
  localDay,
  readShareDetails,
  sharePath,
  whatsAppUrl,
  xUrl,
} from "@/lib/share";
import { createZip } from "@/lib/zip";

describe("evaluate", () => {
  const groups = [
    { id: "a", title: "A", marks: 15 },
    { id: "b", title: "B", marks: 10 },
  ];
  const tests = ["a1", "a2", "b1", "b2", "b3"].map(
    (id) => ({ id, group: id[0], name: id, category: "normal", visible: true, code: "" }) as TestCase,
  );
  const outcome = (...passed: string[]) => ({
    output: "",
    tests: tests.map(({ id }) => ({ id, passed: passed.includes(id) })),
  });

  it("scores groups separately and rounds partial marks down", () => {
    const result = evaluate(groups, tests, outcome("a1", "b1", "b2"));
    expect(result.groups.map((group) => group.score)).toEqual([7, 6]);
    expect(result).toMatchObject({ passed: 3, total: 5, score: 13, marks: 25, complete: false });
  });

  it("is complete only when every test passes", () => {
    expect(evaluate(groups, tests, outcome("a1", "a2", "b1", "b2", "b3"))).toMatchObject({ score: 25, complete: true });
    expect(evaluate(groups, tests, { output: "", tests: [] }).complete).toBe(false);
    expect(evaluate(groups, [], outcome()).complete).toBe(false);
  });
});

describe("progress", () => {
  const files = [{ name: "solution.py", code: "x = 1" }];
  const pass = { score: 25, complete: true, files };

  it("cleans names", () => {
    expect(progress.cleanName("  Asha   Rao ")).toBe("Asha Rao");
    expect(progress.cleanName("   ")).toBe("");
    expect(progress.cleanName("x".repeat(200))).toHaveLength(progress.NAME_MAX_LENGTH);
  });

  it("unlocks tasks in sequence", () => {
    let state: progress.Progress = { name: "Asha", tasks: {} };
    expect(progress.TASK_IDS.filter((id) => progress.isUnlocked(state, id))).toEqual([1]);
    state = progress.withSubmission(state, 1, { score: 12, complete: false, files });
    expect(progress.isUnlocked(state, 2)).toBe(false);
    state = progress.withSubmission(state, 1, pass);
    expect(progress.currentTask(state)).toBe(2);
    expect(progress.isUnlocked(state, 2)).toBe(true);
    expect(progress.isUnlocked(state, 3)).toBe(false);
  });

  it("keeps the best score, first completion date and last passing code", () => {
    const first = progress.withSubmission(progress.EMPTY_PROGRESS, 1, pass, new Date("2026-01-01"));
    const worse = progress.withSubmission(first, 1, { score: 3, complete: false, files: [] });
    expect(worse.tasks[1]).toEqual(first.tasks[1]);
    const newer = [{ name: "solution.py", code: "x = 2" }];
    const again = progress.withSubmission(worse, 1, { ...pass, files: newer }, new Date("2026-02-01"));
    expect(again.tasks[1]).toMatchObject({ completedAt: "2026-01-01T00:00:00.000Z", passedFiles: newer });
  });

  it("reports the finish date and total after four tasks", () => {
    let state: progress.Progress = progress.EMPTY_PROGRESS;
    for (const id of progress.TASK_IDS) {
      expect(progress.finishedAt(state)).toBeUndefined();
      expect(progress.achievedAt(state, id)).toBeUndefined();
      state = progress.withSubmission(state, id, pass, new Date(`2026-01-0${id}`));
    }
    expect(progress.finishedAt(state)).toBe("2026-01-04T00:00:00.000Z");
    expect(progress.achievedAt(state, 2)).toBe("2026-01-02T00:00:00.000Z");
    expect(progress.achievedAt(state)).toBe("2026-01-04T00:00:00.000Z");
    expect(progress.totalScore(state)).toBe(100);
  });

  it("ignores damaged stored data", () => {
    for (const raw of [null, "", "{", "[]", "5", '{"name":5,"tasks":[]}', '{"tasks":{"1":{"score":"x"}}}']) {
      expect(progress.parseProgress(raw)).toEqual({ name: "", tasks: {} });
    }
    const noCode = progress.parseProgress('{"name":" Asha ","tasks":{"1":{"score":25,"completedAt":"2026-01-01"}}}');
    expect(noCode.name).toBe("Asha");
    expect(progress.isComplete(noCode, 1)).toBe(false);
    const saved = progress.withSubmission({ name: "Asha", tasks: {} }, 1, pass);
    expect(progress.parseProgress(JSON.stringify(saved))).toEqual(saved);
  });
});

describe("PythonRuntime", () => {
  class FakeWorker {
    static all: FakeWorker[] = [];
    onmessage?: (event: { data: WorkerResponse }) => void;
    onerror?: (event: { message: string; preventDefault(): void }) => void;
    terminated = false;
    sent: WorkerRequest[] = [];
    constructor() {
      FakeWorker.all.push(this);
    }
    postMessage(message: WorkerRequest) {
      this.sent.push(message);
    }
    terminate() {
      this.terminated = true;
    }
    reply(data: WorkerResponse) {
      this.onmessage?.({ data });
    }
  }
  const payload: RunPayload = { mode: "script", files: [], support: [], tests: [] };
  const latest = () => FakeWorker.all.at(-1)!;
  let runtime: PythonRuntime;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("Worker", FakeWorker);
    FakeWorker.all = [];
    runtime = new PythonRuntime(() => new FakeWorker() as unknown as Worker, () => "/pyodide/");
    runtime.start();
    latest().reply({ type: "ready" });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("reuses one worker for several runs", async () => {
    for (const runId of [1, 2]) {
      const run = runtime.execute(payload);
      expect(runtime.getState().status).toBe("running");
      latest().reply({ type: "result", runId, result: { output: "", tests: [] } });
      expect((await run).kind).toBe("result");
    }
    expect(FakeWorker.all).toHaveLength(1);
  });

  it("allows many quick steps but stops one slow step, then recovers", async () => {
    const run = runtime.execute(payload);
    for (let i = 0; i < 5; i++) {
      vi.advanceTimersByTime(STEP_TIMEOUT_MS - 1);
      latest().reply({ type: "progress", runId: 1, step: `step ${i}` });
    }
    expect(runtime.getState().status).toBe("running");
    vi.advanceTimersByTime(STEP_TIMEOUT_MS);
    expect(await run).toEqual({ kind: "timeout", step: "step 4" } satisfies Execution);
    expect(FakeWorker.all[0].terminated).toBe(true);
    expect(FakeWorker.all).toHaveLength(2);
    latest().reply({ type: "ready" });
    expect(runtime.getState().status).toBe("ready");
  });

  it("cancels, and ignores late messages from the old worker", async () => {
    const run = runtime.execute(payload);
    runtime.cancel();
    expect((await run).kind).toBe("cancelled");
    FakeWorker.all[0].reply({ type: "ready" });
    expect(runtime.getState().status).toBe("loading");
  });

  it("reports a failed download and can retry", () => {
    const broken = new PythonRuntime(() => new FakeWorker() as unknown as Worker, () => "/pyodide/");
    broken.start();
    latest().reply({ type: "init-error", message: "Failed to fetch" });
    expect(broken.getState()).toEqual({ status: "failed", error: "Failed to fetch" });
    broken.start();
    latest().reply({ type: "ready" });
    expect(broken.getState().status).toBe("ready");
  });

  it("treats a worker crash during a run as recoverable", async () => {
    const run = runtime.execute(payload);
    latest().onerror?.({ message: "boom", preventDefault() {} });
    expect(await run).toEqual({ kind: "crashed", message: "boom" });
    expect(runtime.getState().status).toBe("loading");
  });
});

describe("downloads", () => {
  it("creates a zip that standard tools can read", () => {
    const folder = mkdtempSync(path.join(tmpdir(), "taskflow-zip-"));
    const files = projectFiles("Zoë", [{ name: "main.py", code: "print('₹')\n" }]);
    writeFileSync(path.join(folder, "p.zip"), createZip(files));
    execFileSync("unzip", ["-q", "p.zip"], { cwd: folder });
    for (const file of files) expect(readFileSync(path.join(folder, file.name), "utf8")).toBe(file.code);
  });
});

describe("share links", () => {
  const read = (path: string) => readShareDetails(Object.fromEntries(new URL(path, "https://x.test").searchParams));

  it("carry the name and day, in any script", () => {
    for (const name of ["Asha Rao", "Zoë O'Neil-Smith", "आशा राव", "ଚନ୍ଦ୍ରକାନ୍ତ"]) {
      expect(read(sharePath("task-1", { name, day: "2026-12-29" }))).toEqual({ name, day: "2026-12-29" });
      expect(read(imagePath("task-1", { name }))).toEqual({ name, day: undefined });
    }
    expect(localDay(new Date(2026, 0, 5, 23, 30).toISOString())).toBe("2026-01-05");
  });

  it("ignore anything that is not a name or a date", () => {
    expect(readShareDetails({ name: "<b>Hi</b> https://evil", day: "2026-13-99" })).toEqual({
      name: "b Hi b https evil",
      day: undefined,
    });
    expect(readShareDetails({ name: ["a", "b"] }).name).toBe("A student");
    expect(readShareDetails({}).name).toBe("A student");
    expect(readShareDetails({ name: "x".repeat(500) }).name).toHaveLength(60);
  });

  it("open each network with the whole text", () => {
    const text = `I earned a badge & more?\n\nhttps://site.test${sharePath("taskflow", { name: "Zoë Rao" })} #Python`;
    for (const url of [linkedInUrl(text), whatsAppUrl(text), xUrl(text)]) {
      expect(new URL(url).searchParams.get("text")).toBe(text);
    }
    expect(new URL(linkedInUrl(text)).searchParams.get("shareActive")).toBe("true");
  });

  it("know which addresses other people can open", () => {
    const own = ["localhost", "app.localhost", "127.0.0.1", "0.0.0.0", "[::1]", "10.0.0.4", "172.16.0.9", "192.168.1.20"];
    for (const host of [...own, "my-laptop.local"]) expect([host, isPublicHost(host)]).toEqual([host, false]);
    for (const host of ["taskflow.vercel.app", "fde.example.com", "172.32.0.1", "10xdevs.com", "localhost.dev"]) {
      expect([host, isPublicHost(host)]).toEqual([host, true]);
    }
  });
});
