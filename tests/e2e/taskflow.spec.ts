import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import {
  confettiOnScreen,
  enterName,
  pngSize,
  results,
  runCode,
  seed,
  solutions,
  submit,
  workspace,
  writeCode,
} from "./helpers";

test("the home page lists modules and opens only Python Fundamentals", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Python Advanced: Coming soon")).toBeVisible();
  await expect(page.getByText("Coming soon")).toHaveCount(5);
  await expect(page.getByText("TaskFlow")).toHaveCount(0);
  // Beginners read this page first, so it explains the topics in words and shows no code.
  await expect(page.getByRole("heading", { name: "What you will learn" })).toBeVisible();
  await expect(page.locator("code")).toHaveCount(0);
  // Every link on the page leads to the one open module.
  const links = page.getByRole("main").getByRole("link");
  expect(await links.evaluateAll((all) => all.map((link) => link.getAttribute("href")))).toEqual([
    "/python-fundamentals",
    "/python-fundamentals",
  ]);
  const logo = page.getByRole("banner").getByRole("img", { name: "upGrad School of Technology" });
  await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("link", { name: "Open module: Python Fundamentals" }).click();
  await expect(page).toHaveURL("/python-fundamentals");
  await expect(page.getByRole("heading", { name: "TaskFlow" })).toBeVisible();
  await page.getByRole("link", { name: "FDE Assignments" }).click();
  await expect(page).toHaveURL("/");
});

test("the name is asked when an assignment is opened, not before", async ({ page }) => {
  await page.goto("/python-fundamentals");
  await expect(page.getByRole("heading", { name: "Python Fundamentals" })).toBeVisible();
  await expect(page.getByLabel("Student name")).toBeHidden();

  await page.getByRole("link", { name: "Start assignment" }).click();
  await expect(page.getByRole("dialog", { name: "Start TaskFlow" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByLabel("Student name")).toBeHidden();
  await expect(page).toHaveURL("/python-fundamentals");

  // The link covers the whole card, so click by position as a mouse would.
  await page.getByRole("heading", { name: "TaskFlow" }).click({ force: true });
  await page.getByLabel("Student name").fill("   ");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter your name to continue.")).toBeVisible();
  await page.getByLabel("Student name").fill("  Asha Rao  ");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL("/python-fundamentals/assignment");
  await expect(page.getByRole("button", { name: "Asha Rao, edit your details" })).toBeVisible();

  // It is not asked again.
  await page.goto("/python-fundamentals");
  await page.getByRole("link", { name: "Start assignment" }).click();
  await expect(page).toHaveURL("/python-fundamentals/assignment");
});

test("a direct link to a task asks for the name first", async ({ page }) => {
  await page.goto(workspace(1));
  await expect(page.getByRole("heading", { name: "Before you start" })).toBeVisible();
  await expect(page.locator(".cm-editor")).toHaveCount(0);
  await page.getByLabel("Student name").fill("Asha Rao");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator(".cm-editor")).toBeVisible();
  await expect(page).toHaveURL(workspace(1));
});

test("reading pages never download the editor or Python", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await enterName(page);
  await page.getByRole("link", { name: "Start Assignment" }).click();
  await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(requests.filter((url) => url.includes("/pyodide/"))).toEqual([]);
  expect(await page.evaluate(() => document.querySelectorAll(".cm-editor").length)).toBe(0);
  await page.getByRole("link", { name: "Start Task 1" }).click();
  await expect(page).toHaveURL(workspace(1));
  await expect(page.locator(".cm-editor")).toBeVisible();
  await expect.poll(() => requests.some((url) => url.includes("pyodide.asm.wasm"))).toBe(true);
});

