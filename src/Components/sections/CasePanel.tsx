import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { work } from "../../data/content";
import { lockScroll } from "../../lib/scroll";
import { useFocusTrap } from "../../lib/useFocusTrap";
import PreviewUI from "../ui/Previews";

const ease = [0.16, 1, 0.3, 1] as const;

export default function CasePanel({ id, onClose, onNav }: { id: string | null; onClose: () => void; onNav: (id: string) => void }) {
  const idx = work.findIndex((w) => w.id === id);
  const c = idx >= 0 ? work[idx] : null;
  const next = work[(idx + 1) % work.length];
  const scroller = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  useFocusTrap(panel, !!c);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked: the URL bar still has the link */
    }
  };

  useEffect(() => {
    if (!c) return;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNav(next.id);
      if (e.key === "ArrowLeft") onNav(work[(idx - 1 + work.length) % work.length].id);
    };
    window.addEventListener("keydown", onKey);
    closeBtn.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [c, idx, next, onClose, onNav]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [id]);

  return (
    <AnimatePresence>
      {c && (
        <motion.div className="fixed inset-0 z-[75]" initial="closed" animate="open" exit="closed">
          <motion.div
            className="absolute inset-0 bg-ink/70 backdrop-blur-sm"
            variants={{ open: { opacity: 1 }, closed: { opacity: 0 } }}
            transition={{ duration: 0.5 }}
            onClick={onClose}
          />
          <motion.aside
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-title"
            className="absolute inset-y-0 right-0 flex w-full flex-col border-l border-line bg-ink lg:w-[78vw] xl:w-[70vw]"
            variants={{ open: { x: "0%" }, closed: { x: "100%" } }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-5 sm:px-12">
              <span className="eyebrow">
                Case {c.index} / {String(work.length).padStart(2, "0")}
              </span>
              <div className="flex items-center gap-2">
                <span className="hidden eyebrow text-faint lg:inline">← → to browse</span>
                <button
                  onClick={copyLink}
                  className="rounded-full border border-line px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] text-muted transition-colors hover:border-paper hover:text-paper"
                  aria-live="polite"
                >
                  {copied ? "Link copied" : "Copy link"}
                </button>
                <button
                  ref={closeBtn}
                  onClick={onClose}
                  className="group flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] transition-colors hover:border-ember hover:text-ember"
                  data-cursor="Close"
                >
                  Close <span className="transition-transform duration-300 group-hover:rotate-90">✕</span>
                </button>
              </div>
            </div>

            <div ref={scroller} className="flex-1 overflow-y-auto" data-lenis-prevent>
              <AnimatePresence mode="wait">
                <motion.article key={c.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.6, ease, delay: 0.15 }} className="px-6 py-12 sm:px-12 sm:py-16">
                  <div className="eyebrow mb-6 text-ember">{c.kicker}</div>
                  <h2 id="case-title" className="display max-w-[14ch] text-[clamp(2.75rem,7vw,7rem)]">
                    {c.title}
                  </h2>
                  <p className="mt-8 max-w-2xl text-xl leading-snug text-paper/90 sm:text-2xl">{c.summary}</p>

                  <dl className="mt-12 grid grid-cols-2 border-y border-line sm:grid-cols-4">
                    {[
                      ["Role", "Frontend engineer"],
                      ["Year", c.year],
                      ["Area", c.kicker],
                      ["Platform", "Spintly web portal"],
                    ].map(([k, v], i) => (
                      <div key={k} className={`py-5 ${i ? "sm:border-l sm:pl-6" : ""} border-line`}>
                        <dt className="eyebrow mb-2">{k}</dt>
                        <dd className="text-lg tabular-nums">{v}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-12 w-full rounded-2xl border border-line bg-ink-2 p-4 sm:aspect-[16/9] sm:p-12">
                    <div className="mx-auto h-[250px] max-w-xl sm:h-full">
                      <PreviewUI kind={c.preview} />
                    </div>
                  </div>
                  <p className="mt-3 eyebrow text-faint">Interactive sketch of the idea. Not a product screenshot.</p>

                  <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-12">
                    <div className="lg:col-span-4">
                      <h3 className="eyebrow mb-4">The problem</h3>
                      <p className="text-[15px] leading-relaxed text-muted">{c.problem}</p>
                    </div>
                    <div className="lg:col-span-8">
                      <h3 className="eyebrow mb-4">What I shipped</h3>
                      <ol className="divide-y divide-line border-y border-line">
                        {c.built.map((b, i) => (
                          <li key={b} className="flex gap-6 py-4 text-[15px] leading-relaxed">
                            <span className="font-mono text-xs text-ember pt-1">{String(i + 1).padStart(2, "0")}</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ol>
                      <h3 className="eyebrow mb-4 mt-10">Details that mattered</h3>
                      <ul className="space-y-2">
                        {c.craft.map((b) => (
                          <li key={b} className="flex gap-3 text-[15px] text-muted">
                            <span className="serif-i text-ember">—</span>
                            {b}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-10 flex flex-wrap gap-2">
                        {c.stack.map((s) => (
                          <span key={s} className="rounded-full border border-line-strong px-3 py-1 font-mono text-[11px] text-muted">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button onClick={() => onNav(next.id)} className="group mt-24 block w-full border-t border-line pt-10 text-left" data-cursor="Next">
                    <span className="eyebrow">Next case</span>
                    <span className="mt-4 flex items-end justify-between gap-6">
                      <span className="display text-[clamp(2.25rem,5vw,5rem)] transition-colors group-hover:text-ember">{next.title}</span>
                      <span className="text-4xl transition-transform duration-500 group-hover:translate-x-2">→</span>
                    </span>
                  </button>
                </motion.article>
              </AnimatePresence>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
