import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Label } from "@/components/Label";
import { StartLink } from "@/components/StartLink";
import { TaskBadges } from "@/components/TaskBadges";
import { assignment, tasks, totalMarks } from "@/content/assignment";

export const metadata: Metadata = { title: assignment.title };

export default function OverviewPage() {
  return (
    <>
      <main>
        <section className="hero-lines border-b border-line px-(--side) pt-12 pb-12 lg:pt-14">
          <Label>Assignment {assignment.number}</Label>
          <h1 className="title-hero mt-5">{assignment.title}</h1>
          <p className="mt-4 mb-8 max-w-2xl text-lg leading-relaxed text-[#3f3f46] lg:text-xl">{assignment.summary}</p>
          <StartLink from="overview" />
        </section>

        <div className="grid gap-x-16 gap-y-12 px-(--side) pt-14 pb-20 lg:grid-cols-[7fr_5fr]">
          <div className="max-w-2xl text-[1.0625rem] text-body">
            <h2 className="title-section text-ink">
              The <span className="text-accent">customer</span>
            </h2>
            {assignment.scenario.map((paragraph) => (
              <p key={paragraph} className="mt-3.5">
                {paragraph}
              </p>
            ))}
            <h2 className="title-section mt-12 text-ink">
              What you <span className="text-accent">will build</span>
            </h2>
            <p className="mt-3.5">{assignment.build}</p>
            <p className="mt-3.5">{assignment.outOfScope}</p>
            <h2 className="title-section mt-12 text-ink">
              What you <span className="text-accent">finish with</span>
            </h2>
            <p className="mt-3.5">{assignment.outcome}</p>
          </div>

          <section className="self-start rounded-sm border border-line bg-panel p-6 sm:p-8">
            <h2 className="title-card">Four tasks, five badges, {totalMarks} marks</h2>
            <p className="mt-2 text-[0.9375rem] text-body">
              Each task opens when the one before it is complete, and earns you a badge.
            </p>
            <TaskBadges tasks={tasks.map(({ id, title, marks }) => ({ id, title, marks }))} />
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