test("a student completes all four tasks", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
  page.on("pageerror", (error) => problems.push(error.message));

  await enterName(page);
  await page.goto(workspace(2));
  await expect(page.getByRole("heading", { name: "Task 2 is not open yet" })).toBeVisible();
  await page.getByRole("link", { name: "Go to Task 1" }).click();

  // Run Code does not complete the task.
  await writeCode(page, solutions[1]);
  await runCode(page);
  await expect(results(page)).toContainText("All 10 example checks passed");
  await expect(page.getByRole("link", { name: /Search and update/ })).toHaveCount(0);

  await submit(page);
  // The cross closes the pop-up, and the way to Task 2 stays on the page.
  const popup = page.getByRole("dialog", { name: "Congratulations, Asha Rao" });
  await expect(popup.getByRole("img", { name: "upGrad School of Technology" })).toBeVisible();
  await expect(popup).toContainText("You earned the Record Builder badge");
  await expect(popup).toContainText("You completed Task 1 – Create and Manage Basic Task Records.");
  await popup.getByRole("button", { name: "Close" }).click();
  await expect(popup).toBeHidden();
  await expect(results(page)).toContainText("Score 25 / 25");
  await expect(results(page)).toContainText("You earned the Record Builder badge.");
  await results(page).getByRole("link", { name: "Continue to Task 2" }).click();

  await expect(page).toHaveURL(workspace(2));
  await expect(popup).toBeHidden();
  await writeCode(page, solutions[2]);
  await submit(page);
  await page.getByRole("dialog").getByRole("link", { name: "Continue to Task 3" }).click();

  await expect(page).toHaveURL(workspace(3));
  await writeCode(page, solutions[3]);
  await submit(page);
  await page.getByRole("dialog").getByRole("link", { name: "Continue to Task 4" }).click();

  // task.py holds the student's own classes and main.py is ready to use.
  await page.getByRole("button", { name: "task.py", exact: true }).click();
  await expect(page.locator(".cm-content")).toContainText("class UrgentTask");
  await writeCode(page, solutions.storage, "storage.py");
  await submit(page);
  await expect(popup).toContainText("You earned the special badge: TaskFlow Champion");
  await expect(popup.getByRole("list", { name: "Your other badges" }).getByRole("listitem")).toHaveText([
    "Record Builder",
    "Search Specialist",
    "Class Architect",
    "Data Keeper",
  ]);
  await popup.getByRole("link", { name: "See your result" }).click();

  await expect(page.getByRole("heading", { name: "Well done, Asha Rao" })).toBeVisible();
  await expect(page.getByText("final score of 100 / 100")).toBeVisible();
  const certificate = page.getByRole("img", { name: "Your certificate: Asha Rao completed TaskFlow" });
  await expect.poll(() => certificate.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(1200);
  const [picture] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Download picture" }).click(),
  ]);
  expect(picture.suggestedFilename()).toBe("taskflow-certificate.png");
  for (const badge of ["Record Builder", "Search Specialist", "Class Architect", "Data Keeper", "TaskFlow Champion"]) {
    await page.getByRole("button", { name: badge }).click();
    await expect(popup).toContainText(badge);
    await page.keyboard.press("Escape");
    await expect(popup).toBeHidden();
  }

  const [zip] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download project (.zip)" }).click(),
  ]);
  const bytes = readFileSync(await zip.path()).toString("latin1");
  for (const name of ["main.py", "task.py", "storage.py", "tasks.json", "README.md"]) {
    expect(bytes).toContain(`taskflow/${name}`);
  }
  expect(problems).toEqual([]);
});

