import type { TaskDefinition } from "@/lib/types";

/** Given to students complete. It connects their Task 3 classes and Task 4 functions. */
const MAIN = `# This file is written for you. It uses your code from task.py and storage.py.
from storage import export_tasks_to_csv, load_tasks, save_tasks
from task import Task, TaskManager, UrgentTask

DATA_FILE = "tasks.json"
REPORT_FILE = "task_report.csv"

MENU = """
1. Add task
2. View all tasks
3. Search tasks
4. Mark a task as completed
5. Export CSV report
6. Exit"""


def make_task(task_id, title, description, priority):
    if priority == "Urgent":
        return UrgentTask(task_id, title, description)
    return Task(task_id, title, description)


def load_manager():
    manager = TaskManager()
    for record in load_tasks(DATA_FILE):
        task = make_task(record["task_id"], record["title"], record["description"], record["priority"])
        if record["status"] == "Completed":
            task.mark_completed()
        manager.add_task(task)
    return manager


def get_records(manager):
    return [task.get_details() for task in manager.get_all_tasks()]


def show(records):
    if not records:
        print("No tasks to show.")
    for record in records:
        print(f"{record['task_id']}. {record['title']} | {record['status']} | {record['priority']}")


def ask_for_id():
    try:
        return int(input("Task ID: "))
    except ValueError:
        print("The ID must be a number.")
        return None


def add_task(manager):
    task_id = ask_for_id()
    if task_id is None:
        return
    title = input("Title: ").strip()
    description = input("Description: ")
    priority = input("Priority (Normal or Urgent): ").strip().capitalize()
    if title == "":
        print("The title cannot be empty.")
    elif manager.add_task(make_task(task_id, title, description, priority)):
        print("Task added.")
    else:
        print("That ID is already used.")


def complete_task(manager):
    task = manager.find_task(ask_for_id())
    if task is None:
        print("Task not found.")
    else:
        task.mark_completed()
        print("Task completed.")


def main():
    manager = load_manager()
    while True:
        print(MENU)
        choice = input("Choose an option: ").strip()
        if choice == "1":
            add_task(manager)
        elif choice == "2":
            show(get_records(manager))
        elif choice == "3":
            keyword = input("Keyword: ").lower()
            show([record for record in get_records(manager) if keyword in record["title"].lower()])
        elif choice == "4":
            complete_task(manager)
        elif choice == "5":
            count = export_tasks_to_csv(get_records(manager), REPORT_FILE)
            print(f"{count} tasks written to {REPORT_FILE}.")
        elif choice == "6":
            print("Goodbye.")
            break
        else:
            print("Please choose a number from 1 to 6.")
        save_tasks(get_records(manager), DATA_FILE)


if __name__ == "__main__":
    main()
`;

