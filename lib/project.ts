import { sampleTasks } from "@/content/task-data";
import type { SourceFile } from "./types";

const readme = (name: string) => `# TaskFlow

A small command-line task manager written in Python by ${name}.

It replaces the notebooks and spreadsheets a small software company used to
track its daily work. Tasks are saved to a file, so they are still there the
next time the program starts.

## Run it

You need Python 3. There is nothing to install.

    python main.py

## What it does

- Add a task with a priority of Normal or Urgent
- View all tasks and search them by keyword
- Mark a task as Completed
- Export a CSV report

## Files

- main.py: the menu
- task.py: the Task, UrgentTask and TaskManager classes
- storage.py: saving, loading and the CSV report
- tasks.json: the saved tasks
- task_report.csv: the report, created by menu option 5

## What I learned

Write two or three sentences here in your own words.
`;

/** The student's Task 4 modules in the folder layout the assignment asks for. */
export function projectFiles(name: string, modules: SourceFile[]): SourceFile[] {
  return [
    ...modules,
    { name: "tasks.json", code: `${JSON.stringify(sampleTasks, null, 4)}\n` },
    { name: "README.md", code: readme(name) },
  ].map((file) => ({ name: `taskflow/${file.name}`, code: file.code }));
}
