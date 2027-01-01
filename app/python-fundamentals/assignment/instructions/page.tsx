import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Label } from "@/components/Label";
import { StartLink } from "@/components/StartLink";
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

const notes = "text-body";

export default function InstructionsPage() {
  return (
    <>
      <main>
        <section className="hero-lines grid items-end gap-x-16 gap-y-4 px-(--side) pt-12 pb-8 lg:grid-cols-[7fr_5fr] lg:pt-14">
          <div>
            <Label>{assignment.title}</Label>
            <h1 className="title-hero mt-5">
              How it <span className="text-accent">works</span>
            </h1>
          </div>
          <p className="text-lg text-[#3f3f46] lg:pb-2 lg:text-xl">Every task follows the same five steps.</p>
        </section>

        <div className="grid gap-x-16 gap-y-12 px-(--side) pt-4 lg:grid-cols-[7fr_5fr]">
          <ol className="border-t border-line">
            {steps.map(([title, text], index) => (
              <li key={title} className="flex gap-6 border-b border-line py-6">
                <span aria-hidden className="w-7 shrink-0 pt-0.5 font-semibold text-accent tabular-nums">
                  0{index + 1}
                </span>
                <div>
                  <h2 className="title-card">{title}</h2>
                  <p className="mt-1.5 text-body">{text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="space-y-8 self-start rounded-sm border border-line bg-panel p-6 sm:p-8">
            <section>
              <h2 className="title-card">What must stay the same</h2>
              <p className={`mt-2 ${notes}`}>
                Keep every function name, class name and parameter exactly as given, and return exactly what the task
                describes. The checks call your code by those names.
              </p>
            </section>
            <section>
              <h2 className="title-card">What is up to you</h2>
              <p className={`mt-2 ${notes}`}>
                Everything inside. A for loop, a comprehension or a helper function are all fine. Your code is judged by
                what it does, never by how it is written.
              </p>
            </section>
            <section>
              <h2 className="title-card">Good to know</h2>
              <ul className={`mt-2 list-disc space-y-2 pl-5 marker:text-accent ${notes}`}>
                <li>
                  Use print() to look at a value. In Tasks 1 to 3, input() is not available, so call your functions with
                  fixed values.
                </li>
                <li>Your code and progress are saved in this browser only.</li>
                <li>Python runs on your own computer. The first load can take a minute on a slow connection.</li>
                <li>This is practice, not an exam. The checks are part of the page, so they are not secret.</li>
              </ul>
            </section>
          </div>
        </div>

        <div className="px-(--side) pt-10 pb-20">
          <StartLink from="instructions" />
        </div>
      </main>
      <Footer />
    </>
  );
}
