import type { TestCase } from "@/lib/types";

const base = { group: "classes" } as const;

export const tests: TestCase[] = [
  {
    ...base,
    id: "task-attributes",
    name: "Task stores its values",
    category: "oop",
    visible: true,
    needs: ["Task"],
    code: `
task = Task(1, "Prepare report", "First draft")
check_equal(task.task_id, 1, "task.task_id is wrong.")
check_equal(task.title, "Prepare report", "task.title is wrong.")
check_equal(task.description, "First draft", "task.description is wrong.")
check_equal(task.status, "Pending", "A new task should be Pending.")
check_equal(task.priority, "Normal", "A new task should be Normal.")
`,
  },
  {
    ...base,
    id: "task-complete",
    name: "mark_completed changes the status",
    category: "oop",
    visible: true,
    needs: ["Task"],
    code: `
task, other = Task(1, "Report", ""), Task(2, "Invoice", "")
task.mark_completed()
check_equal(task.status, "Completed", "The status should be Completed now.")
check_equal(other.status, "Pending", "Another Task object should not change.")
`,
  },
  {
    ...base,
    id: "task-details",
    name: "get_details returns a dictionary with the current values",
    category: "oop",
    visible: true,
    needs: ["Task"],
    code: `
task = Task(1, "Prepare report", "First draft")
check_equal(task.get_details(),
            {"task_id": 1, "title": "Prepare report", "description": "First draft",
             "status": "Pending", "priority": "Normal"},
            "task.get_details() returned the wrong value.")
task.mark_completed()
check_equal(task.get_details()["status"], "Completed", "After mark_completed() the details should show the new status. Use self.status.")
`,
  },
  {
    ...base,
    id: "urgent-details",
    name: "UrgentTask reports the Urgent priority",
    category: "oop",
    visible: true,
    needs: ["Task", "UrgentTask"],
    code: `
task = UrgentTask(2, "Fix login", "Users are blocked")
check_equal(task.get_details(),
            {"task_id": 2, "title": "Fix login", "description": "Users are blocked",
             "status": "Pending", "priority": "Urgent"},
            "UrgentTask get_details() returned the wrong value.")
task.mark_completed()
check_equal(task.get_details()["status"], "Completed", "An UrgentTask can be completed too, and its details should show it.")
`,
  },
  {
    ...base,
    id: "urgent-super",
    name: "UrgentTask is a Task and reuses its get_details",
    category: "oop",
    visible: true,
    needs: ["Task", "UrgentTask"],
    code: `
check_true(issubclass(UrgentTask, Task), "UrgentTask should inherit from Task: class UrgentTask(Task)")
original = Task.get_details

def changed(self):
    details = original(self)
    details["title"] = "Changed in the parent"
    return details

Task.get_details = changed
details = UrgentTask(2, "Fix login", "").get_details()
check_true(isinstance(details, dict) and details.get("title") == "Changed in the parent" and details.get("priority") == "Urgent",
           "UrgentTask should take the dictionary from Task and change only the priority. Start with: details = super().get_details()")
`,
  },
  {
    ...base,
    id: "manager-add-find",
    name: "TaskManager adds and finds Task objects",
    category: "oop",
    visible: true,
    needs: ["Task", "UrgentTask", "TaskManager"],
    code: `
manager = TaskManager()
task, urgent = Task(5, "Report", ""), UrgentTask(2, "Fix login", "")
check_equal(manager.add_task(task), True, "Adding a new task should return True.")
check_equal(manager.add_task(urgent), True, "Adding a second task with a new ID should return True.")
check_same(manager.find_task(5), task, "find_task(5) should return the Task object that was added with ID 5.")
check_same(manager.find_task(2), urgent, "find_task(2) should return the object that was added with ID 2. Look at every task before you return None.")
check_equal(manager.find_task(99), None, "find_task(99) should return None.")
`,
  },
  {
    ...base,
    id: "manager-duplicate",
    name: "TaskManager does not add a repeated ID",
    category: "duplicate",
    visible: true,
    needs: ["Task", "TaskManager"],
    code: `
manager = TaskManager()
task = Task(1, "Report", "")
manager.add_task(task)
check_equal(manager.add_task(Task(1, "Invoice", "")), False, "Adding ID 1 twice should return False.")
check_equal(manager.get_all_tasks(), [task], "The repeated task should not be stored.")
`,
  },
  {
    ...base,
    id: "manager-all",
    name: "get_all_tasks returns the tasks that were added",
    category: "oop",
    visible: true,
    needs: ["Task", "TaskManager"],
    code: `
manager = TaskManager()
first, second = Task(1, "Report", ""), Task(2, "Invoice", "")
manager.add_task(first)
manager.add_task(second)
check_equal(manager.get_all_tasks(), [first, second], "get_all_tasks() should return a list with both tasks in order.")
`,
  },
  {
    ...base,
    id: "manager-separate",
    name: "Each TaskManager starts with its own empty list",
    category: "empty",
    visible: true,
    needs: ["Task", "TaskManager"],
    code: `
first, second = TaskManager(), TaskManager()
first.add_task(Task(1, "Report", ""))
check_equal(second.get_all_tasks(), [], "A new manager should have an empty list. Create it in __init__ with self.tasks = []")
check_equal(second.find_task(1), None, "A new manager has no task 1.")
`,
  },
  {
    ...base,
    id: "classes-other",
    name: "Task and UrgentTask work with other values",
    category: "oop",
    visible: false,
    needs: ["Task", "UrgentTask"],
    code: `
task, urgent = Task(31, "Order laptops", "Ten for the new team"), UrgentTask(44, "Call supplier", "The delivery is late")
urgent.mark_completed()
check_equal(task.get_details(),
            {"task_id": 31, "title": "Order laptops", "description": "Ten for the new team",
             "status": "Pending", "priority": "Normal"},
            "The details of task 31 are wrong.")
check_equal(urgent.get_details(),
            {"task_id": 44, "title": "Call supplier", "description": "The delivery is late",
             "status": "Completed", "priority": "Urgent"},
            "The details of urgent task 44 are wrong.")
`,
  },
  {
    ...base,
    id: "manager-other",
    name: "TaskManager works with other tasks",
    category: "oop",
    visible: false,
    needs: ["Task", "UrgentTask", "TaskManager"],
    code: `
manager = TaskManager()
tasks = [Task(12, "Order laptops", ""), UrgentTask(5, "Call supplier", ""), Task(8, "Book a room", "")]
for task in tasks:
    check_equal(manager.add_task(task), True, "Every ID here is new, so add_task should return True.")
check_equal(manager.add_task(Task(5, "Another title", "")), False, "ID 5 is already used, so add_task should return False.")
check_equal(manager.get_all_tasks(), tasks, "The manager should hold tasks 12, 5 and 8.")
check_same(manager.find_task(8), tasks[2], "find_task(8) should return the last task that was added.")
`,
  },
];
