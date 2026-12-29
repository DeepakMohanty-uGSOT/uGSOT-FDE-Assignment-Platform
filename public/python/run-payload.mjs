// @ts-check
/** @typedef {import("../../lib/types").RunPayload} RunPayload */
/** @typedef {import("../../lib/types").RunResult} RunResult */

/**
 * Loads the student's code, then runs each test in a fresh namespace.
 * `onStep` is called before every step so a time-out can name what was running.
 *
 * @param {{ globals: any }} python the loaded Pyodide
 * @param {RunPayload} payload
 * @param {(step: string) => void} [onStep]
 * @returns {RunResult}
 */
export function runPayload(python, payload, onStep = () => {}) {
  onStep("Loading your code");
  const prepare = python.globals.get("prepare");
  const loaded = JSON.parse(prepare(JSON.stringify(payload)));
  if (loaded.loadError) return { ...loaded, tests: [] };

  const runTest = python.globals.get("run_test");
  const tests = payload.tests.map((test) => {
    onStep(test.name);
    return JSON.parse(runTest(JSON.stringify(test)));
  });
  return { ...loaded, tests };
}
