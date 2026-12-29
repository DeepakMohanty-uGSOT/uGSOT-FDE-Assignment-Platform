import type { TestCase } from "@/lib/types";

const storage = { group: "storage" } as const;

/** Reads what the student wrote. The usual mistakes get an explanation instead of a Python error. */
const READ_FILES = `
import csv, json, os
storage = load_module("storage")

def read_json(path, problem="The file does not hold JSON. Write it with json.dump(tasks, file)"):
    check_true(os.path.exists(path), "save_tasks did not write to the filename it was given.")
    with open(path, encoding="utf-8") as file:
        try:
            return json.load(file)
        except ValueError:
            check_true(False, problem)

def read_csv(path):
    check_true(os.path.exists(path), "export_tasks_to_csv did not write to the filename it was given.")
    with open(path, newline="", encoding="utf-8") as file:
        return list(csv.reader(file))

def rows_for(tasks):
    return [[str(value) for value in task.values()] for task in tasks]

HEADER = ["task_id", "title", "description", "status", "priority"]
`;

const OTHER_TASKS = `
tasks = [
    {"task_id": 12, "title": "Caf\\u00e9 menu", "description": "Tea, coffee and cake", "status": "Completed", "priority": "Urgent"},
    {"task_id": 5, "title": "Call supplier", "description": "", "status": "Pending", "priority": "Normal"},
]
`;

export const tests: TestCase[] = [
  {
    ...storage,
    id: "save-json",
    name: "save_tasks writes the tasks to the file as JSON",
    category: "file",
    visible: true,
    code: `${READ_FILES}
path = temp_path("data.json")
check_equal(storage.save_tasks(sample_tasks(), path), True, "save_tasks should return True.")
check_equal(read_json(path), sample_tasks(), "The file should hold the same tasks.")
`,
  },
  {
    ...storage,
    id: "save-replace",
    name: "save_tasks replaces the old contents of the file",
    category: "file",
    visible: true,
    code: `${READ_FILES}
path = temp_path("data.json")
storage.save_tasks(sample_tasks(), path)
storage.save_tasks(sample_tasks()[:1], path)
problem = 'After saving twice, only the second list should be in the file. Open it with "w".'
check_equal(read_json(path, problem), sample_tasks()[:1], problem)
`,
  },
  {
    ...storage,
    id: "save-empty",
    name: "An empty task list can be saved and loaded",
    category: "empty",
    visible: true,
    code: `${READ_FILES}
path = temp_path("data.json")
check_equal(storage.save_tasks([], path), True, "Saving an empty list should return True.")
check_equal(read_json(path), [], "An empty list should be written to the file too.")
check_equal(storage.load_tasks(path), [], "Loading it again should give an empty list.")
`,
  },
  {
    ...storage,
    id: "load-json",
    name: "load_tasks returns the tasks from the file",
    category: "file",
    visible: true,
    code: `${READ_FILES}
path = temp_path("data.json")
with open(path, "w", encoding="utf-8") as file:
    json.dump(sample_tasks(), file)
check_equal(storage.load_tasks(path), sample_tasks(), "load_tasks should return the list of tasks from the file it is given.")
`,
  },
  {
    ...storage,
    id: "load-missing",
    name: "load_tasks returns an empty list for a missing file",
    category: "missing",
    visible: true,
    code: `${READ_FILES}
path = temp_path("not_here.json")
check_equal(storage.load_tasks(path), [], "A missing file should give an empty list.")
check_true(not os.path.exists(path), "load_tasks should not create the missing file.")
`,
  },
  {
    ...storage,
    id: "csv-normal",
    name: "export_tasks_to_csv writes the report and returns the number of tasks",
    category: "file",
    visible: true,
    code: `${READ_FILES}
path = temp_path("report.csv")
check_equal(storage.export_tasks_to_csv(sample_tasks(), path), 3, "The function should return the number of tasks.")
rows = read_csv(path)
check_equal(rows[:1], [HEADER], "The first row should hold the column names.")
check_equal(rows[1:], rows_for(sample_tasks()), "Below the column names there should be one row for each task.")
`,
  },
  {
    ...storage,
    id: "csv-empty",
    name: "export_tasks_to_csv works with an empty list",
    category: "empty",
    visible: true,
    code: `${READ_FILES}
path = temp_path("report.csv")
check_equal(storage.export_tasks_to_csv([], path), 0, "An empty list has 0 tasks.")
check_equal(read_csv(path), [HEADER], "Only the row with the column names was expected.")
`,
  },
  {
    ...storage,
    id: "csv-commas",
    name: "export_tasks_to_csv keeps a comma inside its column",
    category: "boundary",
    visible: true,
    code: `${READ_FILES}
path = temp_path("report.csv")
tasks = sample_tasks()[:1]
tasks[0].update(title="Plan, build, test", description="Today, tomorrow")
storage.export_tasks_to_csv(tasks, path)
check_equal(read_csv(path)[1:], rows_for(tasks), "A comma should not split the title or description. Write the row with writer.writerow([...])")
`,
  },
  {
    ...storage,
    id: "app-restart",
    name: "Your finished program remembers tasks after a restart",
    category: "app",
    visible: true,
    code: `
run_app(["1", "1", "Prepare report", "First draft", "", "6"])
run_app(["1", "2", "Fix login", "", "Urgent", "4", "1", "6"])
reply = run_app(["2", "6"]).replies[0]
check_true("1. Prepare report | Completed | Normal" in reply, "Task 1 was not remembered. Check save_tasks and load_tasks.")
check_true("2. Fix login | Pending | Urgent" in reply, "Task 2 was not remembered. Check save_tasks and load_tasks.")
`,
  },
  {
    ...storage,
    id: "storage-other",
    name: "Saving and loading work with other tasks and filenames",
    category: "file",
    visible: false,
    code: `${READ_FILES}${OTHER_TASKS}
monday, friday = temp_path("monday.json"), temp_path("friday.json")
check_equal(storage.save_tasks(tasks, monday), True, "save_tasks should return True.")
check_equal(storage.save_tasks(tasks[1:], friday), True, "save_tasks should return True.")
check_equal(storage.load_tasks(monday), tasks, "monday.json should still hold both tasks.")
check_equal(storage.load_tasks(friday), tasks[1:], "friday.json should hold one task.")
`,
  },
  {
    ...storage,
    id: "csv-other",
    name: "The report works with other tasks",
    category: "file",
    visible: false,
    code: `${READ_FILES}${OTHER_TASKS}
path = temp_path("friday.csv")
check_equal(storage.export_tasks_to_csv(tasks, path), 2, "There are 2 tasks in this list.")
check_equal(read_csv(path), [HEADER] + rows_for(tasks), "The report does not match the tasks.")
`,
  },
];
