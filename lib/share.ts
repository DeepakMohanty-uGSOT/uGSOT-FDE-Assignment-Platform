import { cleanName } from "./progress";

export const IMAGE_SIZE = { width: 1200, height: 627 };

export interface ShareDetails {
  name: string;
  /** Local calendar day, as YYYY-MM-DD. */
  day?: string;
}

/** The student's own calendar day, not the UTC one. */
export function localDay(iso: string): string {
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatDay(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

const query = ({ name, day }: ShareDetails) => new URLSearchParams({ name, ...(day && { day }) }).toString();

export const sharePath = (id: string, details: ShareDetails) => `/share/${id}?${query(details)}`;
export const imagePath = (id: string, details: ShareDetails) => `/share/${id}/image?${query(details)}`;

/**
 * Reads details from a public link. Anyone can edit the link, so only
 * characters that belong in a name are kept.
 */
export function readShareDetails(params: { name?: unknown; day?: unknown }): ShareDetails {
  const text = typeof params.name === "string" ? params.name : "";
  const name = cleanName(text.replace(/[^\p{L}\p{M}\p{N} .'’-]/gu, " ")) || "A student";
  const day = typeof params.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.day) ? params.day : undefined;
  const valid = day && !Number.isNaN(Date.parse(`${day}T00:00:00Z`));
  return { name, day: valid ? day : undefined };
}

/** Addresses that only work on this computer or network. No other site can open them. */
export const isPublicHost = (hostname: string) =>
  !/^(localhost$|0\.0\.0\.0$|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[)|\.local(host)?$/.test(hostname);

/**
 * Opens LinkedIn's post box with the text filled in. LinkedIn does not document
 * this address, but its official share link leaves the text empty. The student
 * has to add the picture: no address can attach one.
 */
export const linkedInUrl = (text: string) =>
  `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;
export const whatsAppUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
export const xUrl = (text: string) => `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
