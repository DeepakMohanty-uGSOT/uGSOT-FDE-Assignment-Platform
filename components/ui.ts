/** Class names that several pages share. They are the ones campus.ugsot.com uses. */

export const CARD = "rounded-2xl border border-border bg-surface";

const BUTTON =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[13.5px] font-bold whitespace-nowrap transition active:scale-95 disabled:pointer-events-none disabled:opacity-60";
export const PRIMARY = `${BUTTON} group bg-brand text-brand-contrast shadow-sm hover:bg-brand-hover`;
export const SECONDARY = `${BUTTON} group border border-border text-text hover:bg-surface-hover`;

export const LINK = "rounded-sm font-semibold text-brand hover:underline";

/** A short fact in a grey pill. */
export const CHIP = "rounded-full bg-surface-hover px-2.5 py-1 text-[12px] font-semibold text-text-muted";

/** A small line of capitals above a title. */
export const EYEBROW = "text-[11px] font-bold tracking-[0.14em] uppercase";

export const CODE_INLINE = "rounded bg-surface-sunken px-1 py-0.5 font-mono text-[12.5px] wrap-anywhere";
export const CODE_BLOCK =
  "premium-scroll overflow-x-auto rounded-xl border border-border bg-surface-sunken px-3 py-2.5 font-mono text-[12.5px] leading-[1.6] text-text";
/** What a program prints, in the colours of the campus terminal. */
export const CODE_OUTPUT =
  "premium-scroll overflow-x-auto rounded-xl border border-border bg-[#0b0d12] px-3 py-2.5 font-mono text-[12.5px] leading-[1.55] text-[#d4d4d4]";
