import type { TaskDefinition } from "@/lib/types";

export const task3: TaskDefinition = {
  id: 3,
  slug: "task-3",
  title: "Rebuild TaskFlow Using OOP",
  shortTitle: "Classes",
  marks: 25,
  completionRule: "all-tests-pass",
  customerRequirement:
    "The first version works. Now the company wants the code organised into classes, so that a task and everything it can do stay together.",
  problem: [
    "Complete three small classes. Task is one task. UrgentTask is a Task with a higher priority. TaskManager looks after a list of tasks.",
    'The ideas are the same as in Tasks 1 and 2. This time a task is an object, so you write task.title instead of task["title"].',
  ],
  mode: "script",
  files: [
    {
      name: "solution.py",
      code: `class Task:
    def __init__(self, task_id, title, description):
        self.task_id = task_id
        # Step 1: store title and description in the same way
        # Step 2: set self.status to "Pending" and self.priority to "Normal"

    def mark_completed(self):
        # Change self.status to "Completed"
        pass

    def get_details(self):
        # Return a dictionary with all five values. The first is done for you.
        return {
            "task_id": self.task_id,
        }


class UrgentTask(Task):
    def get_details(self):
        # super() runs get_details from the Task class
        details = super().get_details()
        # Change details["priority"] to "Urgent", then return details


class TaskManager:
    def __init__(self):
        self.tasks = []

    def find_task(self, task_id):
        # Loop over self.tasks. Return the task with this ID, or None.
        pass

    def add_task(self, task):
        # If the ID is already used, return False.
        # Otherwise append the task to self.tasks and return True.
        pass

    def get_all_tasks(self):
        # Return self.tasks
        pass
`,
    },
  ],
  contract: [
    {
      name: "Task.__init__",
      signature: "Task(task_id, title, description)",
      input: "A number and two pieces of text.",
      output:
        "An object with five attributes: task_id, title, description, status and priority. A new task is 'Pending' and 'Normal'.",
      sideEffects: "None.",
      errors: "None.",
    },
    {
      name: "Task.mark_completed",
      signature: "task.mark_completed()",
      input: "Nothing.",
      output: "Nothing needs to be returned.",
      sideEffects: "Sets the status of this task to 'Completed'.",
      errors: "None.",
    },
    {
      name: "Task.get_details",
      signature: "task.get_details()",
      input: "Nothing.",
      output: "A dictionary with the same five keys as in Task 1 and the current values of this task.",
      sideEffects: "None.",
      errors: "None.",
    },
    {
      name: "UrgentTask",
      signature: "UrgentTask(task_id, title, description)",
      input: "The same as Task.",
      output: "A Task whose get_details() gives the priority 'Urgent'. Use super() to reuse the parent's dictionary.",
      sideEffects: "None.",
      errors: "None.",
    },
    {
      name: "TaskManager.__init__",
      signature: "TaskManager()",
      input: "Nothing.",
      output: "An object with its own empty list of tasks.",
      sideEffects: "None.",
      errors: "None.",
    },
    {
      name: "TaskManager.find_task",
      signature: "manager.find_task(task_id)",
      input: "The ID to look for.",
      output: "The matching Task object, or None.",
      sideEffects: "None.",
      errors: "None.",
    },
    {
      name: "TaskManager.add_task",
      signature: "manager.add_task(task)",
      input: "One Task object.",
      output: "True if it was added. False if its ID is already used.",
      sideEffects: "Adds the task to this manager.",
      errors: "None.",
    },
    {
      name: "TaskManager.get_all_tasks",
      signature: "manager.get_all_tasks()",
      input: "Nothing.",
      output: "A list of the Task objects in this manager, in the order they were added.",
      sideEffects: "None.",
      errors: "None.",
    },
  ],
  inputRules: ["Titles are never empty here. You do not need to check the values."],
  outputRules: ["TaskManager stores and returns Task objects, not dictionaries."],
  examples: [
    {
      title: "Using the three classes",
      kind: "normal",
      code: `manager = TaskManager()
manager.add_task(Task(1, "Prepare report", ""))     # True
manager.add_task(UrgentTask(2, "Fix login", ""))    # True

task = manager.find_task(1)
task.mark_completed()
task.status                                         # "Completed"
manager.find_task(2).get_details()["priority"]      # "Urgent"`,
    },
    {
      title: "Repeated and missing IDs",
      kind: "edge",
      code: `manager.add_task(Task(1, "Another task", ""))    # False
manager.find_task(99)                            # None`,
    },
  ],
  acceptance: [
    "Each Task object keeps its own values, and get_details() shows the current ones.",
    "UrgentTask is a Task and reuses get_details() with super().",
    "TaskManager finds its Task objects by ID and does not accept a repeated ID.",
    "Each new TaskManager starts with its own empty list.",
  ],
  hints: [
    {
      text: "Store values on an object, then use them in a method.",
      code: 'class Pet:\n    def __init__(self, name):\n        self.name = name\n        self.is_hungry = True\n\n    def feed(self):\n        self.is_hungry = False\n\nmilo = Pet("Milo")\nmilo.feed()\nmilo.is_hungry    # False',
    },
    {
      text: "Reuse a parent method and change one part.",
      code: 'class Dog(Pet):\n    def describe(self):\n        details = super().describe()\n        details["sound"] = "Woof"\n        return details',
    },
    { text: "Inside a class, call another method with self.", code: "found = self.find_task(task.task_id)" },
  ],
  concepts: [
    { area: "Classes and objects", items: "class, objects, self, __init__, attributes, methods" },
    { area: "Inheritance", items: "Is-a (UrgentTask is a Task) and has-a (TaskManager has tasks)" },
    { area: "Method overriding", items: "Changing a parent method and reusing it with super()" },
  ],
  conceptsNotRequired:
    "Class variables, @staticmethod, other inheritance types and MRO are covered in the quick concept check, not in the code.",
  checkpoint: [
    {
      question: "Which kind of variable is VALID_STATUSES?",
      code: 'class Task:\n    VALID_STATUSES = ("Pending", "Completed")\n\n    def __init__(self, title):\n        cleaned = title.strip()\n        self.title = cleaned',
      options: ["A local variable", "An instance variable", "A class variable"],
      answer: 2,
      explanation:
        "It belongs to the class and is shared by every Task. self.title is an instance variable, one per object. cleaned is local and disappears when __init__ ends.",
    },
    {
      question: "What does this print?",
      code: 'first = Task(1, "Report", "")\nsecond = first\nsecond.title = "Invoice"\nprint(first.title)',
      options: ["Report", "Invoice", "An error"],
      answer: 1,
      explanation: "Both names refer to the same object. Assignment copies the reference, not the object.",
    },
    {
      question: "Task is the parent of UrgentTask, and UrgentTask is the parent of CriticalTask. What is this called?",
      options: ["Multilevel inheritance", "Multiple inheritance", "Hierarchical inheritance"],
      answer: 0,
      explanation:
        "A chain is multilevel. One class with several parents is multiple. Several children of one parent is hierarchical. A mix of these is hybrid.",
    },
    {
      question: "What does D().name() return?",
      code: 'class A:\n    def name(self): return "A"\n\nclass B(A):\n    def name(self): return "B"\n\nclass C(A):\n    def name(self): return "C"\n\nclass D(B, C):\n    pass',
      options: ["A", "B", "C"],
      answer: 1,
      explanation:
        "Python follows the method resolution order (MRO), which here is D, B, C, A. It uses the first match. D.mro() shows the order.",
    },
    {
      question: "UrgentTask defines its own get_details() with the same parameters as Task. What is this?",
      options: ["Overloading", "Overriding", "Has-a"],
      answer: 1,
      explanation:
        "A child class replacing a parent method is overriding. Overloading means several versions with different parameters, which Python handles with default arguments instead.",
    },
    {
      question: "is_valid_status needs neither self nor cls. Which decorator suits it?",
      code: 'class Task:\n    # decorator here\n    def is_valid_status(status):\n        return status in ("Pending", "Completed")',
      options: ["@staticmethod", "@classmethod", "@property"],
      answer: 0,
      explanation:
        "A static method is a plain function kept inside a class. A class method receives the class as cls. A property lets you read a method like an attribute.",
    },
  ],
  groups: [{ id: "classes", title: "Classes and objects", marks: 25 }],
};
