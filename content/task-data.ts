/** The agreed task record. Every required function accepts and returns this shape. */
export const taskFields = [
  { name: "task_id", type: "int", rule: "Positive whole number, unique within the task list." },
  { name: "title", type: "str", rule: "Required. Must not be empty after trimming spaces." },
  { name: "description", type: "str", rule: "Any string. May be empty." },
  { name: "status", type: "str", rule: "'Pending' or 'Completed'. New tasks start as 'Pending'." },
  { name: "priority", type: "str", rule: "'Normal' or 'Urgent'. The default is 'Normal'." },
];

export const sampleTasks = [
  {
    task_id: 1,
    title: "Prepare project report",
    description: "Complete the first draft",
    status: "Pending",
    priority: "Normal",
  },
  {
    task_id: 2,
    title: "Review deployment checklist",
    description: "Check the deployment steps",
    status: "Completed",
    priority: "Urgent",
  },
  {
    task_id: 3,
    title: "Update documentation",
    description: "Add setup instructions",
    status: "Pending",
    priority: "Normal",
  },
];

/** The sample list written as Python, ready to paste into the editor. */
export const sampleTasksPython = `tasks = [\n${sampleTasks
  .map((task) => {
    const fields = Object.entries(task).map(([key, value]) => `"${key}": ${JSON.stringify(value)}`);
    return `    {\n${fields.map((field) => `        ${field},`).join("\n")}\n    },`;
  })
  .join("\n")}\n]`;
