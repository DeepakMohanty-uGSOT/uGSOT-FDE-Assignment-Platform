import Link from "next/link";
import type { Evaluation } from "@/lib/evaluation";
import { STEP_TIMEOUT_MS } from "@/lib/python-runtime";
import type { Celebration } from "./AchievementDialog";
import { Arrow } from "./Arrow";
import { Badge } from "./Badge";
import type { PythonError, RunKind, RunResult, TestCase, TestOutcome } from "@/lib/types";

export type Outcome =
  | { kind: "idle" }
  | { kind: "running"; run: RunKind }
  | { kind: "stopped"; title: string; detail: string }
  | { kind: "done"; run: RunKind; result: RunResult; evaluation: Evaluation; tests: TestCase[] };

const Mono = ({ children }: { children: React.ReactNode }) => (
  <span className="font-mono text-[0.8125rem] break-words whitespace-pre-wrap">{children}</span>
);

function ErrorText({ error }: { error: PythonError }) {
  return (
    <p>
      <Mono>
        {error.type}: {error.message}
      </Mono>
      {error.line !== undefined && (
        <span className="text-muted">
          {" "}
          (line {error.line} of {error.file})
        </span>
      )}
    </p>
  );
}

function Output({ title, text }: { title: string; text: string }) {
  return (
    <details className="mt-3">
      <summary className="text-sm text-muted">{title}</summary>
      <pre className="code-block mt-1.5 max-h-60 whitespace-pre-wrap">{text}</pre>
    </details>
  );
}

function Failure({ name, outcome }: { name: string; outcome: TestOutcome }) {
  return (
    <li className="rounded-sm border-l-3 border-accent bg-bad-soft px-5 py-4">
      <p className="font-semibold">{name}</p>
      {outcome.message && <p>{outcome.message}</p>}
      {outcome.error && <ErrorText error={outcome.error} />}
      {(outcome.expected ?? outcome.actual) !== undefined && (
        <dl className="mt-1 space-y-1">
          {outcome.expected !== undefined && (
            <div className="grid grid-cols-[4.5rem_1fr] gap-2">
              <dt className="text-muted">Expected</dt>
              <dd>
                <Mono>{outcome.expected}</Mono>
              </dd>
            </div>
          )}
          {outcome.actual !== undefined && (
            <div className="grid grid-cols-[4.5rem_1fr] gap-2">
              <dt className="text-muted">Got</dt>
              <dd>
                <Mono>{outcome.actual}</Mono>
              </dd>
            </div>
          )}
        </dl>
      )}
      {outcome.output && <Output title="Printed during this check" text={outcome.output} />}
    </li>
  );
}

function summary(outcome: Outcome): { text: string; tone: string } {
  switch (outcome.kind) {
    case "idle":
      return { text: "No results yet", tone: "text-ink" };
    case "running":
      return { text: outcome.run === "run" ? "Running the example checks…" : "Running every check…", tone: "text-ink" };
    case "stopped":
      return { text: outcome.title, tone: "text-bad" };
    case "done": {
      const { run, result, evaluation } = outcome;
      if (result.loadError) return { text: "Your code could not start", tone: "text-bad" };
      const count = `${evaluation.passed} of ${evaluation.total}`;
      if (run === "run") {
        return evaluation.complete
          ? { text: `All ${evaluation.total} example checks passed`, tone: "text-good" }
          : { text: `${count} example checks passed`, tone: "text-bad" };
      }
      return evaluation.complete
        ? { text: `Passed. Score ${evaluation.score} / ${evaluation.marks}`, tone: "text-good" }
        : {
            text: `Not passed yet: ${count} checks. Score ${evaluation.score} / ${evaluation.marks}`,
            tone: "text-bad",
          };
    }
  }
}

function Details({ outcome }: { outcome: Extract<Outcome, { kind: "done" }> }) {
  const { run, result, evaluation, tests } = outcome;
  if (result.loadError) {
    return (
      <>
        <p className="mt-1">Fix this first. No checks were run.</p>
        <div className="mt-3 rounded-sm border-l-3 border-accent bg-bad-soft px-5 py-4">
          <ErrorText error={result.loadError} />
        </div>
        {result.output && <Output title="Printed output" text={result.output} />}
      </>
    );
  }
  const names = new Map(tests.map((test) => [test.id, test.name]));
  const failed = result.tests.filter((test) => !test.passed);
  const passed = result.tests.filter((test) => test.passed);
  const examples = new Set(tests.filter((test) => test.visible).map((test) => test.id));
  const onlyExamplesPass = run === "submit" && failed.length > 0 && !failed.some((test) => examples.has(test.id));
  return (
    <>
      {run === "run" && evaluation.complete && (
        <p className="mt-1">Submit your solution to record your score and complete the task.</p>
      )}
      {onlyExamplesPass && (
        <p className="mt-1">
          Your code works for the example values but not for others. Look for a value that is typed into your code and
          should come from a parameter.
        </p>
      )}
      {run === "submit" && evaluation.groups.length > 1 && (
        <p className="mt-1 text-muted">
          {evaluation.groups.map((group) => `${group.title}: ${group.score} / ${group.marks}`).join(". ")}.
        </p>
      )}
      {failed.length > 0 && (
        <ul className="mt-3 space-y-3">
          {failed.map((test) => (
            <Failure key={test.id} name={names.get(test.id) ?? test.id} outcome={test} />
          ))}
        </ul>
      )}
      {result.output && (
        <div className="mt-4">
          <p className="text-muted">Printed output</p>
          <pre className="code-block mt-1.5 max-h-60 whitespace-pre-wrap">{result.output}</pre>
        </div>
      )}
      {passed.length > 0 && (
        <details className="mt-4" open={failed.length === 0 && run === "run"}>
          <summary className="text-muted">
            {passed.length} passed {passed.length === 1 ? "check" : "checks"}
          </summary>
          <ul className="mt-2 space-y-1">
            {passed.map((test) => (
              <li key={test.id} className="flex gap-2">
                <span aria-hidden className="font-bold text-good">
                  ✓
                </span>
                {names.get(test.id)}
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

export function TestResults({
  outcome,
  success,
  onShare,
}: {
  outcome: Outcome;
  success: Celebration | null;
  onShare: () => void;
}) {
  const { text, tone } = summary(outcome);
  return (
    <section aria-label="Results" className="px-5 py-5 text-[0.9375rem] lg:px-6">
      <div className="flex items-start gap-5">
        {success && <Badge id={success.achievement.id} size={88} />}
        <div>
          <div role="status">
            <h2 className={`title-card ${tone}`}>{text}</h2>
            {success && <p className="mt-0.5">You earned the {success.achievement.badge} badge.</p>}
          </div>
          {success && (
            <div className="mt-3 flex flex-wrap gap-3">
              {success.next && (
                <Link href={success.next.href} className="group btn btn-primary">
                  {success.next.label}
                  <Arrow />
                </Link>
              )}
              <button type="button" className="btn btn-secondary" onClick={onShare}>
                View and share badge
              </button>
            </div>
          )}
        </div>
      </div>
      {outcome.kind === "idle" && (
        <p className="mt-1 text-muted">
          Run Code checks every rule with example values. Submit Solution adds a few other values and records your score.
        </p>
      )}
      {outcome.kind === "running" && (
        <p className="mt-1 text-muted">Each check may take up to {STEP_TIMEOUT_MS / 1000} seconds.</p>
      )}
      {outcome.kind === "stopped" && <p className="mt-1">{outcome.detail}</p>}
      {outcome.kind === "done" && <Details outcome={outcome} />}
    </section>
  );
}