export const task4: TaskDefinition = {
  id: 4,
  slug: "task-4",
  title: "Save, Load and Complete the Application",
  shortTitle: "Save and deliver",
  marks: 25,
  completionRule: "all-tests-pass",
  customerRequirement:
    "The manager does not want to lose the tasks when the program closes. Save them to a file, load them again, and make a simple report that opens in a spreadsheet.",
  problem: [
    "Complete three short functions in storage.py. That is the only file you need to change.",
    "The other tabs show the rest of your project. task.py holds your classes from Task 3, and main.py is a menu program that is already written for you. When your functions work, you have a complete application.",
  ],
  mode: "project",
  files: [
    {
      name: "storage.py",
      code: `import csv
import json


def save_tasks(tasks, filename):
    with open(filename, "w", encoding="utf-8") as file:
        # Step 1: write the tasks with json.dump(tasks, file)
        pass
    # Step 2: return True


def load_tasks(filename):
    try:
        with open(filename, "r", encoding="utf-8") as file:
            # Step 1: read the tasks with json.load(file) and return them
            pass
    except FileNotFoundError:
        # Step 2: there is no file yet, so return an empty list
        pass


def export_tasks_to_csv(tasks, filename):
    with open(filename, "w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file)
        writer.writerow(["task_id", "title", "description", "status", "priority"])
        # Step 1: loop over the tasks and write one row for each:
        #         writer.writerow([task["task_id"], task["title"], ...])
    # Step 2: return the number of tasks with len(tasks)
`,
    },
    { name: "task.py", carryFrom: 3, code: "# Your classes from Task 3 appear here.\n" },
    { name: "main.py", code: MAIN },
  ],
  contract: [
    {
      name: "save_tasks",
      signature: "save_tasks(tasks, filename)",
      input: "A list of task dictionaries and the name of the file.",
      output: "True, after the tasks are written.",
      sideEffects: "Writes the list to the file as JSON. Old contents are replaced.",
      errors: "None.",
    },
    {
      name: "load_tasks",
      signature: "load_tasks(filename)",
      input: "The name of the file.",
      output: "The list of tasks from the file. If the file does not exist, return an empty list and do not create it.",
      sideEffects: "None.",
      errors: "None.",
    },
    {
      name: "export_tasks_to_csv",
      signature: "export_tasks_to_csv(tasks, filename)",
      input: "A list of task dictionaries and the name of the file.",
      output: "The number of tasks written.",
      sideEffects:
        "Writes a CSV file. The first row holds the column names: task_id, title, description, status, priority. Each task is one row below it, so an empty list gives only the first row. A comma inside a title or description stays in its column, which csv.writer does for you.",
      errors: "None.",
    },
  ],
  inputRules: ["The list of tasks may be empty."],
  outputRules: ["Use the filename you are given. Do not write a fixed name inside the functions."],
  examples: [
    {
      title: "Save, load and export",
      kind: "normal",
      code: `save_tasks(tasks, "tasks.json")                  # True
load_tasks("tasks.json")                         # the same tasks
export_tasks_to_csv(tasks, "task_report.csv")    # 3`,
    },
    {
      title: "No file yet, or no tasks",
      kind: "edge",
      code: `load_tasks("not_here.json")                      # []
export_tasks_to_csv([], "task_report.csv")       # 0`,
    },
  ],
  acceptance: [
    "Saved tasks can be loaded again. Saving replaces the old contents of the file.",
    "A missing file gives an empty list instead of an error.",
    "The report has the column names and one row for each task, also when a title or description contains a comma.",
    "An empty list of tasks can be saved and exported.",
    "The finished program still has its tasks after a restart.",
  ],
  hints: [
    {
      text: "Write a list to a JSON file and read it back.",
      code: 'with open("pets.json", "w") as file:\n    json.dump(["Milo", "Luna"], file)\n\nwith open("pets.json", "r") as file:\n    pets = json.load(file)',
    },
    {
      text: "Do something else when a file is missing.",
      code: 'try:\n    file = open("missing.txt")\nexcept FileNotFoundError:\n    print("No file yet")',
    },
    {
      text: "Write rows to a CSV file.",
      code: 'writer = csv.writer(file)\nfor pet in pets:\n    writer.writerow([pet["name"], pet["age"]])',
    },
  ],
  concepts: [
    { area: "Working with files", items: "with open(), JSON and CSV" },
    { area: "Error handling", items: "try and except for a missing file" },
    { area: "Modules", items: "How main.py imports your code, and __name__" },
    { area: "Git and GitHub", items: "Publishing your project, explained when you finish" },
  ],
  conceptsNotRequired: "You do not need to write the menu. Read main.py to see how the parts fit together.",
  checkpoint: [
    {
      question: "Which file mode adds to the end of a file instead of replacing it?",
      options: ['"r"', '"w"', '"a"'],
      answer: 2,
      explanation: '"a" appends. "w" empties the file first. "r" only reads.',
    },
    {
      question: "When does the finally block run?",
      code: 'try:\n    tasks = load_tasks("tasks.json")\nexcept ValueError:\n    tasks = []\nelse:\n    print("Loaded")\nfinally:\n    print("Ready")',
      options: ["Only if there was an error", "Only if there was no error", "Always"],
      answer: 2,
      explanation: "finally always runs. else runs only when the try block raised nothing.",
    },
    {
      question: "main.py is imported by another file. What is __name__ inside main.py?",
      options: ['"__main__"', '"main"', "None"],
      answer: 1,
      explanation: 'It is the module\'s name. It is "__main__" only when you run the file directly.',
    },
    {
      question: "Which commit message is the most useful to a teammate?",
      options: ["update", "Save tasks to a JSON file", "final final version"],
      answer: 1,
      explanation: "It says what changed, so someone reading the history does not need to open the code.",
    },
  ],
  groups: [{ id: "storage", title: "Saving and loading", marks: 25 }],
};
