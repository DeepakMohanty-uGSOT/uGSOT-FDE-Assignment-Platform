import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { achievements, imageFileName, pictureKind } from "@/content/achievements";
import { tasks, totalMarks } from "@/content/assignment";
import { taskFields, sampleTasks } from "@/content/task-data";
import { loadTests } from "@/content/tests";
import { selectTests } from "@/lib/evaluation";
import type { SourceFile } from "@/lib/types";
import { hasAnswers, referenceFiles } from "./python";

describe("assignment content", () => {
  it("has exactly four tasks worth 100 marks", () => {
    expect(tasks.map((task) => task.id)).toEqual([1, 2, 3, 4]);
    expect(totalMarks).toBe(100);
  });

  it("uses the agreed fields in the sample data", () => {
    for (const task of sampleTasks) {
      expect(Object.keys(task)).toEqual(taskFields.map((field) => field.name));
    }
  });

  describe.each(tasks.map((task) => [task.title, task] as const))("%s", (_, task) => {
    it("splits its marks between its test groups", async () => {
      expect(task.groups.reduce((sum, group) => sum + group.marks, 0)).toBe(task.marks);
      const tests = await loadTests(task.id);
      for (const test of tests) expect(task.groups.map((g) => g.id)).toContain(test.group);
      for (const group of task.groups) {
        const own = tests.filter((test) => test.group === group.id);
        expect(selectTests(own, "run").length).toBeGreaterThan(0);
        expect(own.some((test) => !test.visible)).toBe(true);
      }
    });

    it("has a complete contract with a normal and an edge example", () => {
      for (const entry of task.contract) {
        for (const value of Object.values(entry)) expect(value.trim()).not.toBe("");
      }
      expect(new Set(task.examples.map((example) => example.kind))).toEqual(new Set(["normal", "edge"]));
    });

    const usesContractNames = (files: SourceFile[]) => {
      const code = files.map((file) => file.code).join("\n");
      for (const { name, signature } of task.contract) {
        expect(code).toMatch(new RegExp(`(def|class) ${name.split(".").at(-1)}\\b`));
        if (!name.includes(".") && name !== "UrgentTask") expect(code).toContain(`def ${signature}:`);
      }
    };
    it("uses the names of the contract in the starter code", () => usesContractNames(task.files));
    it.skipIf(!hasAnswers)("uses the names of the contract in the answer", () =>
      usesContractNames(referenceFiles[task.id]),
    );

    it("has valid checkpoint answers", () => {
      expect(task.checkpoint.length).toBeGreaterThan(0);
      for (const { options, answer } of task.checkpoint) expect(options[answer]).toBeTruthy();
    });
  });
});

describe("badges", () => {
  it("has one for each task and a special one, each with its own name and picture", () => {
    expect(achievements.map(({ id, task }) => [id, task])).toEqual([
      ["task-1", 1],
      ["task-2", 2],
      ["task-3", 3],
      ["task-4", 4],
      ["taskflow", undefined],
    ]);
    expect(new Set(achievements.map(({ badge }) => badge)).size).toBe(5);
    const pictures = achievements.map(({ id }) => readFileSync(path.resolve(`public/badges/${id}.svg`), "utf8"));
    expect(new Set(pictures).size).toBe(5);
    // The share picture can only draw shapes, not text or linked files.
    for (const picture of pictures) expect(picture).not.toMatch(/<text|<image|<use|href=/);
  });

  it("gives each task a badge picture and the whole assignment a certificate", () => {
    expect(achievements.map(pictureKind)).toEqual(["badge", "badge", "badge", "badge", "certificate"]);
    expect(achievements.map(imageFileName)).toEqual([
      "record-builder-badge.png",
      "search-specialist-badge.png",
      "class-architect-badge.png",
      "data-keeper-badge.png",
      "taskflow-certificate.png",
    ]);
  });

  it("has posts that fit each network", () => {
    for (const { badge, caption } of achievements) {
      expect(caption).toContain(`the ${badge} badge`);
      expect(caption).not.toMatch(/[()[\]{}<>]/);
      // X allows 280 characters and counts a link as 23.
      expect(`${caption}\n\n`.length + 23).toBeLessThanOrEqual(280);
    }
  });
});
