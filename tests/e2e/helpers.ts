import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const ANSWERS = path.resolve(__dirname, "../../reference-solutions");
/** A test that asks for an answer is skipped in a copy from GitHub, where the answers are left out. */
const read = (name: string) => {
  test.skip(!existsSync(ANSWERS), "Needs reference-solutions/, which is not on GitHub");
  return readFileSync(path.join(ANSWERS, name), "utf8");
};

export const solutions = {
  get 1() {
    return read("task_1.py");
  },
  get 2() {
    return read("task_2.py");
  },
  get 3() {
    return read("task.py");
  },
  get storage() {
    return read("storage.py");
  },
};

export const workspace = (task: number) => `/python-fundamentals/assignment/workspace/task-${task}`;

export async function enterName(page: Page, name = "Asha Rao") {
  await page.goto("/python-fundamentals");
  await page.getByRole("link", { name: "Start assignment" }).click();
  await page.getByLabel("Student name").fill(name);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL("/python-fundamentals/assignment");
}

/** Stores finished tasks directly, so a test can start in the middle. */
export async function seed(page: Page, done: (1 | 2 | 3)[]) {
  const tasks = Object.fromEntries(
    done.map((id) => [
      id,
      {
        score: 25,
        completedAt: `2026-01-0${id}T10:00:00.000Z`,
        passedFiles: [{ name: "solution.py", code: "# finished earlier" }],
      },
    ]),
  );
  await page.addInitScript((value) => {
    if (!localStorage.getItem("taskflow:v2:progress")) localStorage.setItem("taskflow:v2:progress", value);
  }, JSON.stringify({ name: "Asha Rao", tasks }));
}

export async function writeCode(page: Page, code: string, file?: string) {
  if (file) await page.getByRole("button", { name: file, exact: true }).click();
  await page.locator(".cm-content").click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.insertText(code);
}

/** Python loads more slowly on a busy computer, so wait for it before pressing. */
async function pressWhenReady(page: Page, name: string) {
  const button = page.getByRole("button", { name });
  await expect(button).toBeEnabled({ timeout: 30_000 });
  await button.click();
}
export const runCode = (page: Page) => pressWhenReady(page, "Run Code");
export const submit = (page: Page) => pressWhenReady(page, "Submit Solution");
export const results = (page: Page) => page.getByRole("region", { name: "Results" });

/** Width and height, read from the picture file itself. */
export const pngSize = (file: Buffer) => [file.readUInt32BE(16), file.readUInt32BE(20)];

/** Number of coloured pixels the party poppers are drawing right now. */
export const confettiOnScreen = (page: Page) =>
  page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>("[data-testid=party-poppers] canvas");
    if (!canvas?.width || !canvas.height) return 0;
    const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
    return data.filter((value, index) => index % 4 === 3 && value > 0).length;
  });
