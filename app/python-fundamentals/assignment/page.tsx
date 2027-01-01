import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Label } from "@/components/Label";
import { StartLink } from "@/components/StartLink";
import { TaskBadges } from "@/components/TaskBadges";
import { assignment, tasks, totalMarks } from "@/content/assignment";

export const metadata: Metadata = { title: assignment.title };

function Part({ title, red, paragraphs }: { title: string; red: string; paragraphs: string[] }) {
  return (
    <section className="grid gap-x-8 gap-y-3.5 py-9 first:pt-0 last:pb-0 xl:grid-cols-[12rem_1fr]">
      <h2 className="title-section">
        {title} <span className="text-accent xl:block">{red}</span>
      </h2>
      <div className="space-y-3.5 text-[1.0625rem] text-body">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}

export default function OverviewPage() {
  return (
    <>
      <main>
        <section className="hero-lines grid gap-x-16 gap-y-4 border-b border-line px-(--side) pt-12 pb-12 lg:grid-cols-[7fr_5fr] lg:pt-14">
          <div>
            <Label>Assignment {assignment.number}</Label>
            <h1 className="title-hero mt-5">{assignment.title}</h1>
          </div>
          <div>
            <p className="mb-7 max-w-2xl text-lg leading-relaxed text-[#3f3f46] lg:text-xl">{assignment.summary}</p>
            <StartLink from="overview" />
          </div>
        </section>

        <div className="grid gap-x-16 gap-y-12 px-(--side) pt-14 pb-20 lg:grid-cols-[7fr_5fr]">
          <div className="divide-y divide-line">
            <Part title="The" red="customer" paragraphs={assignment.scenario} />
            <Part title="What you" red="will build" paragraphs={[assignment.build, assignment.outOfScope]} />
            <Part title="What you" red="finish with" paragraphs={[assignment.outcome]} />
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