test("one click opens LinkedIn with the text and saves the landscape picture", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await context.route(/linkedin\.com|instagram\.com/, (route) => route.fulfill({ body: "ok" }));
  await seed(page, []);
  await page.goto(workspace(1));
  await writeCode(page, solutions[1]);
  await submit(page);
  const popup = page.getByRole("dialog");
  const picture = popup.getByRole("img", { name: "Asha Rao earned the Record Builder badge" });
  await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(1200);

  const [linkedIn, saved] = await Promise.all([
    context.waitForEvent("page"),
    page.waitForEvent("download"),
    popup.getByRole("link", { name: "Post on LinkedIn" }).click(),
  ]);
  const text = new URL(linkedIn.url()).searchParams.get("text")!;
  await linkedIn.close();
  expect(text).toMatch(/^I just earned the Record Builder badge for completing Task 1 of TaskFlow/);
  // Nobody else can open a page on this computer, so no link is posted.
  expect(text).not.toContain("http");
  expect(saved.suggestedFilename()).toBe("record-builder-badge.png");
  expect(pngSize(readFileSync(await saved.path()))).toEqual([1200, 627]);
  await expect(popup.getByRole("status")).toContainText("Picture saved as record-builder-badge.png. The text is copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(text);

  const [instagram] = await Promise.all([
    page.waitForEvent("download"),
    popup.getByRole("link", { name: "Instagram" }).click(),
  ]);
  expect(instagram.suggestedFilename()).toBe("record-builder-badge.png");
  for (const name of ["WhatsApp", "X"]) {
    const link = await popup.getByRole("link", { name, exact: true }).getAttribute("href");
    expect(new URL(link!).searchParams.get("text")).toBe(text);
  }
});

test("online, the post links to a page that carries the preview", async ({ page, request, baseURL }) => {
  await seed(page, [1]);
  await page.goto(`http://fde.test:${new URL(baseURL!).port}/python-fundamentals/assignment`);
  await page.getByRole("button", { name: "View the Record Builder badge" }).click();
  const href = await page.getByRole("dialog").getByRole("link", { name: "Post on LinkedIn" }).getAttribute("href");
  const shared = new URL(new URL(href!).searchParams.get("text")!.split("\n").at(-1)!);
  expect(shared.hostname).toBe("fde.test");
  expect(shared.pathname).toBe("/share/task-1");
  expect(shared.searchParams.get("name")).toBe("Asha Rao");

  // Read the page as LinkedIn does: no browser, no saved name.
  const address = shared.pathname + shared.search;
  const html = await (await request.get(address, { headers: { "User-Agent": "LinkedInBot/1.0" } })).text();
  const tag = (name: string) =>
    html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1].replaceAll("&amp;", "&");
  expect(html.indexOf("og:image")).toBeLessThan(html.indexOf("<body"));
  expect(tag("og:title")).toBe("Asha Rao earned the Record Builder badge");
  expect(tag("og:site_name")).toBe("upGrad School of Technology");
  expect(tag("og:description")).toBeTruthy();
  expect(tag("og:url")).toContain("/share/task-1?name=Asha+Rao");
  expect(tag("og:image:type")).toBe("image/png");
  // Search engines are told to stay away, without a general rule that could stop previews.
  expect(tag("googlebot")).toBe("noindex");
  expect(tag("bingbot")).toBe("noindex");
  expect(tag("robots")).toBeUndefined();
  const preview = await request.get(tag("og:image")!);
  expect(preview.headers()["content-type"]).toBe("image/png");
  expect(pngSize(await preview.body())).toEqual([1200, 627]);

  expect((await request.get("/share/unknown?name=A")).status()).toBe(404);
  expect((await request.get("/share/unknown/image?name=A")).status()).toBe(404);
});

test("a tablet hands the picture and text straight to the chosen app", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await seed(page, [1]);
  await page.addInitScript(() => {
    navigator.canShare = () => true;
    navigator.share = async (data) => {
      document.title = `${data?.files?.[0].name} ${data?.files?.[0].type} ${data?.text}`;
    };
  });
  await page.goto("/python-fundamentals/assignment");
  await page.getByRole("button", { name: "View the Record Builder badge" }).tap();
  await expect(page.getByText("Choose LinkedIn in the list that opens")).toBeVisible();
  await page.getByRole("link", { name: "Post on LinkedIn" }).tap();
  await expect(page).toHaveTitle(/^record-builder-badge\.png image\/png I just earned the Record Builder badge/);
  expect(context.pages()).toHaveLength(1);
  await context.close();
});

