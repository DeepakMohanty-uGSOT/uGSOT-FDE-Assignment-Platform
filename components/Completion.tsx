"use client";

import Link from "next/link";
import { useState } from "react";
import { achievements, findAchievement } from "@/content/achievements";
import { assignment } from "@/content/assignment";
import { downloadBlob } from "@/lib/download";
import { taskPath } from "@/lib/paths";
import { achievedAt, currentTask, totalScore, type Progress } from "@/lib/progress";
import { projectFiles } from "@/lib/project";
import { formatDay, IMAGE_SIZE, imagePath, localDay } from "@/lib/share";
import { createZip } from "@/lib/zip";
import { AchievementDialog, type Celebration } from "./AchievementDialog";
import { Arrow } from "./Arrow";
import { Badge } from "./Badge";
import { Label } from "./Label";
import { ShareButtons } from "./ShareButtons";
import { useProgress } from "./use-progress";

const TOTAL_MARKS = 100;

export function Completion() {
  const progress = useProgress();
  if (!progress) return <div className="min-h-[40rem]" />;
  const next = currentTask(progress);
  if (next) {
    return (
      <section className="hero-lines flex-1 px-(--side) py-20 text-center">
        <h1 className="title-page">
          Not finished <span className="text-accent">yet</span>
        </h1>
        <p className="mt-4 text-lg text-body">Your result appears here when all four tasks are complete.</p>
        <Link href={taskPath(next)} className="group btn btn-primary btn-large mt-8">
          Go to Task {next}
          <Arrow />
        </Link>
      </section>
    );
  }
  return <Result progress={progress} />;
}

function Result({ progress }: { progress: Progress }) {
  const [open, setOpen] = useState<Celebration | null>(null);
  const score = totalScore(progress);
  const achievement = findAchievement("taskflow")!;
  const details = { name: progress.name, day: localDay(achievedAt(progress)!) };
  const date = formatDay(details.day);

  const downloadProject = () => {
    const zip = createZip(projectFiles(progress.name, progress.tasks[4]?.passedFiles ?? []));
    downloadBlob(new Blob([zip], { type: "application/zip" }), "taskflow.zip");
  };

  return (
    <>
      <section className="hero-lines grid items-end gap-x-14 gap-y-4 px-(--side) pt-12 pb-9 lg:grid-cols-[7fr_5fr] lg:pt-14">
        <div>
          <Label>{assignment.title} complete</Label>
          <h1 className="title-hero mt-5">
            Well done, <span className="text-accent">{progress.name}</span>
          </h1>
        </div>
        <p className="max-w-2xl text-lg leading-relaxed text-[#3f3f46] lg:pb-1.5">
          You completed {assignment.title} on {date} with a final score of {score} / {TOTAL_MARKS}, and earned the
          special badge.
        </p>
      </section>

      <section className="grid gap-x-14 gap-y-8 px-(--side) pb-16 lg:grid-cols-[7fr_5fr]">
        {/* eslint-disable-next-line @next/next/no-img-element -- already the exact size */}
        <img
          src={imagePath(achievement.id, details)}
          {...IMAGE_SIZE}
          alt={`Your certificate: ${progress.name} completed ${assignment.title} on ${date}`}
          className="h-auto w-full self-start shadow-[0_0_0_1px_rgb(5_5_5/0.08),0_24px_48px_-28px_rgb(5_5_5/0.5)]"
        />
        <div>
          <h2 className="title-section mb-4">
            Share your <span className="text-accent">certificate</span>
          </h2>
          <ShareButtons achievement={achievement} details={details} />
        </div>
      </section>

      <section className="border-t border-line px-(--side) py-16">
        <h2 className="title-section">
          Your <span className="text-accent">badges</span>
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {achievements.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="panel flex h-full w-full flex-col items-center px-3 pt-6 pb-5 text-center transition-colors hover:border-ink"
                onClick={() =>
                  setOpen({
                    achievement: item,
                    details: { name: progress.name, day: localDay(achievedAt(progress, item.task)!) },
                  })
                }
              >
                <Badge id={item.id} size={120} />
                <span className="mt-4 font-semibold tracking-[-0.01em]">{item.badge}</span>
                <span className="mt-0.5 text-sm text-muted">{item.title}</span>
              </button>
            </li>
          ))}
        </ul>
        {open && <AchievementDialog celebration={open} onClose={() => setOpen(null)} />}
      </section>

      <section className="grid gap-x-14 gap-y-8 border-t border-line bg-panel px-(--side) py-16 lg:grid-cols-[4fr_7fr]">
        <div>
          <h2 className="title-section">
            Publish <span className="text-accent">your project</span>
          </h2>
          <p className="mt-3 text-body">
            Put your work on GitHub so others can see it. This part is not marked, because the site cannot see your
            repository.
          </p>
          <button type="button" className="btn btn-primary mt-6" onClick={downloadProject}>
            Download project (.zip)
          </button>
        </div>
        <ol className="min-w-0 list-decimal space-y-4 pl-5 text-body marker:font-semibold marker:text-accent-deep">
          <li>
            Unzip it, open a terminal in the taskflow folder and run <code className="code-inline">python main.py</code>
            . Try the menu, and choose 5 to create task_report.csv.
          </li>
          <li>Finish README.md in your own words.</li>
          <li>
            Create an empty repository on GitHub, then make a few meaningful commits and push them.
            <pre
              className="mt-3 overflow-x-auto rounded-sm bg-night px-5 py-4 font-mono text-[0.8125rem] leading-6 text-white/90"
              tabIndex={0}
            >{`git init -b main
git add task.py
git commit -m "Add task classes and manager"
git add storage.py main.py tasks.json task_report.csv
git commit -m "Add storage, CSV report and menu"
git add README.md
git commit -m "Describe how to run TaskFlow"
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main`}</pre>
          </li>
        </ol>
      </section>
    </>
  );
}
