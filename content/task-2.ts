import type { TaskDefinition } from "@/lib/types";

export const task2: TaskDefinition = {
  id: 2,
  slug: "task-2",
  title: "Search, Filter and Update Tasks",
  shortTitle: "Search and update",
  marks: 25,
  completionRule: "all-tests-pass",
  customerRequirement:
    "The manager wants to search the tasks, see only the pending or completed ones, and mark a task when its work is done.",
  problem: [
    "Complete four short functions. Each one goes through the list of tasks and looks at one key.",
    "Your Task 1 functions are already loaded here, so you can call find_task without writing it again.",
  ],
  mode: "script",
  buildsOn: 1,
  files: [
    {
      name: "solution.py",
      code: `# Your Task 1 functions work here too. For example: find_task(tasks, 2)


def count_pending_tasks(tasks):
    count = 0
    # Step 1: loop over the tasks
    # Step 2: if a task's status is "Pending", add 1 to count
    # Step 3: after the loop, return count
    pass


def get_tasks_by_status(tasks, status):
    matches = []
    # Step 1: loop over the tasks
    # Step 2: if a task has this status, append it to matches
    # Step 3: after the loop, return matches
    pass


def search_tasks(tasks, keyword):
    matches = []
    # Step 1: if the keyword is "", return the empty list
    # Step 2: loop over the tasks
    # Step 3: if the keyword is in the title, append the task to matches
    #         Use .lower() on both, so "REPORT" also finds "report"
    # Step 4: after the loop, return matches
    pass


def update_task_status(tasks, task_id, new_status):
    # Step 1: find the task with find_task
    # Step 2: if it is None, return False
    # Step 3: change its "status" to new_status and return True
    pass
`,
    },
  ],
  contract: [
    {
      name: "count_pending_tasks",
      signature: "count_pending_tasks(tasks)",
      input: "The list of tasks.",
      output: "How many tasks have the status 'Pending'. An empty list gives 0.",
      sideEffects: "None.",
      errors: "None.",
    },
    {
      name: "get_tasks_by_status",
      signature: "get_tasks_by_status(tasks, status)",
      input: "The list of tasks and a status, 'Pending' or 'Completed'.",
      output: "A new list with only the tasks that have this status. If none match, an empty list.",
      sideEffects: "None.",
      errors: "None.",
    },
    {
      name: "search_tasks",
      signature: "search_tasks(tasks, keyword)",
      input: "The list of tasks and the text to look for.",
      output:
        "A list of the tasks whose title contains the keyword, also inside a longer word. Capital and small letters count as the same. If nothing matches or the keyword is empty, return an empty list.",
      sideEffects: "None.",
      errors: "None.",
    },
    {
      name: "update_task_status",
      signature: "update_task_status(tasks, task_id, new_status)",
      input: "The list of tasks, an ID and the new status, 'Pending' or 'Completed'.",
      output: "True if the task was found and changed. False if there is no task with this ID.",
      sideEffects: "Changes the status of that one task.",
      errors: "None.",
    },
  ],
  inputRules: ["The status is always spelled correctly. You do not need to check it.", "The list of tasks may be empty."],
  outputRules: ["Keep the tasks in the same order as in the original list."],
  examples: [
    {
      title: "Using the sample tasks",
      kind: "normal",
      code: `count_pending_tasks(tasks)                   # 2
get_tasks_by_status(tasks, "Pending")        # tasks 1 and 3
search_tasks(tasks, "REPORT")                # task 1
update_task_status(tasks, 1, "Completed")    # True`,
    },
    {
      title: "When there is nothing to find",
      kind: "edge",
      code: `count_pending_tasks([])                      # 0
get_tasks_by_status([], "Pending")           # []
search_tasks(tasks, "invoice")               # []
search_tasks(tasks, "")                      # []
update_task_status(tasks, 99, "Completed")   # False`,
    },
  ],
  acceptance: [
    "The pending count is correct, also when it is 0.",
    "Filtering returns only tasks with the requested status.",
    "Search finds the keyword anywhere in the title and ignores capital letters.",
    "Filtering and searching give an empty list when nothing matches.",
    "Only the task with the requested ID is updated. An unknown ID gives False.",
  ],
  hints: [
    {
      text: "Count the items that match.",
      code: 'def count_adults(people):\n    count = 0\n    for person in people:\n        if person["age"] >= 18:\n            count = count + 1\n    return count',
    },
    {
      text: "Collect the items that match in a new list.",
      code: "def get_even(numbers):\n    matches = []\n    for number in numbers:\n        if number % 2 == 0:\n            matches.append(number)\n    return matches",
    },
    {
      text: "Look for text inside other text, ignoring capitals.",
      code: '"RED".lower() in "A red car".lower()    # True',
    },
    { text: "Change one value in a dictionary.", code: 'pet = {"name": "Milo", "age": 3}\npet["age"] = 4' },
  ],
  concepts: [
    { area: "Control flow", items: "if, for loops, counting and collecting" },
    { area: "Data structures", items: "Lists of dictionaries, reading and changing values" },
    { area: "Functions", items: "Calling your own functions, parameters, return values, scope" },
  ],
  conceptsNotRequired: "You do not need classes or files in this task. A list comprehension is welcome but not needed.",
  checkpoint: [
    {
      question: "Which statement skips the rest of this turn of the loop and moves to the next task?",
      options: ["break", "continue", "pass"],
      answer: 1,
      explanation: "continue starts the next turn. break ends the whole loop. pass does nothing at all.",
    },
    {
      question: "You want each different priority once. Which value does this give for the sample data?",
      code: '{task["priority"] for task in tasks}',
      options: ["A list with three items", "A set with two items", "A tuple with two items"],
      answer: 1,
      explanation: "Braces with single values make a set, and a set keeps each value only once.",
    },
    {
      question: 'Why is a tuple a good choice for VALID = ("Pending", "Completed")?',
      options: [
        "The allowed values should not change while the program runs",
        "Tuples can only hold strings",
        "Tuples are searched without case",
      ],
      answer: 0,
      explanation: "A tuple cannot be modified after it is created, which suits a fixed set of choices.",
    },
    {
      question: "What does this print?",
      code: "count = 10\n\ndef count_tasks():\n    count = 3\n    return count\n\ncount_tasks()\nprint(count)",
      options: ["3", "10", "An error"],
      answer: 1,
      explanation: "The count inside the function is a local variable. The one outside is not affected.",
    },
  ],
  groups: [{ id: "queries", title: "Search, filter and update", marks: 25 }],
};
