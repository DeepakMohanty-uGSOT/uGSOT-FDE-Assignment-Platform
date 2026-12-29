"""Python side of the evaluator. Runs inside Pyodide in the student's browser.

It never inspects source text: tests call the public contract and compare
behaviour. Helpers available to test bodies in content/tests:

    check_equal(actual, expected, message)
    check_same(actual, expected, message)      identity, not equality
    check_true(condition, message)
    check_raises(ExceptionType, function, message)
    sample_tasks()                             fresh copy of the sample data
    temp_path(name)                            path inside a throwaway folder
    load_module(name)                          import a project module
    run_app(answers)                           run main.py with scripted input

Script tasks also see every name the student defined.
"""

import builtins, copy, importlib, io, json, os, runpy, shutil, sys, tempfile, traceback, types

sys.dont_write_bytecode = True

OUTPUT_LIMIT = 10000
REPR_LIMIT = 400
_real_builtins = dict(vars(builtins))
_real_main = sys.modules["__main__"]
_home = os.getcwd()

SAMPLE = [
    {"task_id": 1, "title": "Prepare project report", "description": "Complete the first draft",
     "status": "Pending", "priority": "Normal"},
    {"task_id": 2, "title": "Review deployment checklist", "description": "Check the deployment steps",
     "status": "Completed", "priority": "Urgent"},
    {"task_id": 3, "title": "Update documentation", "description": "Add setup instructions",
     "status": "Pending", "priority": "Normal"},
]


class LimitedWriter(io.TextIOBase):
    """Collects printed text and silently drops everything past the limit."""

    def __init__(self, limit=OUTPUT_LIMIT):
        self.parts, self.size, self.limit, self.truncated = [], 0, limit, False

    def writable(self):
        return True

    def write(self, text):
        room = self.limit - self.size
        if len(text) > room:
            self.truncated = True
        if room > 0:
            self.parts.append(text[:room])
            self.size += min(len(text), room)
        return len(text)

    def text(self):
        return "".join(self.parts) + ("\n[Output cut short]" if self.truncated else "")


class CheckFailed(Exception):
    def __init__(self, message, expected=None, actual=None):
        super().__init__(message)
        self.message, self.expected, self.actual = message, expected, actual


class InputExhausted(BaseException):
    """Not an Exception, so a student's own error handling does not swallow it."""


def show(value):
    try:
        text = repr(value)
    except Exception as error:
        text = "<value whose repr() failed: " + type(error).__name__ + ">"
    return text if len(text) <= REPR_LIMIT else text[:REPR_LIMIT] + "..."


def check_equal(actual, expected, message="Unexpected value"):
    if isinstance(expected, bool) or expected is None:
        ok = actual is expected
    else:
        ok = bool(actual == expected)
    if not ok:
        raise CheckFailed(message, show(expected), show(actual))


def check_same(actual, expected, message="Unexpected object"):
    if actual is not expected:
        note = " (an equal copy, not the same object)" if actual == expected else ""
        raise CheckFailed(message, show(expected), show(actual) + note)


def check_true(condition, message):
    if not condition:
        raise CheckFailed(message)


def check_raises(kind, function, message):
    try:
        value = function()
    except kind:
        return
    except Exception as error:
        raise CheckFailed(message, kind.__name__ + " is raised",
                          type(error).__name__ + " was raised: " + str(error)[:200])
    raise CheckFailed(message, kind.__name__ + " is raised", "No error; returned " + show(value))


def _blocked_input(prompt=""):
    raise RuntimeError("input() is not available while tests run. Call your function with fixed values instead.")


class State:
    payload = None
    folder = None


def _names():
    return [f["name"] for f in State.payload["files"]]


def _purge():
    for name in _names():
        sys.modules.pop(name[:-3], None)


def _describe(error):
    """Turn an exception into student-facing details with their own line number."""
    names = set(_names())
    result = {"type": type(error).__name__, "message": str(error)[:500]}
    if isinstance(error, SyntaxError) and os.path.basename(error.filename or "") in names:
        result.update(message=error.msg, file=os.path.basename(error.filename), line=error.lineno)
        return result
    for frame in traceback.extract_tb(error.__traceback__):
        if os.path.basename(frame.filename) in names:
            result.update(file=os.path.basename(frame.filename), line=frame.lineno)
    return result


def _exec_script():
    """Run earlier-task code, then the student's file, in one new namespace."""
    module = types.ModuleType("__main__")
    sys.modules["__main__"] = module
    for code in State.payload["support"]:
        saved, sys.stdout = sys.stdout, LimitedWriter(0)
        try:
            exec(compile(code, "earlier_task.py", "exec"), module.__dict__)
        finally:
            sys.stdout = saved
    source = State.payload["files"][0]
    exec(compile(source["code"], source["name"], "exec"), module.__dict__)
    return module.__dict__


