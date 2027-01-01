import { ArrowRight, CircleCheck, CircleX, LoaderCircle, Trophy } from "lucide-react";
import Link from "next/link";
import type { Evaluation } from "@/lib/evaluation";
import { STEP_TIMEOUT_MS } from "@/lib/python-runtime";
import type { PythonError, RunKind, RunResult, TestCase, TestOutcome } from "@/lib/types";
import type { Celebration } from "./AchievementDialog";
import { Badge } from "./Badge";
import { CARD, CODE_OUTPUT, PRIMARY, SECONDARY } from "./ui";

export type Outcome =
  | { kind: "idle" }
  | { kind: "running"; run: RunKind }
  | { kind: "stopped"; title: string; detail: string }
  | { kind: "done"; run: RunKind; result: RunResult; evaluation: Evaluation; tests: TestCase[] };

const Mono = ({ children }: { children: React.ReactNode }) => (
  <span className="font-mono text-[12px] wrap-anywhere whitespace-pre-wrap">{children}</span>
);

const ErrorText = ({ error }: { error: PythonError }) => (
  <p>
    <Mono>
      {error.type}: {error.message}
    </Mono>
    {error.line !== undefined && (
      <span className="text-text-muted">
        {" "}
        (line {error.line} of {error.file})
      </span>
    )}
  </p>
);

/** Something stopped the run, so there are no checks to list. */
const Problem = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="rounded-xl bg-danger-tint px-3 py-2.5 text-[13px]">
    <p role="status" className="font-bold text-danger">
      {title}
    </p>
    <div className="mt-1 space-y-1">{children}</div>
  </div>
);

const Output = ({ title, text }: { title: string; text: string }) => (
  <div>
    <p className="mb-1 px-1 text-[12px] font-semibold text-text-subtle">{title}</p>
    <pre className={`${CODE_OUTPUT} max-h-60 whitespace-pre-wrap`}>{text}</pre>
  </div>
);

function Check({ name, outcome }: { name: string; outcome: TestOutcome }) {
  const { passed, message, error, expected, actual, output } = outcome;
  const values = [
    ["Expected", expected],
    ["Got", actual],
  ].filter(([, value]) => value !== undefined);
  return (
    <li className="flex items-start gap-2 rounded-lg px-2 py-1.5 text-[13px]">
      {passed ? (
        <CircleCheck aria-label="Passed" className="mt-0.5 h-4 w-4 shrink-0 text-success" />
      ) : (
        <CircleX aria-label="Failed" className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
      )}
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="font-semibold">{name}</p>
        {!passed && (
          <>
            {message && <p className="text-text-muted">{message}</p>}
            {error && <ErrorText error={error} />}
            {values.length > 0 && (
              <dl>
                {values.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-2">
                    <dt className="text-text-subtle">{label}</dt>
                    <dd>
                      <Mono>{value}</Mono>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {output && (
              <div className="pt-1">
                <Output title="Printed during this check" text={output} />
              </div>
            )}
          </>
        )}
      </div>
    </li>
  );
}

function summary(run: RunKind, { passed, total, score, marks, complete }: Evaluation): string {
  if (run === "run") {
    return complete ? `All ${total} example checks passed` : `${passed} of ${total} example checks passed`;
  }
  return complete
    ? `Passed. Score ${score} / ${marks}`
    : `Not passed yet: ${passed} of ${total} checks. Score ${score} / ${marks}`;
}

function Details({ outcome }: { outcome: Extract<Outcome, { kind: "done" }> }) {
  const { run, result, evaluation, tests } = outcome;
  const names = new Map(tests.map((test) => [test.id, test.name]));
  const failed = result.tests.filter((test) => !test.passed);
  const examples = new Set(tests.filter((test) => test.visible).map((test) => test.id));
  const onlyExamplesPass = run === "submit" && failed.length > 0 && !failed.some((test) => examples.has(test.id));
  const note =
    run === "run" && evaluation.complete
      ? "Submit your solution to record your score and complete the task."
      : onlyExamplesPass
        ? "Your code works for the example values but not for others. Look for a value that is typed into your code and should come from a parameter."
        : undefined;
  return (
    <>
      {note && <p className="px-1 text-[13px] text-text-muted">{note}</p>}
      {run === "submit" && evaluation.groups.length > 1 && (
        <p className="px-1 text-[13px] text-text-muted">
          {evaluation.groups.map((group) => `${group.title}: ${group.score} / ${group.marks}`).join(". ")}.
        </p>
      )}
      <ul className="space-y-1">
        {/* What needs work comes first. */}
        {[...failed, ...result.tests.filter((test) => test.passed)].map((test) => (
          <Check key={test.id} name={names.get(test.id) ?? test.id} outcome={test} />
        ))}
      </ul>
    </>
  );
}

interface Props {
  ref: React.Ref<HTMLElement>;
  outcome: Outcome;
  success: Celebration | null;
  onShare: () => void;
}

export function TestResults({ ref, outcome, success, onShare }: Props) {
  if (outcome.kind === "idle") {
    return (
      <section
        ref={ref}
        aria-label="Results"
        className="shrink-0 rounded-xl border border-dashed border-border px-3 py-3 text-[12.5px] text-text-subtle"
      >
        Run Code checks every rule with example values. Submit Solution adds a few other values and records your score.
      </section>
    );
  }

  const error = outcome.kind === "done" ? outcome.result.loadError : undefined;
  return (
    <section
      ref={ref}
      aria-label="Results"
      className={`${CARD} premium-scroll shrink-0 space-y-2 p-3 lg:max-h-[45%] lg:overflow-y-auto`}
    >
      {outcome.kind === "running" && (
        <p role="status" className="flex items-center gap-2 px-1 text-[13px] text-text-muted">
          <LoaderCircle aria-hidden className="h-4 w-4 animate-spin" />
          {outcome.run === "run" ? "Running the example checks…" : "Running every check…"} Each check may take up to{" "}
          {STEP_TIMEOUT_MS / 1000} seconds.
        </p>
      )}
      {outcome.kind === "stopped" && (
        <Problem title={outcome.title}>
          <p>{outcome.detail}</p>
        </Problem>
      )}
      {error && (
        <Problem title="Your code could not start">
          <p>Fix this first. No checks were run.</p>
          <ErrorText error={error} />
        </Problem>
      )}
      {outcome.kind === "done" && !error && (
        <>
          {success ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl bg-success-tint p-3">
              <Badge id={success.achievement.id} size={64} />
              <div role="status" className="min-w-0 flex-1 basis-56">
                <p className="text-[14.5px] font-bold text-success">{summary(outcome.run, outcome.evaluation)}</p>
                <p className="text-[13px]">You earned the {success.achievement.badge} badge.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={SECONDARY} onClick={onShare}>
                  View and share badge
                </button>
                {success.next && (
                  <Link href={success.next.href} className={PRIMARY}>
                    {success.next.label}
                    <ArrowRight aria-hidden className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <p
              role="status"
              className={`flex items-center gap-2 px-1 text-[13.5px] font-bold ${outcome.evaluation.complete ? "text-success" : ""}`}
            >
              {outcome.evaluation.complete && (
                <Trophy aria-hidden className="h-5 w-5 motion-safe:animate-[badge-pop_0.6s_ease-out_both]" />
              )}
              {summary(outcome.run, outcome.evaluation)}
            </p>
          )}
          <Details outcome={outcome} />
        </>
      )}
      {outcome.kind === "done" && outcome.result.output && (
        <Output title="Printed output" text={outcome.result.output} />
      )}
    </section>
  );
}
