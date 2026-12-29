import type {
  RunKind,
  RunPayload,
  RunResult,
  SourceFile,
  TaskDefinition,
  TestCase,
  TestGroup,
} from "./types";

/** Run Code uses the visible tests only; Submit uses the whole suite. */
export function selectTests(tests: TestCase[], kind: RunKind): TestCase[] {
  return kind === "submit" ? tests : tests.filter((test) => test.visible);
}

export function buildPayload(
  task: Pick<TaskDefinition, "mode">,
  files: SourceFile[],
  tests: TestCase[],
  support: string[] = [],
): RunPayload {
  return {
    mode: task.mode,
    files,
    support,
    tests: tests.map(({ id, name, needs, code }) => ({ id, name, needs, code })),
  };
}

export interface GroupScore extends TestGroup {
  passed: number;
  total: number;
  score: number;
}

export interface Evaluation {
  passed: number;
  total: number;
  score: number;
  marks: number;
  /** True only when every test ran and passed. */
  complete: boolean;
  groups: GroupScore[];
}

/**
 * Marks are shared equally between the tests of a group. Partial scores round
 * down, so full marks always mean that every test passed.
 */
export function evaluate(groups: TestGroup[], tests: TestCase[], result: RunResult): Evaluation {
  const passedIds = new Set(result.tests.filter((t) => t.passed).map((t) => t.id));
  const scored = groups.map((group) => {
    const own = tests.filter((test) => test.group === group.id);
    const passed = own.filter((test) => passedIds.has(test.id)).length;
    const score = own.length === 0 ? 0 : Math.floor((group.marks * passed) / own.length);
    return { ...group, passed, total: own.length, score };
  });
  const sum = (pick: (group: GroupScore) => number) => scored.reduce((n, g) => n + pick(g), 0);
  const passed = sum((g) => g.passed);
  return {
    passed,
    total: tests.length,
    score: sum((g) => g.score),
    marks: sum((g) => g.marks),
    complete: !result.loadError && tests.length > 0 && passed === tests.length,
    groups: scored,
  };
}
