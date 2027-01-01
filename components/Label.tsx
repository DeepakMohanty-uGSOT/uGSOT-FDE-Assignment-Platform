/** The line above a page title, marked with the brand's slanted red stroke. */
export const Label = ({ children }: { children: React.ReactNode }) => (
  <p className="flex items-center gap-2.5 text-lg leading-snug font-semibold tracking-[-0.02em] sm:text-xl">
    <span aria-hidden className="ml-1 block h-6 w-[3px] shrink-0 -skew-x-18 rounded-full bg-accent" />
    {children}
  </p>
);