test("badges stay grey until they are earned", async ({ page }) => {
  await seed(page, [1, 2]);
  await page.goto("/python-fundamentals/assignment");
  await expect(page.getByRole("button", { name: /^View the/ })).toHaveCount(2);
  const filters = () =>
    page.locator("main li img").evaluateAll((images) => images.map((image) => getComputedStyle(image).filter));
  await expect.poll(filters).toEqual(["none", "none", "grayscale(1)", "grayscale(1)", "grayscale(1)"]);
});

test("party poppers burst over the pop-up once, then clear away", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await seed(page, []);
  await page.goto(workspace(1));
  await writeCode(page, solutions[1]);
  await submit(page);
  const popup = page.getByRole("dialog");
  const poppers = page.getByTestId("party-poppers");
  await expect(popup).toBeVisible();
  await expect.poll(() => confettiOnScreen(page)).toBeGreaterThan(200);
  // They never block the pop-up underneath.
  await popup.getByRole("link", { name: "Continue to Task 2" }).click({ trial: true });
  await expect(poppers).toHaveCount(0, { timeout: 15_000 });

  // Opening the badge again is quiet.
  await page.keyboard.press("Escape");
  await results(page).getByRole("button", { name: "View and share badge" }).click();
  await expect(popup).toBeVisible();
  await expect(poppers).toHaveCount(0);
  await popup.getByRole("link", { name: "Continue to Task 2" }).click();
  await expect(page).toHaveURL(workspace(2));
});

test("party poppers are skipped for people who prefer less motion", async ({ page }) => {
  await seed(page, []);
  await page.goto(workspace(1));
  await writeCode(page, solutions[1]);
  await submit(page);
  await expect(page.getByRole("dialog")).toContainText("You earned the Record Builder badge");
  await expect(page.getByTestId("party-poppers")).toHaveCount(0);
});

test("a wrong solution gets specific feedback and can be fixed", async ({ page }) => {
  await seed(page, []);
  await page.goto(workspace(1));
  // Run Code already reports the problem that Submit would find.
  await writeCode(page, solutions[1].replace('    title = title.strip()\n    if title == "":', '    if title.strip() == "":'));
  await runCode(page);
  await expect(results(page)).toContainText("9 of 10 example checks passed");
  await expect(results(page)).toContainText("so save it: title = title.strip()");
  await expect(results(page)).toContainText("'Prepare report'");
  await submit(page);
  await expect(results(page)).toContainText("Not passed yet: 10 of 12 checks. Score 20 / 25");
  await expect(results(page)).not.toContainText("works for the example values but not for others");

  // Answers typed into the code are the one thing only Submit notices, and it says so.
  await writeCode(page, solutions[1].replace("title.strip()", '{"  Prepare report  ": "Prepare report", "   ": ""}.get(title, title)'));
  await submit(page);
  await expect(results(page)).toContainText("works for the example values but not for others");

  await writeCode(page, solutions[1]);
  await runCode(page);
  await expect(results(page)).toContainText("All 10 example checks passed");
  await submit(page);
  await expect(results(page)).toContainText("Score 25 / 25");
});

test("syntax errors and printed output are shown", async ({ page }) => {
  await seed(page, []);
  await page.goto(workspace(1));
  await writeCode(page, "def create_task(:\n    pass");
  await runCode(page);
  await expect(results(page)).toContainText("Your code could not start");
  await expect(results(page)).toContainText("line 1 of solution.py");
  await writeCode(page, `${solutions[1]}\nprint("hello from Python")`);
  await page.keyboard.press("ControlOrMeta+Enter");
  await expect(results(page)).toContainText("hello from Python");
});

