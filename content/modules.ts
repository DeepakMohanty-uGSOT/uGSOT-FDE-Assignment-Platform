import { Boxes, List, type LucideIcon, Repeat, Save, ShieldCheck, SquareFunction } from "lucide-react";
import { MODULE_PATH } from "@/lib/paths";

export interface CourseModule {
  /** Number and title as in the curriculum of the AI Forward Deployed Engineer Program. */
  number: string;
  title: string;
  summary: string;
  /** Set once the module has assignments. Modules without it show as coming soon. */
  open?: {
    href: string;
    /** What students learn. Keep each text clear for somebody who has never written code. */
    topics: { icon: LucideIcon; title: string; text: string }[];
    facts: string[];
  };
}

/** Home page modules, in order. Edit this list to rename, add or open one. */
export const modules: CourseModule[] = [
  {
    number: "1.3",
    title: "Python Fundamentals",
    summary: "Learn the basics of Python by building one small program for a customer.",
    open: {
      href: MODULE_PATH,
      topics: [
        { icon: SquareFunction, title: "Functions", text: "Write code once and use it many times." },
        { icon: List, title: "Lists and dictionaries", text: "Store many items and the details of each one." },
        { icon: Repeat, title: "Loops and conditions", text: "Repeat steps and let your program make decisions." },
        { icon: Boxes, title: "Classes and objects", text: "Organise a bigger program into clear parts." },
        { icon: Save, title: "Saving to files", text: "Save your data and open it again later." },
        { icon: ShieldCheck, title: "Handling errors", text: "Keep your program running when something goes wrong." },
      ],
      facts: ["Beginner level", "1 assignment with 4 tasks", "5 badges to earn"],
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
