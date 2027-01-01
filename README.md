# FDE Assignments, by upGrad School of Technology

A browser-based Python assignment, TaskFlow, for beginners in the AI Forward
Deployed Engineer Program. Students choose a module, open the assignment, enter a
name, read a customer scenario and complete four short tasks in an online editor.
Each task earns a badge to share. Finishing all four earns a special badge and a
certificate.

There is no database or account system, and Python runs in the student's own
browser. Every page is static except the share pages, which are built on request
so that each one can show a student's name.

## Run it

You need Node.js 22 or later.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | Purpose |
| --- | --- |
| `npm run build` then `npm start` | Production build, served locally |
| `npm run check` | Lint, type check, unit tests and build |
| `npm test` | Unit tests, including every test suite against real Python |
| `npm run test:e2e` | Browser tests. Needs Google Chrome and a finished `npm run build` |

`dev` and `build` first copy the Python runtime (Pyodide) from `node_modules`
to `public/pyodide`. That folder is not committed.

## Deploy to Vercel

1. In Vercel, choose **Add New, Project** and import this GitHub repository.
2. Keep the detected Next.js preset and the repository root. No environment
   variables are needed.
3. Deploy, then complete Task 1 on the live site to confirm Python loads.
4. Press **Post on LinkedIn** in the pop-up. The text should now end with a link
   to the badge page, and LinkedIn should show a small preview of it. This cannot
   be tested on localhost, because LinkedIn has to be able to open the page.

Each new student downloads the Python runtime once: about 6 MB if the host
compresses it, 13 MB if not. Their browser then caches it. Check Vercel's current Hobby limits and terms before
launch. The Hobby plan is meant for non-commercial use, so an organisation may
need a paid plan.

## How it works

```
app/                    Pages
components/             Interface
content/                Task text, contracts and starter code
content/tests/          Test suites, one file per task
lib/                    Scoring, progress, Python worker control, downloads
public/brand/           The official logo, for light and dark backgrounds
public/badges/          The five badges
public/python/          The worker and the Python test harness
assets/share/           Logo and fonts for the pictures that are drawn on the server
reference-solutions/    The answers and their tests. Not on GitHub, see below
tests/                  Unit and browser tests
```

- **Run Code** uses the visible tests and records nothing. **Submit Solution**
  uses the full suite and records the best score. A task is complete when every
  test passes, so four completed tasks always total 100.
- The visible tests cover every rule of a task. The additional tests in Submit
  only repeat those rules with other values. Code that passes Run Code should
  therefore pass Submit, unless an example answer is typed into it.
- Tests call the student's functions and compare behaviour. Source code is never
  compared, so any implementation that follows the contract passes.
- Each test runs in a fresh namespace and a temporary folder. A step that takes
  more than 5 seconds is stopped and the worker is replaced.
- Task 2 loads the student's own passing Task 1 code first. Task 4 starts
  `task.py` with their Task 3 code.
- The name, scores and code are kept in `localStorage`.

## The answers are not on GitHub

This repository is public, so `.gitignore` leaves out `reference-solutions/`, which
holds a full answer for every task. Keep your own copy of that folder: GitHub does
not have one.

The site works without it. Tests that need an answer are skipped when the folder is
missing, so run `npm test` and `npm run test:e2e` on a computer that has it before
you publish a changed task. To store the answers on GitHub as well, first make the
repository private, then remove the folder from `.gitignore`.

## Badges and sharing

| Badge | Earned by |
| --- | --- |
| Record Builder | Task 1 |
| Search Specialist | Task 2 |
| Class Architect | Task 3 |
| Data Keeper | Task 4 |
| TaskFlow Champion | All four tasks |

A passing submission opens a pop-up with the new badge and two party poppers. The
cross closes it, and the student continues from the results panel. Earned badges
can be opened again from the assignment page and the completion page.

Each badge has a landscape picture of 1200 × 627 pixels with the official logo and
the student's name, and a public page such as
`/share/task-1?name=Asha%20Rao&day=2026-12-29`. The picture for all four tasks is a
certificate in the style of the program's own one. The layouts are in
`app/share/[achievement]/image/pictures.tsx`.

| Button | What happens |
| --- | --- |
| LinkedIn | Opens a post with the text filled in and saves the picture. The student adds it with LinkedIn's picture icon and presses Post |
| Instagram | Opens Instagram, saves the picture and copies the text |
| WhatsApp, X | Opens a message or post with the text filled in |

On phones and tablets, LinkedIn and Instagram use the device's own share list,
which receives the picture and the text together.

- A website cannot attach a picture to someone's post or press Post for them.
- LinkedIn does not document the address that fills in the text, so it may change.
  The text is also copied, so the student can paste it.
