import Link from "next/link";
import type { CourseModule } from "@/content/modules";
import { Arrow } from "./Arrow";

/** The open module takes four cells of the home page grid. */
function OpenModule({ number, title, summary, open }: CourseModule & { open: NonNullable<CourseModule["open"]> }) {
  return (
    <li className="group relative grid gap-8 rounded-sm bg-white p-6 text-ink sm:col-span-2 sm:p-8 md:grid-cols-[17fr_20fr] lg:row-span-2">
      <div className="flex flex-col items-start">
        <p aria-hidden className="text-5xl leading-none font-semibold tracking-[-0.04em] text-[#dcdcdc]">
          {number}
        </p>
        <p className="mt-4 text-[0.8125rem] font-semibold tracking-[0.08em] text-accent uppercase">Open now</p>
        <h3 className="mt-1.5 text-[1.75rem] leading-[1.15] tracking-[-0.03em]">{title}</h3>
        <p className="mt-3 text-body">{summary}</p>
        {/* The link covers the whole card. */}
        <Link
          href={open.href}
          aria-label={`Open ${title}`}
          className="btn btn-primary btn-large mt-6 after:absolute after:inset-0"
        >
          Open module
          <Arrow />
        </Link>
        <dl className="mt-auto grid w-full grid-cols-3 border-t border-line pt-4 max-md:mt-8 md:translate-y-1">
          {open.facts.map(({ label, value }) => (
            <div key={label} className="border-line not-first:border-l not-first:pl-4">
              <dt className="text-[0.8125rem] text-muted">{label}</dt>
              <dd className="text-[1.75rem] leading-tight font-semibold tracking-[-0.03em]">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="relative isolate flex overflow-hidden rounded-sm bg-pink p-3 sm:p-4">
        <div aria-hidden className="dots absolute inset-0 -z-10 opacity-70" />
        <ul className="flex w-full flex-col justify-between gap-1.5">
          {open.topics.map((topic) => (
            <li
              key={topic.title}
              className="flex flex-1 flex-col justify-center rounded-sm bg-white px-4 py-2.5 shadow-[0_0_0_1px_rgb(5_5_5/0.06),0_6px_16px_-12px_rgb(20_32_48/0.35)]"
            >
              <span className="text-[0.9375rem] leading-snug font-medium">{topic.title}</span>
              <code aria-hidden className="mt-0.5 truncate font-mono text-xs text-muted">
                {topic.code}
              </code>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

function LockedModule({ number, title, summary }: CourseModule) {
  return (
    <li className="overflow-hidden rounded-sm border border-night-line bg-night-raised p-6">
      <p className="flex items-center justify-between text-sm font-medium">
        <span aria-hidden className="text-white/60">
          {number}
        </span>
        <span className="flex items-center gap-1.5 text-white/80">
          <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
            <path
              d="M3.5 7.5h9v6h-9zM5.5 7.5V5a2.5 2.5 0 015 0v2.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
          <span>
            <span className="sr-only">{title}: </span>Coming soon
          </span>
        </span>
      </p>
      {/* Blurred for everyone, so the name is also given in the label above. */}
      <div aria-hidden className="mt-6 opacity-80 blur-[3.5px] select-none">
        <h3 className="title-card">{title}</h3>
        <p className="mt-2 text-white/70">{summary}</p>
      </div>
    </li>
  );
}

export function ModuleCard({ module }: { module: CourseModule }) {
  return module.open ? <OpenModule {...module} open={module.open} /> : <LockedModule {...module} />;
}
