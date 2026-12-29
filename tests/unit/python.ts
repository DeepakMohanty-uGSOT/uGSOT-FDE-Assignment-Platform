import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { loadPyodide } from "pyodide";
import { getTask } from "@/content/assignment";
import { loadTests } from "@/content/tests";
import { buildPayload, evaluate, selectTests } from "@/lib/evaluation";
import type { RunKind, SourceFile, TaskId } from "@/lib/types";
import { runPayload } from "@/public/python/run-payload.mjs";

const HARNESS = readFileSync(path.resolve(__dirname, "../../public/python/harness.py"), "utf8");

const ANSWERS = path.resolve(__dirname, "../../reference-solutions");
/** False in a copy from GitHub, where the answers are left out. Tests that need them are skipped. */
export const hasAnswers = existsSync(ANSWERS);
const reference = (name: string) => (hasAnswers ? readFileSync(path.join(ANSWERS, name), "utf8") : "");

export const referenceFiles: Record<TaskId, SourceFile[]> = {
  1: [{ name: "solution.py", code: reference("task_1.py") }],
  2: [{ name: "solution.py", code: reference("task_2.py") }],
  3: [{ name: "solution.py", code: reference("task.py") }],
  4: [
    { name: "storage.py", code: reference("storage.py") },
    { name: "task.py", code: reference("task.py") },
    // Students receive main.py complete, so the starter is the reference.
    getTask(4).files.find((file) => file.name === "main.py")!,
  ],
};

/** Starts the same Python and harness the browser worker uses. */
export async function startPython() {
  const pyodide = await loadPyodide();
  pyodide.runPython(HARNESS);

  return async function grade(id: TaskId, files: SourceFile[] | string, kind: RunKind = "submit") {
    const task = getTask(id);
    const tests = selectTests(await loadTests(id), kind);
    const sources = typeof files === "string" ? [{ name: "solution.py", code: files }] : files;
    const support = task.buildsOn ? referenceFiles[task.buildsOn].map((file) => file.code) : [];
    const result = runPayload(pyodide, buildPayload(task, sources, tests, support));
    return {
      result,
      evaluation: evaluate(task.groups, tests, result),
      failed: result.tests.filter((test) => !test.passed).map((test) => test.id),
    };
  };
}
