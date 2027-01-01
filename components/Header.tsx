"use client";

import { ArrowLeft, Pencil, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { MODULE_PATH } from "@/lib/paths";
import { canPersist, resetProgress } from "@/lib/progress";
import { Logo } from "./Logo";
import { Modal } from "./Modal";
import { NameForm } from "./NameForm";
import { ThemeSwitch } from "./ThemeSwitch";
import { SECONDARY } from "./ui";
import { useProgress } from "./use-progress";

/** `trail` lists the pages between the home page and the current section. */
export function Header({ trail = [] }: { trail?: { label: string; href: string }[] }) {
  const pathname = usePathname();
  const progress = useProgress();
  const name = progress?.name ?? "";

  return (
    <header className="px-4">
      <div className="flex flex-wrap items-center gap-x-3 py-2 lg:h-(--header) lg:py-0">
        {/* The logo files have empty space on their left, so they start a little earlier. */}
        <Link href="/" className="-ml-1 shrink-0 rounded-lg">
          <Logo />
        </Link>

        {trail.length > 0 && (
          <nav aria-label="Breadcrumb" className="order-last min-w-0 basis-full sm:order-none sm:flex-1 sm:basis-0">
            <ol className="flex items-center gap-0.5 text-[12.5px] text-text-subtle">
              {[{ label: "FDE Assignments", href: "/" }, ...trail].map(({ label, href }, index) => (
                <li key={href} className="flex min-w-0 items-center gap-0.5 first:shrink-0">
                  {index > 0 && <span aria-hidden>/</span>}
                  {href === pathname ? (
                    <span aria-current="page" className="truncate px-1.5 py-1">
                      {label}
                    </span>
                  ) : (
                    <Link
                      href={href}
                      className="inline-flex min-w-0 items-center gap-1 rounded-lg px-1.5 py-1 font-semibold transition hover:bg-surface-hover hover:text-text"
                    >
                      {index === 0 && <ArrowLeft aria-hidden className="h-4 w-4 shrink-0" />}
                      <span className="truncate">{label}</span>
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="ml-auto flex min-w-0 items-center gap-1.5">
          <ThemeSwitch />
          {name && <Details name={name} />}
        </div>
      </div>

      {progress && !canPersist() && (
        <p
          role="status"
          className="mb-3 flex gap-2 rounded-xl bg-warning-tint px-3 py-2.5 text-[13px] text-text"
        >
          <TriangleAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          This browser is not letting the page save anything. Your work will be lost when you close this tab.
        </p>
      )}
    </header>
  );
}

/** The student's name. It opens a pop-up to change the name or start again. */
function Details({ name }: { name: string }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [confirming, setConfirming] = useState(false);
  const [opened, setOpened] = useState(0);
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        aria-label={`${name}, edit your details`}
        className="flex min-w-0 items-center gap-2 rounded-full border border-border bg-surface p-1 pr-3 text-[12.5px] font-semibold transition hover:border-border-strong hover:bg-surface-hover"
        onClick={() => {
          setConfirming(false);
          setOpened((n) => n + 1);
          dialog.current?.showModal();
        }}
      >
        <span
          aria-hidden
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-tint text-[12px] font-extrabold text-brand uppercase"
        >
          {[...name][0]}
        </span>
        <span className="hidden max-w-48 truncate sm:inline">{name}</span>
        <Pencil aria-hidden className="h-3.5 w-3.5 shrink-0 text-text-subtle" />
      </button>

      <Modal ref={dialog} title="Your details">
        <NameForm key={opened} initial={name} action="Save name" onSaved={close} onCancel={close} />
        <div className="border-t border-border px-5 py-3 text-[12.5px]">
          {confirming ? (
            <>
              <p className="leading-relaxed">
                This deletes your scores and all your code in this browser. It cannot be undone.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="rounded-lg bg-danger px-4 py-2.5 text-[13.5px] font-bold text-white transition hover:brightness-90 active:scale-95"
                  onClick={() => {
                    close();
                    resetProgress();
                    router.push(MODULE_PATH);
                  }}
                >
                  Delete my progress
                </button>
                <button type="button" className={SECONDARY} onClick={() => setConfirming(false)}>
                  Keep it
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              className="rounded-sm font-semibold text-danger hover:underline"
              onClick={() => setConfirming(true)}
            >
              Reset progress
            </button>
          )}
        </div>
      </Modal>
    </>
  );
}