test("endless code is stopped or cancelled, and Python recovers", async ({ page }) => {
  await seed(page, []);
  await page.goto(workspace(1));
  await writeCode(page, `${solutions[1]}\ndef find_task(tasks, task_id):\n    while True:\n        pass\n`);
  await runCode(page);
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(results(page)).toContainText("Run cancelled");
  await runCode(page);
  await expect(results(page)).toContainText("Your code took too long", { timeout: 15_000 });
  await writeCode(page, solutions[1]);
  await runCode(page);
  await expect(results(page)).toContainText("All 10 example checks passed");
});

test("code, name and progress survive a reload, and reset asks first", async ({ page }) => {
  await enterName(page);
  await page.goto(workspace(1));
  await writeCode(page, solutions[1]);
  await submit(page);
  await expect(results(page)).toContainText("Score 25 / 25");
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await writeCode(page, "# my unfinished idea");
  await page.reload();
  await expect(page.locator(".cm-content")).toContainText("my unfinished idea");
  await expect(page.getByRole("link", { name: "Task records (complete)" })).toBeVisible();

  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByRole("button", { name: "Replace" }).click();
  await expect(page.locator(".cm-content")).toContainText("def create_task");

  await page.getByRole("button", { name: /edit your details/ }).click();
  await page.getByLabel("Student name").fill("Asha R");
  await page.getByRole("button", { name: "Save name" }).click();
  await page.getByRole("button", { name: "Asha R, edit your details" }).click();
  await page.getByRole("button", { name: "Reset progress" }).click();
  await page.getByRole("button", { name: "Delete my progress" }).click();
  await expect(page).toHaveURL("/python-fundamentals");
  await expect(page.getByText("Not started")).toBeVisible();
  await page.goto(workspace(1));
  await expect(page.locator(".cm-content")).toContainText("def create_task");
  await expect(page.locator(".cm-content")).not.toContainText("my unfinished idea");
});

test("a failed Python download can be retried", async ({ page }) => {
  await seed(page, []);
  await page.route("**/pyodide.asm.wasm", (route) => route.abort());
  await page.goto(workspace(1));
  await expect(page.getByText("Python could not load.")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("button", { name: "Run Code" })).toBeDisabled();
  await page.unroute("**/pyodide.asm.wasm");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByRole("button", { name: "Run Code" })).toBeEnabled({ timeout: 20_000 });
});

test("narrow screens can read but are told to use a laptop", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page, []);
  await page.goto(workspace(1));
  await expect(page.getByText("too narrow for writing code")).toBeVisible();
  await expect(page.locator(".cm-editor")).toHaveCount(0);
  for (const path of [workspace(1), "/", "/python-fundamentals", "/python-fundamentals/assignment"]) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(390);
  }
});

test("the page follows the computer's theme until the student chooses one", async ({ page }) => {
  const theme = () => page.evaluate(() => [document.documentElement.dataset.theme, getComputedStyle(document.body).backgroundColor]);
  const [light, dark] = [
    ["light", "rgb(245, 246, 248)"],
    ["dark", "rgb(23, 24, 27)"],
  ];
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect.poll(theme).toEqual(dark);
  await page.emulateMedia({ colorScheme: "light" });
  await page.reload();
  await expect.poll(theme).toEqual(light);

  // The choice is kept, and it is stored under the name that campus.ugsot.com reads.
  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect.poll(theme).toEqual(dark);
  expect(await page.evaluate(() => localStorage.getItem("sot-theme"))).toBe("dark");
  await page.goto("/python-fundamentals");
  await expect.poll(theme).toEqual(dark);
  await page.getByRole("button", { name: "Light theme" }).click();
  await expect.poll(theme).toEqual(light);
});

test("the completion page stays closed until every task passes", async ({ page }) => {
  await seed(page, [1, 2]);
  await page.goto("/python-fundamentals/assignment/complete");
  await expect(page.getByRole("heading", { name: "Not finished yet" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Go to Task 3" })).toBeVisible();
});
