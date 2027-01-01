import { Terminal } from "lucide-react";
import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ModuleHub } from "@/components/ModuleHub";
import { achievements } from "@/content/achievements";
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
    <figure className="flex flex-col overflow-hidden rounded-2xl border border-border bg-[#0f1117] text-[#e6e6e6]">
      <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-3 text-[12px] font-semibold text-white/70">
        <Terminal aria-hidden className="h-4 w-4" />
        main.py
      </div>
      <div className="flex-1 overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.6]">
        <p>
          <span className="text-red-300">$</span> python main.py
        </p>
        <p className="mt-2 truncate text-white/60">1. Add task &nbsp; 2. View all tasks &nbsp; 3. Search tasks</p>
        <p>Choose an option: 2</p>
        <div className="mt-2">
          {rows.map(([id, title, status]) => (
            <p key={id} className="flex justify-between gap-6">
              <span>
                {id}. {title}
              </span>
              <span className={status === "Pending" ? "text-red-300" : "text-white/60"}>{status}</span>
            </p>
          ))}
        </div>
      </div>
      <figcaption className="border-t border-white/10 px-4 py-3 text-[12px] text-white/60">
        The program you will have built by Task 4.
      </figcaption>
    </figure>
  );
}

export default function ModulePage() {
  return (
    <>
      <Header trail={[{ label: assignment.topic, href: MODULE_PATH }]} />
      <main className="space-y-4 px-4 pb-6">
        <ModuleHub
          number={number}
          topic={assignment.topic}
          text="Practise Python on a real customer problem. Read what they need, write the code in your browser and see straight away what works."
          assignment={{
            title: assignment.title,
            summary: assignment.summary,
            facts: [`${assignment.level} level`, `${tasks.length} tasks`, `${totalMarks} marks`],
          }}
          tasks={tasks.map(({ id, title, marks }) => ({
            id,
            title,
            marks,
            badge: achievements.find(({ task }) => task === id)!.badge,
          }))}
        >
          <FinishedProgram />
        </ModuleHub>
      </main>
      <Footer />
    </>
  );
}
