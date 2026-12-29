import type { Metadata } from "next";
import { AssignmentCard } from "@/components/AssignmentCard";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Label } from "@/components/Label";
import { assignment, tasks, totalMarks } from "@/content/assignment";
import { modules } from "@/content/modules";
import { MODULE_PATH } from "@/lib/paths";

export const metadata: Metadata = { title: assignment.topic };

const { number } = modules.find(({ open }) => open?.href === MODULE_PATH)!;

/** What the finished program looks like when a student runs it. */
function FinishedProgram() {
  const rows = [
    ["1", "Prepare project report", "Pending"],
    ["2", "Review deployment checklist", "Completed"],
    ["3", "Update documentation", "Pending"],
  ];
  return (
    <figure className="hidden lg:block">
      <div className="overflow-hidden rounded-sm bg-night font-mono text-[0.8125rem] leading-6 text-night-muted shadow-[0_24px_48px_-24px_rgb(5_5_5/0.55)]">
        <div className="flex items-center gap-1.5 border-b border-night-line bg-night-raised px-5 py-3">
          <span className="size-2.5 rounded-full bg-accent" />
          <span className="size-2.5 rounded-full bg-[#4a4a4a]" />
          <span className="size-2.5 rounded-full bg-[#4a4a4a]" />
          <span className="ml-3 text-xs">main.py</span>
        </div>
        <div className="px-6 py-5">
          <p className="text-white">
            <span className="text-[#ff6b6f]">$</span> python main.py
          </p>
          <p className="mt-2 truncate">1. Add task &nbsp; 2. View all tasks &nbsp; 3. Search tasks</p>
          <p className="text-white">Choose an option: 2</p>
          <div className="mt-2">
            {rows.map(([id, title, status]) => (
              <p key={id} className="flex justify-between gap-6 text-white">
                <span>
                  {id}. {title}
                </span>
                <span className={status === "Pending" ? "text-[#ff6b6f]" : "text-night-muted"}>{status}</span>
              </p>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-sm text-muted">The program you will have built by Task 4.</figcaption>
    </figure>
  );
}

export default function ModulePage() {
  const [first, ...rest] = assignment.topic.split(" ");
  return (
    <>
      <Header trail={[{ label: assignment.topic, href: MODULE_PATH }]} />
      <main>
        <section className="hero-lines grid items-center gap-14 px-(--side) pt-12 pb-10 lg:grid-cols-[6fr_5fr] lg:pt-14">
          <div>
            <Label>Module {number}</Label>
            <h1 className="title-hero mt-5">
              {first} <span className="text-accent">{rest.join(" ")}</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-[#3f3f46]">
              Practise Python on a real customer problem. Read what they need, write the code in your browser and see
              straight away what works.
            </p>
          </div>
          <FinishedProgram />
        </section>

        <section className="px-(--side) pt-6 pb-20">
          <h2 className="title-section">Assignments</h2>
          <AssignmentCard
            number={assignment.number}
            title={assignment.title}
            summary={assignment.summary}
            facts={[`${assignment.level} level`, `${tasks.length} tasks`, `${totalMarks} marks`]}
            tasks={tasks.map(({ id, shortTitle }) => ({ id, shortTitle }))}
          />
        </section>
      </main>
      <Footer />
    </>
  );
}
