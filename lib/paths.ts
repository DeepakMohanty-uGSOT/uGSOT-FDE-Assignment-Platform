import type { TaskId } from "./types";

export const MODULE_PATH = "/python-fundamentals";
export const ASSIGNMENT_PATH = `${MODULE_PATH}/assignment`;
export const WORKSPACE_PATH = `${ASSIGNMENT_PATH}/workspace`;
export const taskPath = (id: TaskId) => `${WORKSPACE_PATH}/task-${id}`;
