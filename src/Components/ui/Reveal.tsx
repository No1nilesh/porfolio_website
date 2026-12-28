import { motion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Masked line reveal: text slides up from behind a clip as it enters view.
 * The wrapper watches the viewport, not the text: while hidden, the text is fully
 * clipped, so an observer on it would never fire. The clip box is padded past the
 * line box (and pulled back by margins) so descenders and italics are not cut off.
 */
export function LineReveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.span
      className={`-mx-[0.1em] -mb-[0.2em] block overflow-hidden px-[0.1em] pb-[0.28em] ${className ?? ""}`}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "-10% 0px" }}
    >
      <motion.span
        className="block"
        variants={{ hidden: { y: "140%" }, shown: { y: "0%" } }}
        transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}

export function FadeUp({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionLabel({ index, children }: { index: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-4 eyebrow">
      <span className="text-ember">{index}</span>
      <span className="h-px w-10 bg-line-strong" />
      <span>{children}</span>
    </div>
  );
}
