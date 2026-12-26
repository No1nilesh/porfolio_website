import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { nav, profile, work } from "../../data/content";
import { lockScroll, scrollToId } from "../../lib/scroll";
import { useFocusTrap } from "../../lib/useFocusTrap";
import LiquidGlass from "./LiquidGlass";

type Cmd = { id: string; label: string; hint: string; run: () => void };

/** ⌘K / Ctrl+K palette: jump to sections, open case studies, copy email. */
export default function CommandPalette({ open, setOpen, openCase }: { open: boolean; setOpen: (v: boolean) => void; openCase: (id: string) => void }) {
  const [toast, setToast] = useState<string | null>(null);

  const cmds = useMemo<Cmd[]>(
    () => [
      ...nav.map((n) => ({ id: `go-${n.id}`, label: `Go to ${n.label}`, hint: "Navigate", run: () => scrollToId(n.id) })),
      ...work.map((w) => ({ id: `case-${w.id}`, label: w.title, hint: "Case study", run: () => openCase(w.id) })),
      {
        id: "copy",
        label: "Copy email address",
        hint: "Action",
        run: () => {
          navigator.clipboard?.writeText(profile.email);
          setToast("Email copied");
          setTimeout(() => setToast(null), 1800);
        },
      },
      { id: "gh", label: "Open GitHub", hint: "Link", run: () => window.open(profile.github, "_blank", "noopener") },
      { id: "li", label: "Open LinkedIn", hint: "Link", run: () => window.open(profile.linkedin, "_blank", "noopener") },
      { id: "top", label: "Back to top", hint: "Navigate", run: () => scrollToId("top") },
    ],
    [openCase],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    return () => lockScroll(false);
  }, [open]);

  const exec = (c?: Cmd) => {
    if (!c) return;
    setOpen(false);
    setTimeout(c.run, 120);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-start justify-center bg-ink/70 backdrop-blur-sm px-4 pt-[18vh]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <PaletteBody cmds={cmds} exec={exec} close={() => setOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>
      <Toast msg={toast} />
    </>
  );
}

function PaletteBody({ cmds, exec, close }: { cmds: Cmd[]; exec: (c?: Cmd) => void; close: () => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useFocusTrap(box, true);
  const list = cmds.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));
  return (
            <motion.div
              ref={box}
              role="dialog"
              aria-label="Command menu"
              className="w-full max-w-xl overflow-hidden rounded-2xl border border-line-strong bg-ink-2 shadow-2xl shadow-black/60"
              initial={{ y: 16, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 8, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 border-b border-line px-5">
                <span className="text-ember font-mono text-sm">›</span>
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setSel(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setSel((s) => Math.min(s + 1, list.length - 1));
                    }
                    if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setSel((s) => Math.max(s - 1, 0));
                    }
                    if (e.key === "Enter") exec(list[sel]);
                    if (e.key === "Escape") close();
                  }}
                  placeholder="Type a command or search…"
                  className="h-14 w-full bg-transparent text-paper placeholder:text-faint outline-none focus-visible:outline-none"
                  aria-label="Search commands"
                />
                <kbd className="eyebrow rounded border border-line px-1.5 py-0.5">esc</kbd>
              </div>
              <ul className="max-h-[50vh] overflow-y-auto p-2" data-lenis-prevent>
                {list.map((c, i) => (
                  <li key={c.id}>
                    <button
                      onMouseEnter={() => setSel(i)}
                      onClick={() => exec(c)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                        i === sel ? "bg-ink-3 text-paper" : "text-muted"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className={`size-1.5 rounded-full ${i === sel ? "bg-ember" : "bg-faint"}`} />
                        {c.label}
                      </span>
                      <span className="eyebrow">{c.hint}</span>
                    </button>
                  </li>
                ))}
                {list.length === 0 && <li className="px-3 py-6 text-center text-sm text-faint">Nothing matches “{q}”.</li>}
              </ul>
            </motion.div>
  );
}

export function Toast({ msg }: { msg: string | null }) {
  return (
    <AnimatePresence>
      {msg && (
        <motion.div
          role="status"
          className="fixed bottom-6 left-1/2 z-[95] -translate-x-1/2"
          initial={{ y: 80, scale: 0.8 }}
          animate={{ y: 0, scale: 1 }}
          exit={{ y: 80, scale: 0.8 }}
          transition={{ type: "spring", stiffness: 380, damping: 24 }}
        >
          <LiquidGlass className="flex items-center gap-2.5 px-5 py-3 text-sm font-medium text-paper">
            <span className="size-1.5 rounded-full bg-ember" />
            {msg}
          </LiquidGlass>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
