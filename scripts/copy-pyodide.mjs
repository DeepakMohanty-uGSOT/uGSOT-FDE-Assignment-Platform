// Copies the Python runtime from node_modules into public/ so the site serves
// it from its own origin. Runs automatically before `dev` and `build`.
import { cp, mkdir, readFile, rm, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "node_modules", "pyodide");
const { version } = JSON.parse(await readFile(path.join(source, "package.json"), "utf8"));
const base = path.join(root, "public", "pyodide");
const target = path.join(base, version);

const files = [
  "pyodide.mjs",
  "pyodide.asm.mjs",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
];

const sizeOf = (file) => stat(file).then((s) => s.size, () => -1);
const sizes = await Promise.all(
  files.map(async (f) => (await sizeOf(path.join(source, f))) === (await sizeOf(path.join(target, f)))),
);

if (sizes.every(Boolean)) {
  console.log(`Pyodide ${version} is already in public/pyodide.`);
} else {
  await rm(base, { recursive: true, force: true });
  await mkdir(target, { recursive: true });
  await Promise.all(files.map((f) => cp(path.join(source, f), path.join(target, f))));
  console.log(`Copied Pyodide ${version} to public/pyodide/${version}.`);
}
