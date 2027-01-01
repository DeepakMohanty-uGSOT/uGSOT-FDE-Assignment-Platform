import { Award, Building2, Hammer, Trophy, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Intro } from "@/components/Intro";
import { ProgressRow } from "@/components/ProgressRow";
import { SectionTitle } from "@/components/SectionTitle";
import { StartLink } from "@/components/StartLink";
import { TaskBadges } from "@/components/TaskBadges";
import { CARD } from "@/components/ui";
import { assignment, tasks, totalMarks } from "@/content/assignment";

export const metadata: Metadata = { title: assignment.title };

function Part({ icon, title, paragraphs }: { icon: LucideIcon; title: string; paragraphs: string[] }) {
  return (
    <section>
      <SectionTitle icon={icon}>{title}</SectionTitle>
      <div className="mt-2 max-w-[80ch] space-y-2.5 text-[14px] leading-relaxed">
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
      <main className="space-y-4 px-4 pb-6">
        <Intro
          eyebrow={`Assignment ${assignment.number}`}
          title={assignment.title}
          footer={
            <ProgressRow>
              <StartLink from="overview" />
            </ProgressRow>
          }
        >
          {assignment.summary}
        </Intro>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className={`${CARD} space-y-6 p-5`}>
            <Part icon={Building2} title="The customer" paragraphs={assignment.scenario} />
            <Part icon={Hammer} title="What you will build" paragraphs={[assignment.build, assignment.outOfScope]} />
            <Part icon={Trophy} title="What you finish with" paragraphs={[assignment.outcome]} />
          </div>

          <section className={`${CARD} p-5`}>
            <SectionTitle icon={Award}>Four tasks, five badges, {totalMarks} marks</SectionTitle>
            <p className="mt-1 text-[12.5px] text-text-muted">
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
