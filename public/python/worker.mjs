// @ts-check
// Runs student code away from the page. This file is served as it is rather
// than bundled: Pyodide needs a module worker, and Next.js (Turbopack) always
// bundles workers as classic ones.
import { runPayload } from "./run-payload.mjs";

/** @typedef {import("../../lib/types").WorkerRequest} WorkerRequest */
/** @typedef {import("../../lib/types").WorkerResponse} WorkerResponse */

/** @type {any} */
let python;

/** @param {WorkerResponse} message */
const send = (message) => self.postMessage(message);
/** @param {unknown} error */
const textOf = (error) => (error instanceof Error ? error.message : String(error));

async function loadHarness() {
  const response = await fetch(new URL("./harness.py", import.meta.url));
  if (!response.ok) throw new Error(`The test runner could not be downloaded (${response.status}).`);
  return response.text();
}

/**
 * Pyodide only logs a failed WebAssembly download and then waits forever, so
 * this rejects as soon as the download or its compilation fails.
 *
 * @template T
 * @param {() => Promise<T>} load
 * @returns {Promise<T>}
 */
async function failOnBrokenDownload(load) {
  const original = WebAssembly.instantiateStreaming;
  try {
    return await new Promise((resolve, reject) => {
      WebAssembly.instantiateStreaming = async (...args) => {
        try {
          return await original.apply(WebAssembly, args);
        } catch (error) {
          reject(new Error("The download did not finish. Check your connection."));
          throw error;
        }
      };
      load().then(resolve, reject);
    });
  } finally {
    WebAssembly.instantiateStreaming = original;
  }
}

/** @param {MessageEvent<WorkerRequest>} event */
self.onmessage = async ({ data }) => {
  if (data.type === "init") {
    try {
      const [{ loadPyodide }, harness] = await Promise.all([
        import(`${data.indexURL}pyodide.mjs`),
        loadHarness(),
      ]);
      const runtime = await failOnBrokenDownload(() => loadPyodide({ indexURL: data.indexURL }));
      runtime.runPython(harness);
      python = runtime;
      send({ type: "ready" });
    } catch (error) {
      send({ type: "init-error", message: textOf(error) });
    }
    return;
  }

  const { runId, payload } = data;
  try {
    if (!python) throw new Error("Python is not ready.");
    const result = runPayload(python, payload, (step) => send({ type: "progress", runId, step }));
    send({ type: "result", runId, result });
  } catch (error) {
    // The harness catches student errors, so reaching here means the
    // interpreter itself failed. The page replaces the worker.
    send({ type: "run-error", runId, message: textOf(error) });
  }
};
