import type { TaskId, TestCase } from "@/lib/types";

/** Test suites are loaded on demand, so reading pages never download them. */
const loaders: Record<TaskId, () => Promise<{ tests: TestCase[] }>> = {
  1: () => import("./task-1"),
  2: () => import("./task-2"),
  3: () => import("./task-3"),
  4: () => import("./task-4"),
};

export const loadTests = async (task: TaskId): Promise<TestCase[]> => (await loaders[task]()).tests;
