import {
  Award,
  BookOpen,
  Check,
  ChevronDown,
  CircleQuestionMark,
  ClipboardCheck,
  CodeXml,
  Database,
  Lightbulb,
  ListChecks,
  LogIn,
  LogOut,
  MessageSquareQuote,
  SquareTerminal,
  type LucideIcon,
} from "lucide-react";
import { achievements } from "@/content/achievements";
import { sampleTasksPython, taskFields } from "@/content/task-data";
import type { ContractEntry, TaskDefinition } from "@/lib/types";
import { Checkpoint } from "./Checkpoint";
import { RichText } from "./RichText";
import { SectionTitle } from "./SectionTitle";
import { CODE_BLOCK } from "./ui";

function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <Check aria-hidden className="mt-1 h-4 w-4 shrink-0 text-success" />
          <span className="min-w-0">
            <RichText>{item}</RichText>
          </span>
        </li>
      ))}
    </ul>
  );
}

const Code = ({ children }: { children: string }) => (
  <pre className={CODE_BLOCK} tabIndex={0}>
    {children}
  </pre>
);

function Part({ icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <section>
      <SectionTitle icon={icon}>{title}</SectionTitle>
      <div className="mt-2 space-y-2.5">{children}</div>
    </section>
  );
}

function More({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <details className="group">
      <summary className="flex cursor-pointer rounded-none list-none items-center gap-2.5 px-4 py-3 text-[13.5px] font-bold transition hover:bg-surface-hover [&::-webkit-details-marker]:hidden">
        <Icon aria-hidden className="h-[18px] w-[18px] shrink-0 text-brand" />
        <span className="min-w-0 flex-1">{title}</span>
        <ChevronDown
          aria-hidden
          className="h-5 w-5 shrink-0 text-text-subtle transition-transform duration-300 group-open:rotate-180"
        />
      </summary>
      <div className="space-y-4 px-4 pt-1 pb-5 text-[13.5px]">{children}</div>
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
    <div className="overflow-hidden rounded-xl border border-border">
      <h3 className="border-b border-border bg-surface-hover px-3 py-2.5 font-mono text-[12.5px] font-bold wrap-anywhere">
        {entry.signature}
      </h3>
      <dl className="space-y-1.5 px-3 py-3 text-[13.5px]">
        {rows.map(([label, text]) => (
          <div key={label} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-2">
            <dt className="font-semibold text-text-subtle">{label}</dt>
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
    <article className="space-y-6 text-[14px] leading-relaxed">
      <div>
        <p className="flex flex-wrap items-center gap-2 text-[11.5px] font-semibold text-text-subtle">
          <span className="rounded-full bg-brand-tint px-2 py-0.5 text-[11px] font-bold text-brand">Task {task.id}</span>
          <span className="inline-flex items-center gap-1">
            <Award aria-hidden className="h-3.5 w-3.5" />
            {task.marks} marks
          </span>
          <span>· {achievements.find(({ task: id }) => id === task.id)!.badge} badge</span>
        </p>
        <h1 className="mt-2 text-[21px] leading-tight font-extrabold">{task.title}</h1>
      </div>

      <section className="rounded-xl border-l-4 border-brand bg-brand-tint/50 p-3 dark:bg-surface-sunken/50">
        <h2 className="mb-1 flex items-center gap-1.5 text-[12px] font-bold tracking-wide text-brand uppercase">
          <MessageSquareQuote aria-hidden className="h-4 w-4" />
          What the customer needs
        </h2>
        <p className="text-[13.5px]">{task.customerRequirement}</p>
      </section>

      <Part icon={ListChecks} title="Your job">
        {task.problem.map((paragraph) => (
          <p key={paragraph}>
            <RichText>{paragraph}</RichText>
          </p>
        ))}
      </Part>

      <Part icon={CodeXml} title="What to write">
        <p className="text-text-muted">Keep these names exactly as they are.</p>
        {task.contract.map((entry) => (
          <Contract key={entry.name} entry={entry} />
        ))}
      </Part>

      <Part icon={LogIn} title="Input rules">
        <List items={task.inputRules} />
      </Part>

      <Part icon={LogOut} title="Output rules">
        <List items={task.outputRules} />
      </Part>

      <Part icon={SquareTerminal} title="Examples">
        {task.examples.map((example) => (
          <figure key={example.title}>
            <figcaption className="mb-1.5 font-semibold">{example.title}</figcaption>
            <Code>{example.code}</Code>
          </figure>
        ))}
      </Part>

      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
        <More icon={Lightbulb} title="Need help? See small examples">
          {task.hints.map((hint) => (
            <div key={hint.text} className="space-y-1.5">
              <p>{hint.text}</p>
              {hint.code && <Code>{hint.code}</Code>}
            </div>
          ))}
        </More>
        <More icon={Database} title="Task data and sample list">
          <dl className="space-y-1.5">
            {taskFields.map((field) => (
              <div key={field.name} className="grid grid-cols-[6rem_2rem_minmax(0,1fr)] items-baseline gap-2">
                <dt className="font-mono text-[12.5px]">{field.name}</dt>
                <dd className="font-mono text-[12.5px] text-text-subtle">{field.type}</dd>
                <dd>{field.rule}</dd>
              </div>
            ))}
          </dl>
          <div className="space-y-1.5">
            <p>Paste this into the editor to try your functions.</p>
            <Code>{sampleTasksPython}</Code>
          </div>
        </More>
        <More icon={ClipboardCheck} title="What is checked">
          <List items={task.acceptance} />
          {task.groups.length > 1 && (
            <p>Marks: {task.groups.map((group) => `${group.title.toLowerCase()} ${group.marks}`).join(", ")}.</p>
          )}
        </More>
        <More icon={BookOpen} title="Python you will use">
          <dl className="space-y-2">
            {task.concepts.map((concept) => (
              <div key={concept.area}>
                <dt className="font-semibold">{concept.area}</dt>
                <dd className="text-text-muted">{concept.items}</dd>
              </div>
            ))}
          </dl>
          {task.conceptsNotRequired && <p>{task.conceptsNotRequired}</p>}
        </More>
        <More icon={CircleQuestionMark} title="Quick concept check (no marks)">
          <Checkpoint taskId={task.id} questions={task.checkpoint} />
        </More>
      </div>
    </article>
  );
}
