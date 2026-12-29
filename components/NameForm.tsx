"use client";

import { useId, useState } from "react";
import { cleanName, NAME_MAX_LENGTH, updateProgress } from "@/lib/progress";

/** Asks for the display name. Used before starting and when editing. */
export function NameForm({
  initial = "",
  action,
  onSaved,
  onCancel,
}: {
  initial?: string;
  action: string;
  onSaved?: () => void;
  onCancel?: () => void;
}) {
  const id = useId();
  const [error, setError] = useState(false);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const input = event.currentTarget.elements.namedItem("name") as HTMLInputElement;
        const name = cleanName(input.value);
        if (!name) {
          setError(true);
          input.focus();
          return;
        }
        updateProgress((current) => ({ ...current, name }));
        onSaved?.();
      }}
    >
      <label htmlFor={id} className="font-semibold">
        Student name
      </label>
      <input
        id={id}
        name="name"
        className="field mt-2"
        autoComplete="name"
        defaultValue={initial}
        maxLength={NAME_MAX_LENGTH}
        required
        aria-invalid={error}
        aria-describedby={`${id}-error ${id}-note`}
        onChange={() => setError(false)}
      />
      <p id={`${id}-error`} role="alert" className="min-h-7 pt-1.5 text-sm text-bad">
        {error && "Enter your name to continue."}
      </p>
      <p id={`${id}-note`} className="text-sm text-muted">
        Shown on your badges and certificate, where English letters look best. Your name and progress stay in this
        browser unless you share a badge.
      </p>
      <div className="mt-6 flex gap-3">
        <button type="submit" className="btn btn-primary">
          {action}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-plain" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
