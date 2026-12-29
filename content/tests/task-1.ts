import type { TestCase } from "@/lib/types";

const base = { group: "records" } as const;

/** Reads one key. If create_task did not return a dictionary, shows what it did return. */
const READ = `
def read(task, key):
    return task.get(key) if isinstance(task, dict) else task
`;

export const tests: TestCase[] = [
  {
    ...base,
    id: "create-valid",
    name: "create_task returns a complete task record",
    category: "normal",
    visible: true,
    needs: ["create_task"],
    code: `
check_equal(
    create_task(4, "Test application", "Run basic checks"),
    {"task_id": 4, "title": "Test application", "description": "Run basic checks",
     "status": "Pending", "priority": "Normal"},
    'create_task(4, "Test application", "Run basic checks") returned the wrong value.')
`,
  },
  {
    ...base,
    id: "title-trim",
    name: "create_task removes extra spaces from the title",
    category: "boundary",
    visible: true,
    needs: ["create_task"],
    code: `${READ}
check_equal(read(create_task(1, "  Prepare report  ", ""), "title"), "Prepare report",
            "Spaces around the title should be removed. strip() gives back new text, so save it: title = title.strip()")
`,
  },
  {
    ...base,
    id: "title-blank",
    name: "create_task returns None for a blank title",
    category: "invalid",
    visible: true,
    needs: ["create_task"],
    code: `
check_equal(create_task(5, "", ""), None, "An empty title should give None.")
check_equal(create_task(5, "   ", ""), None, "A title with only spaces should give None.")
`,
  },
  {
    ...base,
    id: "create-urgent",
    name: "create_task uses the priority it is given",
    category: "normal",
    visible: true,
    needs: ["create_task"],
    code: `${READ}
task = create_task(1, "Fix login", "", "Urgent")
check_equal(read(task, "priority"), "Urgent", "The priority parameter was not used.")
check_equal(read(task, "status"), "Pending", "A new task is always Pending.")
task = create_task(1, "Fix login", "", priority="Urgent")
check_equal(read(task, "priority"), "Urgent", 'priority="Urgent" should work too. Keep the parameter name priority.')
`,
  },
  {
    ...base,
    id: "find-existing",
    name: "find_task returns the task with the given ID",
    category: "normal",
    visible: true,
    needs: ["find_task"],
    code: `
tasks = sample_tasks()
check_same(find_task(tasks, 2), tasks[1], "find_task(tasks, 2) should return task 2 from the list.")
tasks.reverse()
check_same(find_task(tasks, 1), tasks[2], "Task 1 is the last one in this list. Compare the task_id of every task, not its position.")
`,
  },
  {
    ...base,
    id: "find-missing",
    name: "find_task returns None for a missing ID",
    category: "missing",
    visible: true,
    needs: ["find_task"],
    code: `
check_true(find_task(sample_tasks(), 1) is not None, "find_task(tasks, 1) should find a task before missing IDs can be checked.")
check_equal(find_task(sample_tasks(), 99), None, "find_task(tasks, 99) should return None.")
`,
  },
  {
    ...base,
    id: "add-new",
    name: "add_task adds a new task and returns True",
    category: "normal",
    visible: true,
    needs: ["add_task"],
    code: `
tasks = sample_tasks()
task = {"task_id": 4, "title": "Test application", "description": "", "status": "Pending", "priority": "Normal"}
check_equal(add_task(tasks, task), True, "add_task(tasks, task) should return True for a new ID.")
check_equal(tasks, sample_tasks() + [task], "The new task should be at the end of the list you were given.")
`,
  },
  {
    ...base,
    id: "add-duplicate",
    name: "add_task does not add a duplicate ID",
    category: "duplicate",
    visible: true,
    needs: ["add_task"],
    code: `
tasks = sample_tasks()
copy_of_three = {"task_id": 3, "title": "Another title", "description": "", "status": "Pending", "priority": "Normal"}
check_equal(add_task(tasks, copy_of_three), False, "add_task should return False when the ID is already used.")
check_equal(tasks, sample_tasks(), "The list should not change when the ID is already used.")
`,
  },
  {
    ...base,
    id: "get-all",
    name: "get_all_tasks returns every task in order",
    category: "normal",
    visible: true,
    needs: ["get_all_tasks"],
    code: `
check_equal(get_all_tasks(sample_tasks()), sample_tasks(), "get_all_tasks(tasks) returned the wrong list.")
`,
  },
  {
    ...base,
    id: "empty-list",
    name: "The list functions work with an empty list",
    category: "empty",
    visible: true,
    needs: ["find_task", "add_task", "get_all_tasks"],
    code: `
check_equal(find_task([], 1), None, "find_task([], 1) should return None.")
check_equal(get_all_tasks([]), [], "get_all_tasks([]) should return an empty list.")
tasks = []
task = {"task_id": 1, "title": "Fix login", "description": "", "status": "Pending", "priority": "Normal"}
check_equal(add_task(tasks, task), True, "Adding the first task to an empty list should return True.")
check_equal(tasks, [task], "The first task should be in the list now.")
`,
  },
  {
    ...base,
    id: "create-other",
    name: "create_task works with other values",
    category: "normal",
    visible: false,
    needs: ["create_task"],
    code: `
check_equal(
    create_task(27, " Call supplier ", "Ask about the delivery", "Urgent"),
    {"task_id": 27, "title": "Call supplier", "description": "Ask about the delivery",
     "status": "Pending", "priority": "Urgent"},
    'create_task(27, " Call supplier ", "Ask about the delivery", "Urgent") returned the wrong value.')
`,
  },
  {
    ...base,
    id: "list-other",
    name: "The list functions work with other tasks",
    category: "normal",
    visible: false,
    needs: ["find_task", "add_task", "get_all_tasks"],
    code: `
new = [{"task_id": number, "title": title, "description": "", "status": "Pending", "priority": "Normal"}
       for number, title in [(12, "Order laptops"), (5, "Call supplier"), (8, "Book a room")]]
tasks = []
for task in new:
    check_equal(add_task(tasks, task), True, "Every ID here is new, so add_task should return True.")
check_equal(add_task(tasks, dict(new[1])), False, "ID 5 is already used, so add_task should return False.")
check_equal(get_all_tasks(tasks), new, "The list should hold tasks 12, 5 and 8.")
check_same(find_task(tasks, 8), new[2], "find_task(tasks, 8) should return the last task from the list.")
check_equal(find_task(tasks, 1), None, "There is no task 1 in this list.")
`,
  },
];
