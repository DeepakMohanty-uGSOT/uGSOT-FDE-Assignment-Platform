import type { TaskDefinition, TaskId } from "@/lib/types";
import { task1 } from "./task-1";
import { task2 } from "./task-2";
import { task3 } from "./task-3";
import { task4 } from "./task-4";

export const assignment = {
  topic: "Python Fundamentals",
  number: "001",
  title: "TaskFlow",
  level: "Beginner",
  summary: "Build a small command-line task manager for a company that has outgrown its notebooks.",
  scenario: [
    "A small software company manages its daily work using notebooks and scattered spreadsheets. The manager finds it difficult to see which tasks are pending, which are completed and whether a particular task has already been recorded.",
    "You are the junior Forward Deployed Engineer (FDE) on this project. Your job is to understand the problem and build a small, simple Python program that helps the company organise its tasks.",
  ],
  build:
    "TaskFlow is a single-user command-line application. It adds tasks, lists them, searches them, changes their status, filters them, and saves them to a file so nothing is lost when the program closes.",
  outOfScope:
    "There is no login, web page, database, deadline or notification to build. Keep it small and make it correct.",
  outcome:
    "A working TaskFlow project you can run on your own computer and publish on GitHub, plus five badges to share.",
};

export const tasks: readonly TaskDefinition[] = [task1, task2, task3, task4];

export const totalMarks = tasks.reduce((sum, task) => sum + task.marks, 0);

export const getTask = (id: TaskId) => tasks[id - 1];

export const findTaskBySlug = (slug: string) => tasks.find((task) => task.slug === slug);
