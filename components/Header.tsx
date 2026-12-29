"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { MODULE_PATH, WORKSPACE_PATH } from "@/lib/paths";
import { canPersist, resetProgress } from "@/lib/progress";
import logo from "@/public/brand/logo.webp";
import { NameForm } from "./NameForm";
import { useProgress } from "./use-progress";

/** `trail` lists the pages between the home page and the current section. */
export function Header({ trail = [] }: { trail?: { label: string; href: string }[] }) {
  const router = useRouter();
  const progress = useProgress();
  const dialog = useRef<HTMLDialogElement>(null);
  const [confirming, setConfirming] = useState(false);
  const [opened, setOpened] = useState(0);
  const name = progress?.name ?? "";
  // The coding page uses the whole width of the screen, and so does its header.
  const side = usePathname().startsWith(WORKSPACE_PATH) ? "px-5 lg:px-6" : "px-(--side)";

  return (
    <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-md">
      <div className={`flex h-(--nav-h) items-center justify-between gap-6 border-b border-ink/8 ${side}`}>
        <nav aria-label="Site" className="flex min-w-0 items-center gap-3 text-[0.9375rem] font-medium">
          <Link href="/" className="flex shrink-0 items-center gap-4 rounded-sm">
            <Image
              src={logo}
              alt="upGrad School of Technology"
              sizes="140px"
              loading="eager"
              className="h-9 w-auto lg:h-10"
            />
            <span className={`border-l border-line py-1 pl-4 ${trail.length > 0 ? "hidden lg:inline" : ""}`}>
              FDE Assignments
            </span>
          </Link>
          {trail.map(({ label, href }, index) => (
            <span
              key={href}
              className={`min-w-0 items-center gap-3 ${index < trail.length - 1 ? "hidden md:flex" : "flex"}`}
            >
              <span aria-hidden className="font-semibold text-accent">
                /
              </span>
              <Link href={href} className="truncate text-body transition-colors hover:text-ink">
                {label}
              </Link>
            </span>
          ))}
        </nav>
        {name && (
          <button
            type="button"
            className="group flex min-w-0 items-center gap-2.5 rounded-sm py-1 text-[0.9375rem]"
            aria-label={`${name}, edit your details`}
            onClick={() => {
              setConfirming(false);
              setOpened((n) => n + 1);
              dialog.current?.showModal();
            }}
          >
            <span
              aria-hidden
              className="grid size-9 shrink-0 place-items-center rounded-sm bg-ink font-semibold text-white uppercase transition-colors group-hover:bg-accent"
            >
              {[...name][0]}
            </span>
            <span className="hidden truncate font-medium sm:inline">{name}</span>
            <svg viewBox="0 0 16 16" className="size-3.5 shrink-0 text-muted" aria-hidden>
              <path
                d="M3 13l.7-3L10.5 3.2a1 1 0 011.4 0l.9.9a1 1 0 010 1.4L6 12.3 3 13z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>
      {progress && !canPersist() && (
        <p role="status" className={`border-b border-line bg-bad-soft py-2 text-sm ${side}`}>
          This browser is not letting the page save anything. Your work will be lost when you close this tab.
        </p>
      )}

      {name && (
        <dialog
          ref={dialog}
          aria-labelledby="details-title"
          className="w-[min(28rem,calc(100vw-2rem))] rounded-sm bg-white p-8 text-ink"
        >
          <h2 id="details-title" className="title-section mb-5">
            Your <span className="text-accent">details</span>
          </h2>
          <NameForm
            key={opened}
            initial={name}
            action="Save name"
            onSaved={() => dialog.current?.close()}
            onCancel={() => dialog.current?.close()}
          />
          <div className="mt-7 border-t border-line pt-5 text-sm">
            {confirming ? (
              <>
                <p>This deletes your scores and all your code in this browser. It cannot be undone.</p>
                <div className="mt-3 flex gap-3">
                  <button
                    type="button"
                    className="btn btn-accent"
                    onClick={() => {
                      dialog.current?.close();
                      resetProgress();
                      router.push(MODULE_PATH);
                    }}
                  >
                    Delete my progress
                  </button>
                  <button type="button" className="btn btn-plain" onClick={() => setConfirming(false)}>
                    Keep it
                  </button>
                </div>
              </>
            ) : (
              <button type="button" className="link" onClick={() => setConfirming(true)}>
                Reset progress
              </button>
            )}
          </div>
        </dialog>
      )}
    </header>
  );
}
