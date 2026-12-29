import { MODULE_PATH } from "@/lib/paths";

export interface CourseModule {
  /** Number and title as in the curriculum of the AI Forward Deployed Engineer Program. */
  number: string;
  title: string;
  summary: string;
  /** Set once the module has assignments. Modules without it show as coming soon. */
  open?: {
    href: string;
    facts: { label: string; value: string }[];
    /** What students practise, each with a line of code they will write. */
    topics: { title: string; code: string }[];
  };
}

/** Home page modules, in order. Edit this list to rename, add or open one. */
export const modules: CourseModule[] = [
  {
    number: "1.3",
    title: "Python Fundamentals",
    summary: "Practise the core of the language by solving one customer problem from start to finish.",
    open: {
      href: MODULE_PATH,
      facts: [
        { label: "Assignments", value: "1" },
        { label: "Tasks", value: "4" },
        { label: "Badges", value: "5" },
      ],
      topics: [
        { title: "Functions", code: "def add_task(tasks, task):" },
        { title: "Lists and dictionaries", code: 'task["status"] = "Completed"' },
        { title: "Loops and conditions", code: "for task in tasks:" },
        { title: "Classes and inheritance", code: "class UrgentTask(Task):" },
        { title: "Files, JSON and CSV", code: "json.dump(tasks, file)" },
        { title: "Error handling", code: "except FileNotFoundError:" },
      ],
    },
  },
  {
    number: "1.4",
    title: "Python Advanced",
    summary: "Structure a project, check data with Pydantic and build an API with FastAPI.",
  },
  {
    number: "1.5",
    title: "Streamlit for AI Applications",
    summary: "Give your Python a web page with forms, saved state and a chat window.",
  },
  {
    number: "2.1",
    title: "LLM Engineering",
    summary: "How language models read text, keep context and write their answers.",
  },
  {
    number: "2.2",
    title: "Prompt & Context Engineering",
    summary: "Write prompts that give steady, structured answers, and test them.",
  },
  {
    number: "2.3",
    title: "Model Selection",
    summary: "Compare models and choose the right one for what a customer needs.",
  },
];
