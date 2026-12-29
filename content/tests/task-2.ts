import type { TestCase } from "@/lib/types";

const base = { group: "queries" } as const;

const OTHER_TASKS = `
tasks = [
    {"task_id": 14, "title": "Order laptops", "description": "", "status": "Completed", "priority": "Normal"},
    {"task_id": 9, "title": "Call supplier", "description": "", "status": "Completed", "priority": "Urgent"},
    {"task_id": 21, "title": "Book a room", "description": "", "status": "Pending", "priority": "Normal"},
]
first, second, third = tasks
`;

export const tests: TestCase[] = [
  {
    ...base,
    id: "count-sample",
    name: "count_pending_tasks counts the pending tasks",
    category: "normal",
    visible: true,
    needs: ["count_pending_tasks"],
    code: `
check_equal(count_pending_tasks(sample_tasks()), 2, "Two sample tasks are pending.")
`,
  },
  {
    ...base,
    id: "count-edges",
    name: "count_pending_tasks returns 0 when nothing is pending",
    category: "boundary",
    visible: true,
    needs: ["count_pending_tasks"],
    code: `
check_equal(count_pending_tasks([]), 0, "An empty list has 0 pending tasks.")
check_equal(count_pending_tasks(sample_tasks()[1:2]), 0, "The only task in this list is completed.")
`,
  },
  {
    ...base,
    id: "filter-status",
    name: "get_tasks_by_status returns the tasks with that status",
    category: "normal",
    visible: true,
    needs: ["get_tasks_by_status"],
    code: `
tasks = sample_tasks()
first, second, third = tasks
check_equal(get_tasks_by_status(tasks, "Pending"), [first, third], "Tasks 1 and 3 are pending in the sample data.")
check_equal(get_tasks_by_status(tasks, "Completed"), [second], "Only task 2 is completed. Use the status parameter.")
check_equal(tasks, sample_tasks(), "Put the matches in a new list. The list you were given should not change.")
`,
  },
  {
    ...base,
    id: "filter-none",
    name: "get_tasks_by_status returns an empty list when nothing matches",
    category: "empty",
    visible: true,
    needs: ["get_tasks_by_status"],
    code: `
check_equal(get_tasks_by_status(sample_tasks()[:1], "Completed"), [], "No task in this list is completed.")
check_equal(get_tasks_by_status([], "Pending"), [], "An empty list has no pending tasks.")
`,
  },
  {
    ...base,
    id: "search-case",
    name: "search_tasks ignores upper and lower case",
    category: "normal",
    visible: true,
    needs: ["search_tasks"],
    code: `
tasks = sample_tasks()
check_equal(search_tasks(tasks, "report"), [tasks[0]], 'search_tasks(tasks, "report") should find task 1.')
check_equal(search_tasks(tasks, "REPORT"), [tasks[0]], 'search_tasks(tasks, "REPORT") should find task 1. Use .lower() on the keyword.')
check_equal(search_tasks(tasks, "prepare"), [tasks[0]], 'search_tasks(tasks, "prepare") should find task 1. Use .lower() on the title too.')
`,
  },
  {
    ...base,
    id: "search-part",
    name: "search_tasks finds every title that contains the text",
    category: "boundary",
    visible: true,
    needs: ["search_tasks"],
    code: `
tasks = sample_tasks()
check_equal(search_tasks(tasks, "ment"), [tasks[1], tasks[2]], 'Titles 2 and 3 both have "ment" inside a longer word.')
`,
  },
  {
    ...base,
    id: "search-empty-keyword",
    name: "search_tasks returns an empty list for an empty keyword",
    category: "empty",
    visible: true,
    needs: ["search_tasks"],
    code: `
check_equal(search_tasks(sample_tasks(), ""), [], "An empty keyword should give an empty list.")
`,
  },
  {
    ...base,
    id: "search-none",
    name: "search_tasks returns an empty list when nothing matches",
    category: "missing",
    visible: true,
    needs: ["search_tasks"],
    code: `
check_equal(search_tasks(sample_tasks(), "invoice"), [], 'No sample title contains "invoice".')
check_equal(search_tasks([], "report"), [], "An empty list has no matches.")
`,
  },
  {
    ...base,
    id: "update-existing",
    name: "update_task_status changes the status and returns True",
    category: "normal",
    visible: true,
    needs: ["update_task_status"],
    code: `
tasks = sample_tasks()
check_equal(update_task_status(tasks, 1, "Completed"), True, "update_task_status(tasks, 1, \\"Completed\\") should return True.")
check_equal(tasks[0]["status"], "Completed", "The status of task 1 was not changed in the list.")
check_equal(update_task_status(tasks, 2, "Pending"), True, "update_task_status(tasks, 2, \\"Pending\\") should return True.")
check_equal(tasks[1]["status"], "Pending", "Task 2 should be Pending now. Use the new_status parameter.")
`,
  },
  {
    ...base,
    id: "update-only-one",
    name: "update_task_status changes only the requested task",
    category: "boundary",
    visible: true,
    needs: ["update_task_status"],
    code: `
tasks = sample_tasks()
expected = sample_tasks()
expected[2]["status"] = "Completed"
update_task_status(tasks, 3, "Completed")
check_equal(tasks, expected, "Only the status of task 3 should change.")
`,
  },
  {
    ...base,
    id: "update-missing",
    name: "update_task_status returns False for an unknown ID",
    category: "missing",
    visible: true,
    needs: ["update_task_status"],
    code: `
tasks = sample_tasks()
check_equal(update_task_status(tasks, 99, "Completed"), False, "There is no task 99.")
check_equal(tasks, sample_tasks(), "No task should change when the ID is unknown.")
check_equal(update_task_status([], 1, "Completed"), False, "An empty list has no task 1.")
`,
  },
  {
    ...base,
    id: "filter-other",
    name: "Counting and filtering work with other tasks",
    category: "normal",
    visible: false,
    needs: ["count_pending_tasks", "get_tasks_by_status"],
    code: `${OTHER_TASKS}
check_equal(count_pending_tasks(tasks), 1, "Only task 21 is pending in this list.")
check_equal(get_tasks_by_status(tasks, "Completed"), [first, second], "Tasks 14 and 9 are completed in this list.")
check_equal(get_tasks_by_status(tasks, "Pending"), [third], "Only task 21 is pending in this list.")
`,
  },
  {
    ...base,
    id: "search-other",
    name: "Searching and updating work with other tasks",
    category: "normal",
    visible: false,
    needs: ["search_tasks", "update_task_status"],
    code: `${OTHER_TASKS}
check_equal(search_tasks(tasks, "CALL"), [second], 'Only the title "Call supplier" contains "CALL".')
check_equal(search_tasks(tasks, "o"), [first, third], 'Titles 14 and 21 contain the letter "o".')
check_equal(update_task_status(tasks, 21, "Completed"), True, "Task 21 is in this list, so the answer should be True.")
check_equal([task["status"] for task in tasks], ["Completed"] * 3, "All three tasks should be completed now.")
`,
  },
];
