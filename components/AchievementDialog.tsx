"use client";

import { ArrowRight, Share2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { achievements, pictureKind, type Achievement } from "@/content/achievements";
import { IMAGE_SIZE, imagePath, type ShareDetails } from "@/lib/share";
import { Badge } from "./Badge";
import { Logo } from "./Logo";
import { CloseButton } from "./Modal";
import { PartyPoppers } from "./PartyPoppers";
import { SectionTitle } from "./SectionTitle";
import { ShareButtons } from "./ShareButtons";
import { PRIMARY } from "./ui";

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
      className="m-auto w-[min(54rem,calc(100vw-2rem))] max-w-none overflow-hidden rounded-2xl border border-border bg-surface text-text shadow-overlay open:flex open:max-h-[calc(100dvh-2rem)] open:flex-col"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-border py-2 pr-3 pl-4">
        <Logo />
        <CloseButton onClick={() => dialog.current?.close()} />
      </div>

      <div className="premium-scroll grid min-h-0 overflow-y-auto md:grid-cols-[minmax(0,1fr)_25rem]">
        <div className="relative flex flex-col items-center justify-center overflow-hidden px-5 py-6 text-center">
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-brand/10 blur-2xl"
          />
          <p className="relative text-[11px] font-bold tracking-[0.22em] text-brand uppercase">
            {special ? "Special badge" : isNew ? "New badge" : "Your badge"}
          </p>
          <Badge
            id={achievement.id}
            size={special ? 132 : 148}
            className="relative mt-4 motion-safe:animate-[badge-pop_520ms_cubic-bezier(.2,1.4,.4,1)_both]"
          />
          <h2
            ref={title}
            id="achievement-title"
            tabIndex={-1}
            className="relative mt-4 text-xl leading-tight font-bold tracking-tight wrap-anywhere outline-none"
          >
            Congratulations, {details.name}
          </h2>
          <p className="relative mt-2 text-sm font-semibold">
            {special ? `You earned the special badge: ${achievement.badge}` : `You earned the ${achievement.badge} badge`}
          </p>
          <p className="relative mt-1 max-w-[42ch] text-[13px] leading-relaxed text-text-muted">{achievement.message}</p>
          {special && (
            <ul aria-label="Your other badges" className="relative mt-4 flex gap-3">
              {achievements
                .filter(({ task }) => task)
                .map(({ id, badge }) => (
                  <li key={id} title={badge}>
                    <Badge id={id} size={48} />
                    <span className="sr-only">{badge}</span>
                  </li>
                ))}
            </ul>
          )}
          {next && (
            <Link href={next.href} className={`${PRIMARY} relative mt-5`}>
              {next.label}
              <ArrowRight aria-hidden className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>

        <div className="border-t border-border bg-surface-sunken/50 p-4 dark:bg-surface-hover/50 md:border-t-0 md:border-l">
          <SectionTitle as="h3" icon={Share2}>
            Share your {pictureKind(achievement)}
          </SectionTitle>
          {/* eslint-disable-next-line @next/next/no-img-element -- already the exact size */}
          <img
            src={imagePath(achievement.id, details)}
            {...IMAGE_SIZE}
            alt={`Your picture to share: ${details.name} earned the ${achievement.badge} badge`}
            className="my-3 h-auto w-full rounded-xl border border-border bg-surface-sunken"
          />
          <ShareButtons achievement={achievement} details={details} />
        </div>
      </div>

      {isNew && <PartyPoppers waves={special ? 5 : 2} />}
    </dialog>
  );
}
