"use client";

import { Copy, Download, ExternalLink, Linkedin } from "lucide-react";
import { useEffect, useState } from "react";
import { imageFileName, type Achievement } from "@/content/achievements";
import { download } from "@/lib/download";
import { imagePath, isPublicHost, linkedInUrl, sharePath, whatsAppUrl, xUrl, type ShareDetails } from "@/lib/share";

const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};

/** Looks like the button in LinkedIn's post box. */
const PictureIcon = () => (
  <svg viewBox="0 0 20 16" className="mx-0.5 inline h-4 align-[-3px]" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="1" y="1" width="18" height="14" rx="2.5" />
    <circle cx="6.500" cy="5.500" r="1.500" />
    <path d="M1.500 13 7 9l3 2.500 4-4.500 5 5.500" strokeLinejoin="round" />
  </svg>
);

const SHARE = "inline-flex h-11 items-center justify-center gap-2 rounded-xl text-[14px] font-semibold transition";
const OTHER = `${SHARE} border border-border bg-surface text-text hover:bg-surface-hover`;
const SMALL = "inline-flex items-center gap-1.5 rounded-sm font-semibold text-brand hover:underline";

/** Must only be rendered in the browser: links need the site's own address. */
export function ShareButtons({ achievement, details }: { achievement: Achievement; details: ShareDetails }) {
  const [message, setMessage] = useState("");
  const [shareable, setShareable] = useState<File>();
  const picture = imagePath(achievement.id, details);
  const fileName = imageFileName(achievement);
  const page = window.location.origin + sharePath(achievement.id, details);
  const online = isPublicHost(window.location.hostname);
  // Nobody else can open a page on this computer, so its link is left out.
  const text = online ? `${achievement.caption}\n\n${page}` : achievement.caption;

  // Phones and tablets can hand the picture straight to an app. It is fetched
  // early, because browsers only allow sharing right after a tap.
  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches || !navigator.canShare) return;
    let current = true;
    fetch(picture)
      .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(response.statusText))))
      .then((blob) => {
        const file = new File([blob], fileName, { type: "image/png" });
        if (current && navigator.canShare({ files: [file] })) setShareable(file);
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [picture, fileName]);

  /** No link can attach a picture to a post, so it is saved for the student to add. */
  const preparePost = (event: React.MouseEvent) => {
    const copying = copyText(text);
    if (shareable) {
      event.preventDefault();
      navigator.share({ files: [shareable], text }).catch(() => {});
      return;
    }
    download(picture, fileName);
    void copying.then((copied) =>
      setMessage(`Picture saved as ${fileName}.${copied ? " The text is copied too, in case the post is empty." : ""}`),
    );
  };

  const external = { target: "_blank", rel: "noopener noreferrer" };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <a
          href={linkedInUrl(text)}
          {...external}
          className={`${SHARE} col-span-3 bg-[#0a66c2] text-white hover:brightness-110`}
          onClick={preparePost}
        >
          <Linkedin aria-hidden className="h-4 w-4" />
          Post on LinkedIn
        </a>
        <a href="https://www.instagram.com/" {...external} className={OTHER} onClick={preparePost}>
          Instagram
        </a>
        <a href={whatsAppUrl(text)} {...external} className={OTHER}>
          WhatsApp
        </a>
        <a href={xUrl(text)} {...external} className={OTHER}>
          X
        </a>
      </div>
      {shareable ? (
        <p className="text-[12.5px] leading-normal text-text-muted">
          Choose LinkedIn in the list that opens, then press Post.
        </p>
      ) : (
        <ol className="list-decimal space-y-1 pl-4 text-[12.5px] leading-normal text-text-muted marker:font-bold marker:text-brand">
          <li>LinkedIn opens with your text, and your picture is saved in Downloads.</li>
          <li>
            Press the picture icon <PictureIcon /> below your text and choose{" "}
            <strong className="whitespace-nowrap text-text">{fileName}</strong>.
          </li>
          <li>Press Next if you see it, then Post.</li>
        </ol>
      )}
      <p className="flex flex-wrap gap-x-4 gap-y-2 text-[12.5px]">
        <a href={picture} download={fileName} className={SMALL}>
          <Download aria-hidden className="h-3.5 w-3.5" />
          Download picture
        </a>
        <button
          type="button"
          className={SMALL}
          onClick={async () => setMessage((await copyText(text)) ? "Text copied." : "Your browser blocked copying.")}
        >
          <Copy aria-hidden className="h-3.5 w-3.5" />
          Copy text
        </button>
        <a href={page} {...external} className={SMALL}>
          <ExternalLink aria-hidden className="h-3.5 w-3.5" />
          See your page
        </a>
      </p>
      <p role="status" className="min-h-[18px] text-[12px] leading-normal text-text-subtle">
        {message ||
          (!online && "Your site is not online yet, so the post has no link to this page. The picture still works.")}
      </p>
    </div>
  );
}
