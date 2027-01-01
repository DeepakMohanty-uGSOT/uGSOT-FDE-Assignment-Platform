import { ArrowRight, CodeXml, GraduationCap, Lock } from "lucide-react";
import Link from "next/link";
import type { CourseModule } from "@/content/modules";
import { SectionTitle } from "./SectionTitle";
import { CARD, CHIP } from "./ui";

const ModuleNumber = ({ number }: { number: string }) => (
  <span className="text-[11px] font-bold tracking-wide text-text-subtle uppercase">Module {number}</span>
);

/** The open module takes four cells of the home page grid. */
function OpenModule({ number, title, summary, open }: CourseModule & { open: NonNullable<CourseModule["open"]> }) {
  return (
    <li
      className={`${CARD} group relative flex flex-col transition hover:border-border-strong hover:shadow-md sm:col-span-2 lg:row-span-2`}
    >
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        <span
          aria-hidden
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand"
        >
          <CodeXml className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <ModuleNumber number={number} />
          <h3 className="text-[14.5px] leading-snug font-bold">{title}</h3>
          <p className="mt-0.5 text-[12.5px] text-text-muted">{summary}</p>
        </div>
        <span className="mt-0.5 shrink-0 self-start rounded-full bg-success-tint px-2.5 py-1 text-[11px] font-medium text-success">
          Open now
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 px-5 py-4">
        <SectionTitle as="h4" icon={GraduationCap}>
          What you will learn
        </SectionTitle>
        <ul className="grid flex-1 gap-2 sm:grid-cols-2">
          {open.topics.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3 rounded-xl bg-surface-hover px-4 py-2.5">
              <Icon aria-hidden className="mt-px h-[18px] w-[18px] shrink-0 text-brand" />
              <div className="min-w-0">
                <p className="text-[13.5px] leading-snug font-semibold">{title}</p>
                <p className="mt-0.5 text-[12.5px] leading-snug text-pretty text-text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 pb-4">
        <ul className="flex flex-wrap gap-1.5">
          {open.facts.map((fact) => (
            <li key={fact} className={CHIP}>
              {fact}
            </li>
          ))}
        </ul>
        {/* The link covers the whole card. */}
        <Link
          href={open.href}
          aria-label={`Open module: ${title}`}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-brand after:absolute after:inset-0 after:rounded-2xl"
        >
          Open module
          <ArrowRight aria-hidden className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
      </div>
    </li>
  );
}

function LockedModule({ number, title, summary }: CourseModule) {
  return (
    <li className={`${CARD} overflow-hidden p-5`}>
      <p className="flex items-center justify-between gap-2">
        <ModuleNumber number={number} />
        <span className="inline-flex items-center gap-1 rounded-full bg-surface-hover px-2 py-0.5 text-[10.5px] font-bold text-text-muted">
          <Lock aria-hidden className="h-3 w-3" />
          <span>
            <span className="sr-only">{title}: </span>Coming soon
          </span>
        </span>
      </p>
      {/* Blurred for everyone, so the name is also given in the label above. */}
      <div aria-hidden className="mt-3 blur-[3.5px] select-none">
        <h3 className="text-[15px] leading-snug font-extrabold">{title}</h3>
        <p className="mt-1 text-[12.5px] text-text-muted">{summary}</p>
      </div>
    </li>
  );
}

export function ModuleCard({ module }: { module: CourseModule }) {
  return module.open ? <OpenModule {...module} open={module.open} /> : <LockedModule {...module} />;
}
