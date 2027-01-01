import { sampleTasksPython, taskFields } from "@/content/task-data";
import type { ContractEntry, TaskDefinition } from "@/lib/types";
import { Checkpoint } from "./Checkpoint";
import { RichText } from "./RichText";

function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="title-card mt-10 text-ink">{children}</h2>;
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="mt-2.5 list-disc space-y-1.5 pl-5 marker:text-accent">
      {items.map((item) => (
        <li key={item}>
          <RichText>{item}</RichText>
        </li>
      ))}
    </ul>
  );
}

function More({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="border-b border-line">
      <summary className="py-3.5 font-semibold transition-colors hover:text-accent">{title}</summary>
      <div className="pb-5">{children}</div>
    </details>
  );
}

function Contract({ entry }: { entry: ContractEntry }) {
  const rows = [
    ["Takes", entry.input],
    ["Returns", entry.output],
    ["Changes", entry.sideEffects],
    ["Errors", entry.errors],
  ].filter(([, text]) => text !== "None." && text !== "Nothing.");
  return (
    <div className="overflow-hidden rounded-sm border border-line">
      <h3 className="border-b border-line bg-panel px-4 py-2.5 font-mono text-[0.8125rem] font-semibold break-words">
        {entry.signature}
      </h3>
      <dl className="space-y-2 px-4 py-3.5">
        {rows.map(([label, text]) => (
          <div key={label} className="grid grid-cols-[4.5rem_1fr] gap-2">
            <dt className="font-medium text-muted">{label}</dt>
            <dd>
              <RichText>{text}</RichText>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Static task description. Rendered on the server, so it costs no JavaScript. */
export function RequirementPanel({ task }: { task: TaskDefinition }) {
  return (
    <article className="px-(--side) py-8 text-[0.9375rem] text-ink-soft">
      <p className="text-[0.8125rem] font-semibold tracking-[0.08em] text-accent uppercase">
        Task {task.id}, {task.marks} marks
      </p>
      <h1 className="title-section mt-2 text-ink xl:text-[1.625rem]">{task.title}</h1>

      <section className="mt-6 rounded-sm bg-pink p-5">
        <h2 className="title-card text-ink">What the customer needs</h2>
        <p className="mt-2">{task.customerRequirement}</p>
      </section>

      <Heading>Your job</Heading>
      {task.problem.map((paragraph) => (
        <p key={paragraph} className="mt-2">
          <RichText>{paragraph}</RichText>
        </p>
      ))}

      <Heading>What to write</Heading>
      <p className="mt-2 text-muted">Keep these names exactly as they are.</p>
      <div className="mt-4 space-y-4">
        {task.contract.map((entry) => (
          <Contract key={entry.name} entry={entry} />
        ))}
      </div>

      <Heading>Input rules</Heading>
      <List items={task.inputRules} />

      <Heading>Output rules</Heading>
      <List items={task.outputRules} />

      <Heading>Examples</Heading>
      {task.examples.map((example) => (
        <figure key={example.title} className="mt-3">
          <figcaption className="font-medium">{example.title}</figcaption>
          <pre className="code-block mt-1.5" tabIndex={0}>
            {example.code}
          </pre>
        </figure>
      ))}

      <div className="mt-8 border-t border-line">
        <More title="Need help? See small examples">
          <div className="space-y-4">
            {task.hints.map((hint) => (
              <div key={hint.text}>
                <p>{hint.text}</p>
                {hint.code && (
                  <pre className="code-block mt-1.5" tabIndex={0}>
                    {hint.code}
                  </pre>
                )}
              </div>
            ))}
          </div>
        </More>
        <More title="Task data and sample list">
          <dl className="space-y-1.5">
            {taskFields.map((field) => (
              <div key={field.name} className="grid grid-cols-[6.5rem_2rem_1fr] gap-2">
                <dt className="font-mono text-[0.8125rem] leading-6">{field.name}</dt>
                <dd className="font-mono text-[0.8125rem] leading-6 text-muted">{field.type}</dd>
                <dd>{field.rule}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4">Paste this into the editor to try your functions.</p>
          <pre className="code-block mt-1.5" tabIndex={0}>
            {sampleTasksPython}
          </pre>
        </More>
        <More title="What is checked">
          <List items={task.acceptance} />
          {task.groups.length > 1 && (
            <p className="mt-3">
              Marks: {task.groups.map((group) => `${group.title.toLowerCase()} ${group.marks}`).join(", ")}.
            </p>
          )}
        </More>
        <More title="Python you will use">
          <dl className="space-y-2">
            {task.concepts.map((concept) => (
              <div key={concept.area}>
                <dt className="font-medium">{concept.area}</dt>
                <dd className="text-muted">{concept.items}</dd>
              </div>
            ))}
          </dl>
          {task.conceptsNotRequired && <p className="mt-3">{task.conceptsNotRequired}</p>}
        </More>
        <More title="Quick concept check (no marks)">
          <Checkpoint taskId={task.id} questions={task.checkpoint} />
        </More>
      </div>
    </article>
  );
}
