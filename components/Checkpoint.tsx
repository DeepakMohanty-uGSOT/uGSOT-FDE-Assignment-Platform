"use client";

import { useState } from "react";
import type { CheckpointQuestion, TaskId } from "@/lib/types";
import { CODE_BLOCK } from "./ui";

function Question({ id, item }: { id: string; item: CheckpointQuestion }) {
  const [choice, setChoice] = useState<number>();
  const [checked, setChecked] = useState(false);
  const correct = choice === item.answer;

  return (
    <fieldset>
      <legend className="text-[14px] leading-snug font-bold">{item.question}</legend>
      {item.code && <pre className={`mt-2 ${CODE_BLOCK}`}>{item.code}</pre>}
      <div className="mt-2.5 space-y-2">
        {item.options.map((option, index) => (
          <label
            key={option}
            className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border px-3 py-2.5 text-[13.5px] leading-snug transition hover:bg-surface-hover has-checked:border-brand has-checked:bg-brand-tint/50 dark:has-checked:bg-surface-sunken/50"
          >
            <input
              type="radio"
              name={id}
              className="h-[18px] w-[18px] shrink-0 appearance-none rounded-full border-2 border-border-strong checked:border-[5px] checked:border-brand"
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
        className="mt-2.5 rounded-lg border border-border px-3 py-2 text-[12.5px] font-bold transition hover:bg-surface-hover active:scale-95 disabled:pointer-events-none disabled:opacity-60"
        disabled={choice === undefined}
        onClick={() => setChecked(true)}
      >
        Check answer
      </button>
      <p role="status" className={checked ? "mt-2 text-[13.5px]" : ""}>
        {checked && (
          <>
            <strong className={correct ? "text-success" : "text-danger"}>{correct ? "Correct." : "Not quite."}</strong>{" "}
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
