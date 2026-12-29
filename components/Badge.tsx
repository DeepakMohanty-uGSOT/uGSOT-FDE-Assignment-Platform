interface Props {
  /** An id from content/achievements.ts. */
  id: string;
  size: number;
  locked?: boolean;
  className?: string;
}

/** Only the picture. Always write the badge's name next to it. */
export function Badge({ id, size, locked = false, className = "" }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a small vector file needs no resizing
    <img
      src={`/badges/${id}.svg`}
      alt=""
      width={size}
      height={size}
      className={`shrink-0 transition duration-700 ${locked ? "opacity-40 grayscale" : ""} ${className}`}
    />
  );
}