- Posts link to the badge page only when the site has a public address. LinkedIn
  shows such a link as a small preview, which is why the picture is added to the
  post itself.
- The name and date are in the link. Nothing is stored on the server, so anyone can
  edit a link and get a picture with another name. The pictures say that they
  recognise practice work, and the page says that they are not verified.
- LinkedIn keeps a preview for some time, so a changed design may not show at once.
- For names in scripts such as Hindi, the server fetches a font from Google Fonts
  and sends it the characters it needs. Joined letters are not drawn correctly, so
  the name form suggests English letters.
- Names, descriptions and post texts are in `content/achievements.ts`. The badge
  pictures may contain shapes only, because the share picture cannot draw text
  inside them.

## Limits to tell students about

- Clearing browser data or changing device loses all progress.
- Tests are delivered to the browser and can be read or changed. Use the results
  for practice, not for exams or for certificates that must be trusted.
- Coding needs a screen at least 768 pixels wide. Smaller screens can read tasks.

## Change the modules

The home page cards come from `content/modules.ts`. Numbers and titles follow the
curriculum on the program's website. A module without `open` is blurred and marked
"Coming soon". Add `open` when its page is ready. Explain each topic in one plain
sentence, without code, because beginners read this page first.

## Look

The site looks like a part of the campus, https://campus.ugsot.com. It uses the
same colours, text sizes, spacing, icons (`lucide-react`) and light and dark
themes. No web font is loaded: like the campus, it shows the font of the
student's own system.

| What | Where |
| --- | --- |
| Colours, corner sizes and shadows, light and dark | `app/globals.css` |
| Buttons, cards, links and code boxes that several pages share | `components/ui.ts` |
| Choice between light and dark | `lib/theme.ts`, `components/ThemeSwitch.tsx` |
| Syntax colours of the code editor | `components/PythonEditor.tsx` |
| Logo on the site | `public/brand/`, one file for light and one for dark backgrounds |
| Logo in the pictures | `assets/share/logo.png`, the same logo at 250 × 80 pixels |
| Browser tab and phone icons | `app/icon.png`, `app/apple-icon.png` |
| Colours of the pictures | `app/share/[achievement]/image/pictures.tsx` |
| Disclaimer | `components/Footer.tsx` and `pictures.tsx` |

Until a student chooses a theme, the site follows the setting of their computer.

## Merge it into the campus

The pages have no menu of their own, and they fill whatever width they are given.
Put the campus menu beside them.

- **Do not copy `app/globals.css`.** Its names are the campus's own names
  (`bg-surface`, `text-text-muted`, `bg-brand-tint`, `animate-fade-rise` and so
  on), so the components pick up the campus values by themselves. Tailwind
  creates the few classes that the campus does not use yet.
- **Leave out the page frame**: `components/Header.tsx` (logo, theme switch and
  name), `components/Footer.tsx`, `components/ThemeSwitch.tsx` and `lib/theme.ts`.
  The breadcrumb and the "Your details" pop-up are also in `Header.tsx`. Move them
  if the campus should keep them.
- **Set `--header`** to the height of whatever the campus shows above a page, or
  leave it out if there is nothing. The coding page fills the rest of the screen.
- **The theme is shared already.** Both sites read `data-theme` on `<html>` and
  store the choice as `sot-theme`.
- Student names come from `components/NameForm.tsx` and are kept in
  `localStorage`. The campus knows the signed-in student, so it can call
  `updateProgress` from `lib/progress.ts` with that name instead of asking.

## Change a task

1. Edit the contract in `content/task-N.ts`. The contract is the source of truth.
2. Update the starter code, `content/tests/task-N.ts` and `reference-solutions/`
   to match. Give every rule a test with `visible: true`, or students will pass
   Run Code and then fail Submit.
3. Add a mistake to `reference-solutions/solutions.test.ts` for each new rule, then run
   `npm test`. It checks that the reference earns full marks, that differently
   written solutions pass and that Run Code catches every listed mistake.

The helpers available to tests are listed at the top of
`public/python/harness.py`.

### Kept simple on purpose

This is a student's first assignment, so the contracts are smaller than in the
original specification.

| Task | Decision |
| --- | --- |
| All | Starter code lists the steps as comments. Functions return `None` or `False` instead of raising errors, and there is no type checking |
| 1 | `find_task` returns the dictionary itself, not a copy, because Task 2 updates it |
| 2 | Search looks at the title only |
| 3 | Static methods, class variables and method resolution order are in the concept check, not the code |
| 4 | Students write `storage.py` only. The menu program, `main.py`, is given |
| Git and GitHub | Guided on the completion page, not marked |
