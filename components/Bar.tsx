/** A progress bar. Always write the number next to it. */
export const Bar = ({ percent, className }: { percent: number; className: string }) => (
  <div aria-hidden className={`overflow-hidden rounded-full bg-surface-sunken ${className}`}>
    <div
      className="h-full rounded-full bg-brand transition-[width] duration-700 ease-out motion-reduce:transition-none"
      style={{ width: `${percent}%` }}
    />
  </div>
);
