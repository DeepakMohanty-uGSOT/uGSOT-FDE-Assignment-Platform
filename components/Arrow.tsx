const Icon = ({ className }: { className: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={`absolute inset-0 size-full transition duration-600 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none ${className}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);

/** An arrow for a button with the class `group`. A second one slides in under the pointer. */
export const Arrow = () => (
  <span aria-hidden className="relative inline-block size-4.5 shrink-0 overflow-hidden">
    <Icon className="group-hover:translate-x-[120%] group-hover:opacity-0" />
    <Icon className="-translate-x-[120%] opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-hover:delay-60" />
  </span>
);
