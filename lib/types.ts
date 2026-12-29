/** Shared contracts between assignment content, the evaluator and the UI. */

export type TaskId = 1 | 2 | 3 | 4;

export interface SourceFile {
  name: string;
  code: string;
}

export interface StarterFile extends SourceFile {
  /** Prefill this file with the code the student passed an earlier task with. */
  carryFrom?: TaskId;
}

export interface ContractEntry {
  /** Exact public name, e.g. `create_task` or `Task.get_details`. */
  name: string;
  signature: string;
  input: string;
  output: string;
  /** Whether arguments are changed in place. */
  sideEffects: string;
  /** Which inputs raise, and what they raise. */
  errors: string;
}

export interface Example {
  title: string;
  kind: "normal" | "edge";
  code: string;
}

export interface CheckpointQuestion {
  question: string;
  code?: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface TestGroup {
  id: string;
  title: string;
  marks: number;
}

export type TestCategory =
  | "normal"
  | "empty"
  | "boundary"
  | "invalid"
  | "duplicate"
  | "missing"
  | "file"
  | "oop"
  | "app";

export interface TestCase {
  id: string;
  /** Describes the behaviour being checked; shown to the student. */
  name: string;
  category: TestCategory;
  group: string;
  /**
   * Visible tests run on Run Code and must cover every rule of the contract.
   * Submit runs every test. The others only repeat a rule with other values, so
   * they catch answers typed into the code and never surprise a correct solution.
   */
  visible: boolean;
  /** Public names that must exist before the test body runs. */
  needs?: string[];
  /** Python test body. See public/python/harness.py for the available helpers. */
  code: string;
}

export interface TaskDefinition {
  id: TaskId;
  slug: string;
  title: string;
  shortTitle: string;
  marks: number;
  /** A task is complete only when every test in its suite passes. */
  completionRule: "all-tests-pass";
  customerRequirement: string;
  problem: string[];
  /** `script`: one file. `project`: several importable modules. */
  mode: "script" | "project";
  files: StarterFile[];
  /** Earlier task whose passed code is loaded first, in the same namespace. */
  buildsOn?: TaskId;
  contract: ContractEntry[];
  inputRules: string[];
  outputRules: string[];
  examples: Example[];
  acceptance: string[];
  /** Short worked examples that are similar to the task, not its answer. */
  hints: { text: string; code?: string }[];
  concepts: { area: string; items: string }[];
  conceptsNotRequired?: string;
  checkpoint: CheckpointQuestion[];
  groups: TestGroup[];
}

export interface PythonError {
  type: string;
  message: string;
  file?: string;
  line?: number;
}

export interface TestOutcome {
  id: string;
  passed: boolean;
  message?: string;
  expected?: string;
  actual?: string;
  error?: PythonError;
  output?: string;
}

export interface RunPayload {
  mode: "script" | "project";
  files: SourceFile[];
  support: string[];
  tests: Pick<TestCase, "id" | "name" | "needs" | "code">[];
}

export interface RunResult {
  /** Set when the code could not be loaded, so no test was run. */
  loadError?: PythonError;
  output: string;
  tests: TestOutcome[];
}

export type RunKind = "run" | "submit";

/** UI -> worker */
export type WorkerRequest =
  | { type: "init"; indexURL: string }
  | { type: "run"; runId: number; payload: RunPayload };

/** Worker -> UI */
export type WorkerResponse =
  | { type: "ready" }
  | { type: "init-error"; message: string }
  | { type: "progress"; runId: number; step: string }
  | { type: "result"; runId: number; result: RunResult }
  | { type: "run-error"; runId: number; message: string };