def load_module(name):
    _purge()
    importlib.invalidate_caches()
    try:
        return importlib.import_module(name)
    except (ImportError, AttributeError) as error:
        info = _describe(error)
        where = " (%s, line %s)" % (info["file"], info["line"]) if "line" in info else ""
        raise CheckFailed("Could not import " + name + ".py" + where, None,
                          info["type"] + ": " + info["message"])


class AppRun:
    """What the program printed after each answer; replies[0] follows the first answer."""

    def __init__(self, text, marks):
        self.text = text
        self.replies = [text[a:b] for a, b in zip(marks, marks[1:] + [len(text)])]


def run_app(answers):
    _purge()
    importlib.invalidate_caches()
    out, pending, marks = LimitedWriter(), list(answers), []

    def scripted_input(prompt=""):
        out.write(str(prompt))
        if not pending:
            raise InputExhausted(str(prompt))
        answer = pending.pop(0)
        out.write(answer + "\n")
        marks.append(out.size)
        return answer

    saved_out, sys.stdout = sys.stdout, out
    builtins.input = scripted_input
    try:
        runpy.run_path(os.path.join(State.folder, "main.py"), run_name="__main__")
    except SystemExit:
        pass
    except InputExhausted as extra:
        raise CheckFailed("The program asked for more input than the menu contract allows.",
                          "Only these answers are needed: " + show(list(answers)),
                          "It asked again: " + show(str(extra)))
    except Exception as error:
        info = _describe(error)
        where = " at %s line %s" % (info["file"], info["line"]) if "line" in info else ""
        raise CheckFailed("The program stopped with an error" + where + ".",
                          "The menu keeps running until Exit", info["type"] + ": " + info["message"])
    finally:
        sys.stdout = saved_out
        builtins.input = _blocked_input
        saved_out.write(out.text())
    if pending:
        raise CheckFailed("The program ended before using every answer.",
                          "It should read all of: " + show(list(answers)),
                          "Answers never read: " + show(pending))
    return AppRun("".join(out.parts), marks)


def _enter():
    State.folder = tempfile.mkdtemp(prefix="taskflow_")
    if State.payload["mode"] == "project":
        for source in State.payload["files"]:
            with open(os.path.join(State.folder, source["name"]), "w", encoding="utf-8") as file:
                file.write(source["code"])
    os.chdir(State.folder)
    sys.path.insert(0, State.folder)
    builtins.input = _blocked_input
    sys.stdout = sys.stderr = LimitedWriter()
    return sys.stdout


def _leave(saved):
    sys.stdout, sys.stderr = saved
    vars(builtins).update(_real_builtins)
    sys.modules["__main__"] = _real_main
    _purge()
    os.chdir(_home)
    if State.folder in sys.path:
        sys.path.remove(State.folder)
    shutil.rmtree(State.folder, ignore_errors=True)


def prepare(payload_json):
    """Load the code once to report syntax and start-up errors before testing."""
    State.payload = json.loads(payload_json)
    saved, result, out = (sys.stdout, sys.stderr), {}, None
    out = _enter()
    try:
        for source in State.payload["files"]:
            compile(source["code"], source["name"], "exec")
        if State.payload["mode"] == "script":
            _exec_script()
    except BaseException as error:
        result["loadError"] = _describe(error)
    finally:
        _leave(saved)
    result["output"] = out.text()
    return json.dumps(result)


def run_test(test_json):
    test = json.loads(test_json)
    result = {"id": test["id"], "passed": False}
    saved = (sys.stdout, sys.stderr)
    out = _enter()
    try:
        env = {}
        if State.payload["mode"] == "script":
            sys.stdout = LimitedWriter(0)
            env.update(_exec_script())
            sys.stdout = out
        for name in test.get("needs") or []:
            if name not in env:
                raise CheckFailed(name + " is not defined. Keep the required name exactly as given.")
        env.update(
            check_equal=check_equal, check_same=check_same, check_true=check_true,
            check_raises=check_raises, load_module=load_module, run_app=run_app,
            sample_tasks=lambda: copy.deepcopy(SAMPLE),
            temp_path=lambda name: os.path.join(State.folder, name),
        )
        exec(compile(test["code"], "<test>", "exec"), env)
        result["passed"] = True
    except CheckFailed as failure:
        result["message"] = failure.message
        if failure.expected is not None:
            result["expected"] = failure.expected
        if failure.actual is not None:
            result["actual"] = failure.actual
    except BaseException as error:
        result["error"] = _describe(error)
    finally:
        _leave(saved)
    if out.size:
        result["output"] = out.text()
    return json.dumps(result)
