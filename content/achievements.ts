import type { TaskId } from "@/lib/types";
import { assignment, tasks } from "./assignment";

export interface Achievement {
  id: string;
  /** The task it belongs to. The special badge has none. */
  task?: TaskId;
  /** The badge's name. Its picture is public/badges/{id}.svg. */
  badge: string;
  /** What earns the badge. */
  title: string;
  /** Shown to the student in the pop-up. */
  message: string;
  detail: string;
  /** Text of the student's post. LinkedIn may cut a text at a bracket, so avoid them. */
  caption: string;
}

const taskBadges = [
  { badge: "Record Builder", detail: "Wrote Python functions that create, store and find task records." },
  { badge: "Search Specialist", detail: "Wrote Python functions that search, filter and update a list of tasks." },
  { badge: "Class Architect", detail: "Rebuilt the program with Python classes and inheritance." },
  { badge: "Data Keeper", detail: "Saved the tasks to a file and finished a working command-line application." },
];

const caption = (badge: string, reason: string, detail: string) =>
  `I just earned the ${badge} badge for completing ${reason}.\n\nI ${detail[0].toLowerCase()}${detail.slice(1)}\n\n#Python #LearningToCode`;

const wholeAssignment = "Built a task manager in Python with functions, classes, saved files and a CSV report.";

/** One badge for each task, and a special one for the whole assignment. */
export const achievements: Achievement[] = [
  ...tasks.map((task, index) => {
    const { badge, detail } = taskBadges[index];
    return {
      id: task.slug,
      task: task.id,
      badge,
      title: `Task ${task.id} of ${assignment.title}`,
      message: `You completed Task ${task.id} – ${task.title}.`,
      detail,
      caption: caption(badge, `Task ${task.id} of ${assignment.title}, my Python Fundamentals assignment`, detail),
    };
  }),
  {
    id: "taskflow",
    badge: `${assignment.title} Champion`,
    title: `All four tasks of ${assignment.title}`,
    message: `You completed all four tasks and finished ${assignment.title}.`,
    detail: wholeAssignment,
    caption: caption(
      `${assignment.title} Champion`,
      `all four tasks of ${assignment.title}, my first Python assignment`,
      wholeAssignment,
    ),
  },
];

export const findAchievement = (id: string) => achievements.find((achievement) => achievement.id === id);

/** The picture of a task shows its badge. The one for the whole assignment is a certificate. */
export const pictureKind = ({ task }: Achievement) => (task ? "badge" : "certificate");

/** Name of the downloaded picture, easy to recognise in a file dialog. */
export const imageFileName = (achievement: Achievement) => {
  const name = achievement.task ? achievement.badge : assignment.title;
  return `${name.toLowerCase().replaceAll(" ", "-")}-${pictureKind(achievement)}.png`;
};
