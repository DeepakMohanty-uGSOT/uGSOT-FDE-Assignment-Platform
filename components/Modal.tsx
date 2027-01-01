"use client";

import { X } from "lucide-react";
import { useId } from "react";

export const CloseButton = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    aria-label="Close"
    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-muted transition hover:bg-surface-hover hover:text-text"
    onClick={onClick}
  >
    <X aria-hidden className="h-4 w-4" />
  </button>
);

interface Props {
  ref: React.RefObject<HTMLDialogElement | null>;
  title: string;
  children: React.ReactNode;
}

/** A small pop-up. Open it with `ref.current.showModal()`. */
export function Modal({ ref, title, children }: Props) {
  const id = useId();
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-surface text-text shadow-overlay"
    >
      <h2 id={id} className="border-b border-border py-4 pr-14 pl-5 text-base font-semibold">
        {title}
      </h2>
      {children}
      {/* Last in the code, so that an opened form starts in its first field. */}
      <div className="absolute top-3 right-3">
        <CloseButton onClick={() => ref.current?.close()} />
      </div>
    </dialog>
  );
}
