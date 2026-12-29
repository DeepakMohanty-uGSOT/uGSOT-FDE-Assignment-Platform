import type { TaskDefinition } from "@/lib/types";

export const task1: TaskDefinition = {
  id: 1,
  slug: "task-1",
  title: "Create and Manage Basic Task Records",
  shortTitle: "Task records",
  marks: 25,
  completionRule: "all-tests-pass",
  customerRequirement:
    "The company needs one consistent way to write down a task, add it to a list and find it again by its ID.",
  problem: [
    "Complete four short functions. The steps are written as comments in the editor, so work through them from top to bottom.",
    "One task is a dictionary. All the tasks together are a list of dictionaries.",
  ],
  mode: "script",
  files: [
    {
      name: "solution.py",
      code: `def create_task(task_id, title, description, priority="Normal"):
    # Step 1: remove extra spaces from the title and save the result in title
    #         Use title.strip()

    # Step 2: if the title is now empty, return None

    # Step 3: add the missing keys: title, description and priority
    return {
        "task_id": task_id,
        "status": "Pending",
    }


def find_task(tasks, task_id):
    # Step 1: loop over the tasks
    # Step 2: if a task has this task_id, return that task
    # Step 3: after the loop, return None
    pass


def add_task(tasks, task):
    # Step 1: if find_task finds a task with the same ID, return False
    # Step 2: append the task to the list and return True
    pass


def get_all_tasks(tasks):
    # Return the list of tasks
    pass
`,
    },
  ],
  contract: [
    {
      name: "create_task",
      signature: 'create_task(task_id, title, description, priority="Normal")',
      input: "A number, two pieces of text and a priority, which is 'Normal' unless another is given.",
      output:
        "A dictionary with the keys task_id, title, description, status and priority. Spaces before and after the title are removed. The status is always 'Pending'. If the title is empty or only spaces, return None.",
      sideEffects: "None.",
      errors: "None.",
    },
    {
      name: "find_task",
      signature: "find_task(tasks, task_id)",
      input: "The list of tasks and the ID to look for.",
      output: "The task with this ID. Return the one from the list, not a copy. If there is no match, return None.",
      sideEffects: "None.",
      errors: "None.",
    },
    {
      name: "add_task",
      signature: "add_task(tasks, task)",
      input: "The list of tasks and one new task.",
      output: "True if the task was added. False if its ID is already in the list.",
      sideEffects: "Adds the task to the end of the list you were given.",
      errors: "None.",
    },
    {
      name: "get_all_tasks",
      signature: "get_all_tasks(tasks)",
      input: "The list of tasks.",
      output: "A list with every task in it, in the same order.",
      sideEffects: "None.",
      errors: "None.",
    },
  ],
  inputRules: [
    "You always get a whole number for the ID and text for the title. You do not need to check types.",
    "The list of tasks may be empty.",
  ],
  outputRules: ["Use return, not print. The checks look at what your function returns."],
  examples: [
    {
      title: "Create, add and find a task",
      kind: "normal",
      code: `tasks = []
task = create_task(4, "Test application", "Run basic checks")

add_task(tasks, task)    # True
find_task(tasks, 4)      # gives back the same task
task["status"]           # "Pending"`,
    },
    {
      title: "Extra spaces, repeated IDs and missing tasks",
      kind: "edge",
      code: `spaced = create_task(5, "  Fix login  ", "")
spaced["title"]              # "Fix login"

add_task(tasks, task)        # False, ID 4 is already there
find_task(tasks, 99)         # None
create_task(6, "   ", "")    # None`,
    },
  ],
  acceptance: [
    "A task has all five keys, and a new task is 'Pending'.",
    "Spaces around the title are removed. A title with only spaces gives None.",
    "The priority you give is used. Without one, it is 'Normal'.",
    "An existing ID is found, and a missing ID gives None.",
    "A repeated ID is not added.",
    "The functions also work with an empty list.",
  ],
  hints: [
    {
      text: "Read a value from a dictionary with its key.",
      code: 'pet = {"name": "Milo", "age": 3}\npet["name"]    # "Milo"',
    },
    {
      text: "Find one item in a list. Notice that return None is outside the loop.",
      code: 'def find_pet(pets, name):\n    for pet in pets:\n        if pet["name"] == name:\n            return pet\n    return None',
    },
    { text: "Remove spaces at both ends of some text. strip() gives back new text, so save it.", code: 'word = "  hello  "\nword = word.strip()    # "hello"' },
    { text: "Add an item to the end of a list.", code: 'colours = ["red"]\ncolours.append("green")' },
  ],
  concepts: [
    { area: "Python basics", items: "Variables, data types, naming, comments, type conversion, input and output" },
    { area: "Strings and values", items: "String methods, f-strings, None, True and False" },
    { area: "Control flow", items: "if to check a value" },
    { area: "Data structures", items: "A dictionary for one record, a list for many" },
    { area: "Functions", items: "Parameters, default arguments, return values" },
  ],
  conceptsNotRequired: "You do not need classes, files or error handling in this task.",
  checkpoint: [
    {
      question: "A user types 4 at this prompt. What is stored in task_id?",
      code: 'task_id = input("Task ID: ")',
      options: ['The string "4"', "The integer 4", "The float 4.0"],
      answer: 0,
      explanation: "input() always returns a string. Use int(task_id) to turn it into a number.",
    },
    {
      question: "What does this print?",
      code: 'title = "Report"\nprint(f"{title} is {len(title)} letters")',
      options: ["{title} is {len(title)} letters", "Report is 6 letters", "An error"],
      answer: 1,
      explanation: "An f-string fills in the value of everything inside the braces.",
    },
    {
      question: "find_task returns None when nothing matches. Which check is the clearest?",
      options: ["if found == False:", "if found is None:", 'if found == "None":'],
      answer: 1,
      explanation: "None is a special value that means 'nothing here'. Compare to it with 'is'.",
    },
  ],
  groups: [{ id: "records", title: "Task records", marks: 25 }],
};
