"use client";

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
    <div>
      <div className="flex flex-wrap gap-2">
        <a href={linkedInUrl(text)} {...external} className="btn btn-accent" onClick={preparePost}>
          Post on LinkedIn
        </a>
        <a href="https://www.instagram.com/" {...external} className="btn btn-plain" onClick={preparePost}>
          Instagram
        </a>
        <a href={whatsAppUrl(text)} {...external} className="btn btn-plain">
          WhatsApp
        </a>
        <a href={xUrl(text)} {...external} className="btn btn-plain">
          X
        </a>
      </div>
      {shareable ? (
        <p className="mt-4 text-sm">Choose LinkedIn in the list that opens, then press Post.</p>
      ) : (
        <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm marker:font-semibold marker:text-accent-deep">
          <li>LinkedIn opens with your text, and your picture is saved in Downloads.</li>
          <li>
            Press the picture icon <PictureIcon /> below your text and choose{" "}
            <strong className="whitespace-nowrap">{fileName}</strong>.
          </li>
          <li>Press Next if you see it, then Post.</li>
        </ol>
      )}
      <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <a href={picture} download={fileName} className="link">
          Download picture
        </a>
        <button
          type="button"
          className="link"
          onClick={async () => setMessage((await copyText(text)) ? "Text copied." : "Your browser blocked copying.")}
        >
          Copy text
        </button>
        <a href={page} {...external} className="link">
          See your page
        </a>
      </p>
      <p role="status" className="mt-3 min-h-5 text-sm text-body">
        {message ||
          (!online && "Your site is not online yet, so the post has no link to this page. The picture still works.")}
      </p>
    </div>
  );
}
