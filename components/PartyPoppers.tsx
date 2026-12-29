"use client";

import type { Options, Shape } from "canvas-confetti";
import { useEffect, useRef, useState } from "react";

const COLORS = ["#e6161f", "#b81118", "#ff6b6f", "#ffb59a", "#c9d3ea", "#9aa4b8", "#dcb35c"];
const STREAMER = "M0 5C4-2 8-2 12 5s8 7 12 0v4c-4 7-8 7-12 0s-8-7-12 0z";
const WAVE_MS = 650;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Two party poppers that burst from the bottom corners, then disappear.
 * Must be inside the open dialog, because nothing outside it can be drawn above it.
 * Never shown to people who ask their device for less motion.
 */
export function PartyPoppers({ waves }: { waves: number }) {
  const [finished, setFinished] = useState(prefersStill);
  const canvas = useRef<HTMLCanvasElement>(null);
  const left = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (finished) return;
    let stopped = false;
    let clear = () => {};

    const celebrate = async () => {
      const { default: confetti } = await import("canvas-confetti");
      if (stopped || !canvas.current || !left.current || !right.current) return;
      const shoot = confetti.create(canvas.current, { resize: true });
      clear = () => shoot.reset();
      // The numbers centre the drawing. The library reads a plain list here, not a DOMMatrix.
      const matrix = [0.8, 0, 0, 0.8, -10, -5.5] as unknown as DOMMatrix;
      const streamer: Shape = confetti.shapeFromPath({ path: STREAMER, matrix });
      const poppers = [left.current, right.current];
      const hidden = { opacity: 0, translate: "0 60%" };

      await Promise.all(
        poppers.map((popper) => {
          const options = { duration: 380, easing: "cubic-bezier(0.2, 1.4, 0.4, 1)", fill: "both" } as const;
          return popper.animate([hidden, { opacity: 1, translate: "0 0" }], options).finished;
        }),
      );

      const falling: (Promise<unknown> | null)[] = [];
      for (let wave = 0; wave < waves && !stopped; wave++) {
        for (const popper of poppers) {
          popper.animate([{ scale: "1.12 0.86" }, { scale: "1" }], { duration: 320, easing: "ease-out" });
          const box = popper.getBoundingClientRect();
          const isLeft = popper === left.current;
          const mouth = { x: box.left + box.width * (isLeft ? 0.64 : 0.36), y: box.top + box.height * 0.29 };
          const burst: Options = {
            origin: { x: mouth.x / window.innerWidth, y: mouth.y / window.innerHeight },
            angle: isLeft ? 57 : 123,
            startVelocity: Math.min(78, Math.max(38, window.innerWidth / 20)),
            colors: COLORS,
            ticks: 220,
          };
          falling.push(shoot({ ...burst, particleCount: 80, spread: 62, scalar: 1.1 }));
          falling.push(shoot({ ...burst, particleCount: 14, spread: 46, scalar: 1.8, shapes: [streamer] }));
        }
        await pause(WAVE_MS);
      }
      if (stopped) return;
      poppers.forEach((popper) => popper.animate([{}, hidden], { duration: 450, easing: "ease-in", fill: "forwards" }));
      await Promise.all(falling);
      if (!stopped) setFinished(true);
    };

    // A decoration must never get in the way of the result.
    celebrate().catch(() => setFinished(true));
    return () => {
      stopped = true;
      clear();
    };
  }, [finished, waves]);

  if (finished) return null;
  return (
    <div aria-hidden data-testid="party-poppers" className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      <div ref={left} className="absolute bottom-3 left-3 origin-bottom-left opacity-0 sm:bottom-6 sm:left-6">
        <Popper />
      </div>
      <div ref={right} className="absolute right-3 bottom-3 origin-bottom-right opacity-0 sm:right-6 sm:bottom-6">
        <Popper mirrored />
      </div>
      <canvas ref={canvas} className="absolute inset-0 size-full" />
    </div>
  );
}

function Popper({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <svg viewBox="0 0 130 130" className={`size-24 sm:size-32 ${mirrored ? "-scale-x-100" : ""}`}>
      <defs>
        <linearGradient id="popper-red" x1="0" x2="1">
          <stop offset="0" stopColor="#ff5a5f" />
          <stop offset=".45" stopColor="#e6161f" />
          <stop offset="1" stopColor="#8d0c12" />
        </linearGradient>
        <clipPath id="popper-cone">
          <path d="M25 32 60 120q5 9 10 0L105 32z" />
        </clipPath>
      </defs>
      <g transform="rotate(34 65 65)">
        <path d="M25 32 60 120q5 9 10 0L105 32z" fill="url(#popper-red)" />
        <g clipPath="url(#popper-cone)" fill="#ffffff">
          <path d="M10 62 120 34v17L10 79zM10 96 120 68v15L10 111z" />
          <path d="M65 20h50v110H65z" fill="#000" opacity=".16" />
        </g>
        <ellipse cx="65" cy="32" rx="40" ry="12" fill="#2f0406" stroke="#ffffff" strokeWidth="4" />
      </g>
    </svg>
  );
}
