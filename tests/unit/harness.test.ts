import { beforeAll, describe, expect, it } from "vitest";
import { hasAnswers, referenceFiles, startPython } from "./python";

let grade: Awaited<ReturnType<typeof startPython>>;
beforeAll(async () => {
  grade = await startPython();
});

const good = referenceFiles[1][0].code;
const itWithAnswers = it.skipIf(!hasAnswers);

describe("harness", () => {
  itWithAnswers("Run Code uses only the visible tests", async () => {
    const run = await grade(1, good, "run");
    const submit = await grade(1, good, "submit");
    expect(run.result.tests.length).toBeLessThan(submit.result.tests.length);
    expect(run.failed).toEqual([]);
  });

  it("reports a syntax error with the student's line number", async () => {
    const { result, evaluation } = await grade(1, "x = 1\ndef create_task(:\n    pass\n");
    expect(result.loadError).toMatchObject({ type: "SyntaxError", file: "solution.py", line: 2 });
    expect(evaluation).toMatchObject({ score: 0, complete: false });
  });

  it("reports an error raised while loading", async () => {
    const { result } = await grade(1, "\n\nprint(missing_name)\n");
    expect(result.loadError).toMatchObject({ type: "NameError", line: 3 });
  });

  it("points to the line that failed inside a function", async () => {
    const { result } = await grade(1, "def find_task(tasks, task_id):\n    return tasks[100]\n");
    const test = result.tests.find((t) => t.id === "find-missing");
    expect(test?.error).toMatchObject({ type: "IndexError", line: 2 });
  });

  it("explains a missing function", async () => {
    const { result } = await grade(1, "x = 1");
    expect(result.tests[0].message).toContain("create_task is not defined");
  });

  it("explains that input() is not available", async () => {
    const { result } = await grade(1, 'name = input("Name: ")');
    expect(result.loadError?.message).toContain("input() is not available");
  });

  itWithAnswers("limits printed output", async () => {
    const { result, failed } = await grade(1, `${good}\nfor i in range(20000):\n    print("line", i)\n`);
    expect(result.output.length).toBeLessThan(10_100);
    expect(result.output).toContain("[Output cut short]");
    expect(failed).toEqual([]);
  });

  it("limits long values in feedback", async () => {
    const { result } = await grade(1, "def get_all_tasks(tasks):\n    return ['x' * 100000]\n");
    const test = result.tests.find((t) => t.id === "get-all");
    expect(test?.actual?.length).toBeLessThan(500);
  });

  itWithAnswers("does not leak state between tests or runs", async () => {
    await grade(1, "import builtins, sys\nleaked = 1\nbuiltins.print = None\nsys.exit()");
    const { result } = await grade(1, `${good}\nprint("still works")\nassert "leaked" not in globals()\n`);
    expect(result.loadError).toBeUndefined();
    expect(result.output).toBe("still works\n");
    expect(result.tests.every((test) => test.passed)).toBe(true);
  });

  it("survives sys.exit and endless recursion", async () => {
    const exit = await grade(1, "def find_task(a, b):\n    raise SystemExit\n");
    expect(exit.result.tests.length).toBeGreaterThan(0);
    const deep = await grade(1, "def find_task(a, b):\n    return find_task(a, b)\n");
    expect(deep.result.tests.find((t) => t.id === "find-missing")?.error?.type).toBe("RecursionError");
  });

  itWithAnswers("explains a menu that asks for too much input, even with a broad except", async () => {
    const main = `
def main():
    while True:
        try:
            choice = input("Choose: ")
        except Exception:
            print("Oops")
if __name__ == "__main__":
    main()
`;
    const files = referenceFiles[4].map((f) => (f.name === "main.py" ? { ...f, code: main } : f));
    const { result } = await grade(4, files);
    expect(result.tests.find((t) => t.id === "app-restart")?.message).toContain("more input");
    expect(result.tests.filter((t) => t.id.startsWith("save-")).every((t) => t.passed)).toBe(true);
  });
});
