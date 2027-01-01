"use client";

import { ArrowRight, Award, Download, Github, Medal, Share2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { achievements, findAchievement } from "@/content/achievements";
import { assignment } from "@/content/assignment";
import { downloadBlob } from "@/lib/download";
import { taskPath } from "@/lib/paths";
import { achievedAt, currentTask, totalScore, type Progress } from "@/lib/progress";
import { projectFiles } from "@/lib/project";
import { formatDay, IMAGE_SIZE, imagePath, localDay } from "@/lib/share";
import type { TaskDefinition } from "@/lib/types";
import { createZip } from "@/lib/zip";
import { AchievementDialog, type Celebration } from "./AchievementDialog";
import { Badge } from "./Badge";
import { Bar } from "./Bar";
import { Intro } from "./Intro";
import { Notice } from "./Notice";
import { SectionTitle } from "./SectionTitle";
import { ShareButtons } from "./ShareButtons";
import { CARD, CODE_INLINE, CODE_OUTPUT, PRIMARY } from "./ui";
import { useProgress } from "./use-progress";

const TOTAL_MARKS = 100;

type TaskRow = Pick<TaskDefinition, "id" | "title" | "marks">;

export function Completion({ tasks }: { tasks: TaskRow[] }) {
  const progress = useProgress();
  if (!progress) return <div className="min-h-[40rem]" />;
  const next = currentTask(progress);
  if (next) {
    return (
      <Notice
        icon={Award}
        eyebrow={assignment.title}
        title="Not finished yet"
        text="Your result appears here when all four tasks are complete."
      >
        <Link href={taskPath(next)} className={PRIMARY}>
          Go to Task {next}
          <ArrowRight aria-hidden className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
      </Notice>
    );
  }
  return <Result progress={progress} tasks={tasks} />;
}

function Result({ progress, tasks }: { progress: Progress; tasks: TaskRow[] }) {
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
      <Intro dark eyebrow={`${assignment.title} complete`} title={`Well done, ${progress.name}`}>
        You completed {assignment.title} on {date} with a final score of {score} / {TOTAL_MARKS}, and earned the special
        badge.
      </Intro>

      {/* The last card of each column takes the free space, so both columns end together. */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- already the exact size */}
          <img
            src={imagePath(achievement.id, details)}
            {...IMAGE_SIZE}
            alt={`Your certificate: ${progress.name} completed ${assignment.title} on ${date}`}
            className="h-auto w-full shrink-0 rounded-2xl border border-border bg-surface-sunken shadow-card"
          />
          <section className={`${CARD} flex flex-1 flex-col p-4 shadow-card`}>
            <SectionTitle icon={Medal}>Your badges</SectionTitle>
            <ul className="mt-3 grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
              {achievements.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-xl border border-border bg-surface p-3 text-center transition-colors hover:border-border-strong hover:bg-surface-hover"
                    onClick={() =>
                      setOpen({
                        achievement: item,
                        details: { name: progress.name, day: localDay(achievedAt(progress, item.task)!) },
                      })
                    }
                  >
                    <Badge id={item.id} size={72} />
                    <span>
                      <span className="block text-sm leading-snug font-bold">{item.badge}</span>
                      <span className="mt-0.5 block text-[12px] leading-snug text-text-muted">{item.title}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:flex lg:flex-col">
          <section className={`${CARD} p-4 shadow-card`}>
            <SectionTitle icon={Share2}>Share your certificate</SectionTitle>
            <div className="mt-3">
              <ShareButtons achievement={achievement} details={details} />
            </div>
          </section>
          <section className={`${CARD} flex flex-1 flex-col p-4 shadow-card`}>
            <SectionTitle icon={Award}>Your result</SectionTitle>
            <p className="mt-2 text-[34px] leading-none font-light">
              {score}
              <span className="text-[18px] text-text-subtle"> / {TOTAL_MARKS}</span>
            </p>
            <ul className="mt-2 flex flex-1 flex-col divide-y divide-border">
              {tasks.map(({ id, title, marks }) => {
                const earned = progress.tasks[id]?.score ?? 0;
                return (
                  <li key={id} className="flex flex-1 flex-col justify-center py-2.5">
                    <p className="flex items-baseline justify-between gap-3 text-[13px]">
                      <span className="truncate text-text-muted">{title}</span>
                      <span className="shrink-0 font-semibold tabular-nums">
                        {earned} <span className="font-normal text-text-subtle">/ {marks}</span>
                      </span>
                    </p>
                    <Bar percent={(earned / marks) * 100} className="mt-1.5 h-1.5" />
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
      {open && <AchievementDialog celebration={open} onClose={() => setOpen(null)} />}

      <section className={`${CARD} grid gap-x-8 gap-y-5 p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]`}>
        <div>
          <SectionTitle icon={Github}>Publish your project</SectionTitle>
          <p className="mt-2 max-w-[62ch] text-[13.5px] leading-relaxed text-text-muted">
            Put your work on GitHub so others can see it. This part is not marked, because the site cannot see your
            repository.
          </p>
          <button type="button" className={`${PRIMARY} mt-4`} onClick={downloadProject}>
            <Download aria-hidden className="h-4 w-4" />
            Download project (.zip)
          </button>
        </div>
        <ol className="min-w-0 list-decimal space-y-3 pl-5 text-[14px] leading-relaxed marker:font-bold marker:text-brand">
          <li>
            Unzip it, open a terminal in the taskflow folder and run <code className={CODE_INLINE}>python main.py</code>
            . Try the menu, and choose 5 to create task_report.csv.
          </li>
          <li>Finish README.md in your own words.</li>
          <li>
            Create an empty repository on GitHub, then make a few meaningful commits and push them.
            <pre className={`${CODE_OUTPUT} mt-2.5`} tabIndex={0}>{`git init -b main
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
