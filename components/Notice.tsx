import type { LucideIcon } from "lucide-react";
import { CARD, EYEBROW } from "./ui";

interface Props {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  text: string;
  /** The way on: one link or button. */
  children: React.ReactNode;
}

/** A page that has nothing to show yet says why, and where to go. */
export function Notice({ icon: Icon, eyebrow, title, text, children }: Props) {
  return (
    <section className={`${CARD} relative overflow-hidden px-5 py-10 text-center motion-safe:animate-fade-rise`}>
      <div
        aria-hidden
        className="pointer-events-none absolute -top-12 -right-10 h-40 w-40 rounded-full bg-brand/10 blur-2xl"
      />
      <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-tint text-brand">
        <Icon aria-hidden className="h-7 w-7" />
      </span>
      <p className={`relative mt-4 ${EYEBROW} text-text-subtle`}>{eyebrow}</p>
      <h1 className="relative mt-1 text-[20px] font-extrabold">{title}</h1>
      <p className="relative mx-auto mt-2 max-w-[46ch] text-[13.5px] leading-relaxed text-text-muted">{text}</p>
      <div className="relative mt-5">{children}</div>
    </section>
  );
}
