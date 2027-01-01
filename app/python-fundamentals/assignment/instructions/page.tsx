import { Check, ListOrdered, Lock, PencilLine, Info } from "lucide-react";
import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Intro } from "@/components/Intro";
import { SectionTitle } from "@/components/SectionTitle";
import { StartLink } from "@/components/StartLink";
import { CARD } from "@/components/ui";
import { assignment } from "@/content/assignment";

export const metadata: Metadata = { title: "Instructions" };

const steps = [
  ["Read the requirement", "The left side of each task says what the customer needs and what each function must do."],
  [
    "Write your code",
    "The editor on the right has part of the code and shows the next steps as comments. Fill in what is missing.",
  ],
  [
    "Run Code",
    "This checks every rule of the task with example values. Use it as often as you like. It does not affect your score.",
  ],
  [
    "Submit Solution",
    "This checks the same rules, adds a few other values and records your score. When everything passes, the next task opens.",
  ],
  [
    "Fix and submit again",
    "If a check fails, read what was expected, change your code and resubmit. Your best score is kept.",
  ],
];

const goodToKnow = [
  "Use print() to look at a value. In Tasks 1 to 3, input() is not available, so call your functions with fixed values.",
  "Your code and progress are saved in this browser only.",
  "Python runs on your own computer. The first load can take a minute on a slow connection.",
  "This is practice, not an exam. The checks are part of the page, so they are not secret.",
];

export default function InstructionsPage() {
  return (
    <>
      <main className="space-y-4 px-4 pb-6">
        <Intro eyebrow={assignment.title} title="How it works" footer={<StartLink from="instructions" />}>
          Every task follows the same five steps.
        </Intro>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <section className={`${CARD} p-5`}>
            <SectionTitle icon={ListOrdered}>The five steps</SectionTitle>
            <ol className="mt-3 space-y-2.5">
              {steps.map(([title, text], index) => (
                <li key={title} className="flex gap-3 rounded-xl border border-border bg-canvas p-4">
                  <span
                    aria-hidden
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-tint text-[12px] font-extrabold text-brand tabular-nums"
                  >
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-[14px] font-bold">{title}</h3>
                    <p className="mt-0.5 text-[13.5px] leading-relaxed text-text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <div className={`${CARD} space-y-6 p-5 text-[13.5px] leading-relaxed`}>
            <section>
              <SectionTitle icon={Lock}>What must stay the same</SectionTitle>
              <p className="mt-2">
                Keep every function name, class name and parameter exactly as given, and return exactly what the task
                describes. The checks call your code by those names.
              </p>
            </section>
            <section>
              <SectionTitle icon={PencilLine}>What is up to you</SectionTitle>
              <p className="mt-2">
                Everything inside. A for loop, a comprehension or a helper function are all fine. Your code is judged by
                what it does, never by how it is written.
              </p>
            </section>
            <section>
              <SectionTitle icon={Info}>Good to know</SectionTitle>
              <ul className="mt-2 space-y-1.5">
                {goodToKnow.map((text) => (
                  <li key={text} className="flex gap-2">
                    <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    {text}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
