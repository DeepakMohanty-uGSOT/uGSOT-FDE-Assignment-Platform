import { EYEBROW } from "./ui";

interface Props {
  eyebrow: string;
  title: string;
  /** One or two sentences below the title. */
  children: React.ReactNode;
  /** A row below the text, such as the progress and the next step. */
  footer?: React.ReactNode;
  /** The dark card stands above a badge or certificate. */
  dark?: boolean;
}

/** The card at the top of a page. */
export function Intro({ eyebrow, title, children, footer, dark = false }: Props) {
  return (
    <section
      className={`relative overflow-hidden rounded-2xl border border-border p-5 motion-safe:animate-fade-rise ${
        dark ? "bg-[#0f1117] text-white" : "bg-surface"
      }`}
    >
      <div
        aria-hidden
        className={`pointer-events-none absolute -right-10 rounded-full ${
          dark ? "-top-16 h-48 w-48 bg-brand/30 blur-3xl" : "-top-12 h-40 w-40 bg-brand/10 blur-2xl"
        }`}
      />
      <p className={`relative ${EYEBROW} ${dark ? "text-red-300" : "text-brand"}`}>{eyebrow}</p>
      <h1 className="relative mt-0.5 text-[23px] leading-tight font-extrabold">{title}</h1>
      <p className={`relative mt-1.5 max-w-[62ch] text-[13.5px] ${dark ? "text-white/70" : "text-text-muted"}`}>
        {children}
      </p>
      {footer && <div className="relative mt-4">{footer}</div>}
    </section>
  );
}
