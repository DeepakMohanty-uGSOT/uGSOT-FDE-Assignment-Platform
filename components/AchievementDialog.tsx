"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { achievements, pictureKind, type Achievement } from "@/content/achievements";
import { IMAGE_SIZE, imagePath, type ShareDetails } from "@/lib/share";
import logo from "@/public/brand/logo.webp";
import { Arrow } from "./Arrow";
import { Badge } from "./Badge";
import { PartyPoppers } from "./PartyPoppers";
import { ShareButtons } from "./ShareButtons";

export interface Celebration {
  achievement: Achievement;
  details: ShareDetails;
  /** Where the student goes from here. */
  next?: { href: string; label: string };
}

interface Props {
  celebration: Celebration;
  /** True right after a badge is earned, false when it is opened again. */
  isNew?: boolean;
  onClose: () => void;
}

/** Opens as soon as it is rendered. The parent removes it on `onClose`. */
export function AchievementDialog({ celebration, isNew = false, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const { achievement, details, next } = celebration;
  const special = !achievement.task;

  useEffect(() => {
    const element = dialog.current;
    if (!element || element.open) return;
    element.showModal();
    // Read out first, and no button is pressed by accident.
    title.current?.focus();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="achievement-title"
      onClose={onClose}
      className="max-h-none w-[min(56rem,calc(100vw-1.5rem))] max-w-none overflow-visible bg-transparent text-ink"
    >
      <div className="flex items-end justify-between">
        <p className="rounded-tl-sm bg-white pt-2 pr-10 pl-5 [clip-path:polygon(0_0,calc(100%-22px)_0,100%_100%,0_100%)] sm:pl-7">
          <Image src={logo} alt="upGrad School of Technology" sizes="140px" loading="eager" className="h-9 w-auto" />
        </p>
        <button
          type="button"
          aria-label="Close"
          className="mb-2 grid size-10 place-items-center rounded-sm bg-white transition-colors hover:bg-accent hover:text-white focus-visible:outline-white"
          onClick={() => dialog.current?.close()}
        >
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
            <path d="M3 3l10 10M13 3 3 13" />
          </svg>
        </button>
      </div>

      <div className="max-h-[calc(100dvh-5rem)] overflow-y-auto rounded-sm rounded-tl-none bg-white">
        <div className="flex flex-col items-center gap-x-8 gap-y-5 px-5 pt-5 pb-7 text-center sm:flex-row sm:px-7 sm:text-left">
          <div className="relative isolate grid w-full shrink-0 place-items-center self-stretch overflow-hidden rounded-sm bg-pink p-4 sm:w-56 md:w-80">
            <div aria-hidden className="dots absolute inset-0 -z-10" />
            <Badge id={achievement.id} size={176} className="motion-safe:animate-award" />
            {special && (
              <ul aria-label="Your other badges" className="absolute inset-4 grid grid-cols-2 content-between sm:max-md:hidden">
                {achievements
                  .filter(({ task }) => task)
                  .map(({ id, badge }) => (
                    <li key={id} title={badge} className="even:justify-self-end">
                      <Badge id={id} size={56} />
                      <span className="sr-only">{badge}</span>
                    </li>
                  ))}
              </ul>
            )}
          </div>
          <div className="min-w-0">
            <h2 ref={title} id="achievement-title" tabIndex={-1} className="title-dialog outline-none">
              Congratulations, <span className="text-accent">{details.name}</span>
            </h2>
            <p className="mt-3 text-lg font-semibold tracking-[-0.02em]">
              {special ? `You earned the special badge: ${achievement.badge}` : `You earned the ${achievement.badge} badge`}
            </p>
            <p className="mt-1 text-body">{achievement.message}</p>
            {next && (
              <Link href={next.href} className="group btn btn-primary mt-5">
                {next.label}
                <Arrow />
              </Link>
            )}
          </div>
        </div>

        <div className="grid gap-x-8 gap-y-5 border-t border-line bg-panel px-5 py-6 sm:px-7 md:grid-cols-[20rem_minmax(0,1fr)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- already the exact size */}
          <img
            src={imagePath(achievement.id, details)}
            {...IMAGE_SIZE}
            alt={`Your picture to share: ${details.name} earned the ${achievement.badge} badge`}
            className="h-auto w-full self-start bg-white shadow-[0_0_0_1px_rgb(5_5_5/0.08),0_18px_40px_-24px_rgb(5_5_5/0.5)]"
          />
          <div>
            <h3 className="title-card mb-3.5">Share your {pictureKind(achievement)}</h3>
            <ShareButtons achievement={achievement} details={details} />
          </div>
        </div>
      </div>

      {isNew && <PartyPoppers waves={special ? 5 : 2} />}
    </dialog>
  );
}
