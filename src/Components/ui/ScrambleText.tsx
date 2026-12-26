import { useRef, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_";

/** Decodes its text through random glyphs on hover — a terminal-style accent for nav labels. */
export default function ScrambleText({ text, className }: { text: string; className?: string }) {
  const [out, setOut] = useState(text);
  const frame = useRef(0);

  const run = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(frame.current);
    let tick = 0;
    const step = () => {
      tick++;
      const revealed = Math.floor(tick / 2);
      setOut(
        text
          .split("")
          .map((c, i) => (i < revealed || c === " " ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(""),
      );
      if (revealed < text.length) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  return (
    <span className={className} onPointerEnter={run} onFocus={run} aria-label={text}>
      <span aria-hidden>{out}</span>
    </span>
  );
}
