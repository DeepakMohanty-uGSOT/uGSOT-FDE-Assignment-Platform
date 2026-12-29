"use client";

import { useState } from "react";
import type { CheckpointQuestion, TaskId } from "@/lib/types";

function Question({ id, item }: { id: string; item: CheckpointQuestion }) {
  const [choice, setChoice] = useState<number>();
  const [checked, setChecked] = useState(false);
  const correct = choice === item.answer;

  return (
    <fieldset>
      <legend className="font-medium">{item.question}</legend>
      {item.code && <pre className="code-block mt-2">{item.code}</pre>}
      <div className="mt-2 space-y-1">
        {item.options.map((option, index) => (
          <label key={option} className="flex gap-2.5 py-0.5">
            <input
              type="radio"
              name={id}
              className="accent-accent"
              checked={choice === index}
              onChange={() => {
                setChoice(index);
                setChecked(false);
              }}
            />
            {option}
          </label>
        ))}
      </div>
      <button
        type="button"
        className="btn btn-plain mt-2 min-h-9 px-4 text-sm"
        disabled={choice === undefined}
        onClick={() => setChecked(true)}
      >
        Check answer
      </button>
      <p role="status" className="mt-2">
        {checked && (
          <>
            <strong className={correct ? "text-good" : "text-bad"}>{correct ? "Correct." : "Not quite."}</strong>{" "}
            {correct ? item.explanation : "Think it over and choose again."}
          </>
        )}
      </p>
    </fieldset>
  );
}

export function Checkpoint({ taskId, questions }: { taskId: TaskId; questions: CheckpointQuestion[] }) {
  return (
    <div className="space-y-6">
      {questions.map((item, index) => (
        <Question key={item.question} id={`check-${taskId}-${index}`} item={item} />
      ))}
    </div>
  );
}
