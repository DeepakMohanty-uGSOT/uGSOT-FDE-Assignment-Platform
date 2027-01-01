"use client";

import { useId, useState } from "react";
import { cleanName, NAME_MAX_LENGTH, updateProgress } from "@/lib/progress";
import { PRIMARY, SECONDARY } from "./ui";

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
      <div className="px-5 pt-4 pb-5">
        <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-text-muted">
          Student name
        </label>
        <input
          id={id}
          name="name"
          className="w-full rounded-lg border border-border bg-surface-sunken px-3 py-2 text-sm text-text outline-none focus:border-brand focus:ring-2 focus:ring-ring"
          autoComplete="name"
          defaultValue={initial}
          maxLength={NAME_MAX_LENGTH}
          required
          aria-invalid={error}
          aria-describedby={`${id}-error ${id}-note`}
          onChange={() => setError(false)}
        />
        <p id={`${id}-error`} role="alert" className="min-h-6 pt-1 text-[12px] font-semibold text-danger">
          {error && "Enter your name to continue."}
        </p>
        <p id={`${id}-note`} className="text-[12.5px] leading-relaxed text-text-muted">
          Shown on your badges and certificate, where English letters look best. Your name and progress stay in this
          browser unless you share a badge.
        </p>
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-3">
        {onCancel && (
          <button type="button" className={SECONDARY} onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className={PRIMARY}>
          {action}
        </button>
      </div>
    </form>
  );
}
