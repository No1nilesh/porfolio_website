import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import type { Preview } from "../../data/content";
import { cn } from "../../lib/utils";

/**
 * Live interface studies for each case. They are re-creations of the interaction
 * idea with made-up data, not screenshots.
 *
 * Everything is sized in em and the root font size follows the container width (with
 * a floor for phones), so one layout stays sharp from a card to the full case study.
 */

const OK = "#8fd3a7";
const ease = [0.16, 1, 0.3, 1] as const;

function useTick(ms: number, on: boolean) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setT((x) => x + 1), ms);
    return () => clearInterval(id);
  }, [ms, on]);
  return t;
}

function Screen({ path, aside, children }: { path: [string, string]; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="@container size-full">
      <div className="flex size-full flex-col overflow-hidden rounded-[0.9em] bg-[#141417] text-[max(calc(100cqw/54),9px)] leading-[1.35] text-paper shadow-[inset_0_0_0_1px_rgb(255_255_255/0.09),inset_0_1px_0_rgb(255_255_255/0.14)]">
        <div className="flex h-[3.6em] shrink-0 items-center justify-between border-b border-line px-[1.6em]">
          <span className="flex items-center gap-[0.6em] text-muted">
            {path[0]} <span className="text-faint">/</span> <span className="text-paper">{path[1]}</span>
          </span>
          {aside}
        </div>
        <div className="relative min-h-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

const Label = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cn("font-mono text-[0.72em] uppercase tracking-[0.12em] text-muted", className)}>{children}</span>
);

function Licenses({ on }: { on: boolean }) {
  const t = useTick(1500, on);
  const rows = [
    { k: "Mobile", used: 46 + (t % 4), cap: 50 },
    { k: "Dynamic QR", used: 31, cap: 50 },
    { k: "Face", used: 50, cap: 50 },
    { k: "Attendance", used: 18, cap: 25 },
  ];
  return (
    <Screen path={["Organisation", "Licences"]} aside={<Label>All sites</Label>}>
      <div className="flex h-full flex-col justify-between p-[1.6em]">
        <div className="flex items-center justify-between rounded-[0.6em] bg-ember/10 py-[0.8em] pl-[1.2em] pr-[0.8em] shadow-[inset_0_0_0_1px_rgb(255_106_61/0.28)]">
          <span>
            Face licences are used up. <span className="text-muted">Three people in this import were not added.</span>
          </span>
          <span className="rounded-[0.4em] bg-ember px-[1em] py-[0.45em] font-medium text-ink">Request more</span>
        </div>
        {rows.map((r) => {
          const full = r.used >= r.cap;
          const low = r.used / r.cap > 0.9;
          return (
            <div key={r.k} className="grid grid-cols-[8em_1fr_6.5em] items-center gap-[1.6em]">
              <span className="text-[1.15em]">{r.k}</span>
              {/* one tick per licence, normalised to fifty */}
              <span className="flex h-[2em] items-stretch gap-[0.28em]">
                {Array.from({ length: 50 }, (_, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-[1px] transition-colors duration-700"
                    style={{ backgroundColor: i < (r.used / r.cap) * 50 ? (low ? "var(--color-ember)" : "rgb(237 234 227 / 0.72)") : "rgb(237 234 227 / 0.1)" }}
                  />
                ))}
              </span>
              <span className="text-right text-[1.15em] tabular-nums">
                {r.used}
                <span className="text-muted"> / {r.cap}</span>
                <Label className={cn("mt-[0.2em] block", low && "text-ember")}>{full ? "Used up" : low ? "Low" : "Healthy"}</Label>
              </span>
            </div>
          );
        })}
      </div>
    </Screen>
  );
}

function Apb({ on }: { on: boolean }) {
  const t = useTick(1000, on);
  const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const rows = [
    { who: "Badge 0412", door: "Lobby, turnstile 2", total: 180, from: 118 },
    { who: "Badge 0077", door: "Server room", total: 120, from: 64 },
    { who: "Badge 1290", door: "Parking B1", total: 300, from: 251 },
    { who: "Badge 0531", door: "Lab, east door", total: 60, from: 22 },
    { who: "Badge 0846", door: "Lobby, turnstile 1", total: 180, from: 0 },
  ];
  return (
    <Screen
      path={["Dashboard", "Anti-passback"]}
      aside={
        <span className="flex items-center gap-[0.8em]">
          <span className="text-muted">Strict mode</span>
          <span className="flex h-[1.3em] w-[2.3em] items-center justify-end rounded-full bg-ember p-[0.16em]">
            <span className="size-[1em] rounded-full bg-ink" />
          </span>
        </span>
      }
    >
      <div className="grid h-full grid-rows-[2.8em_repeat(5,1fr)]">
        <div className="grid grid-cols-[1.1fr_1.5fr_7em_6.5em] items-center gap-[1.2em] border-b border-line px-[1.6em]">
          <Label>Who</Label>
          <Label>Where</Label>
          <Label className="text-right">Resets in</Label>
          <span />
        </div>
        {rows.map((r) => {
          const left = Math.max(0, r.from - t);
          return (
            <div key={r.who} className="relative grid grid-cols-[1.1fr_1.5fr_7em_6.5em] items-center gap-[1.2em] border-b border-line px-[1.6em] last:border-0">
              {/* the row itself drains as the device timer runs down */}
              <span
                className="absolute inset-y-0 left-0 origin-left bg-linear-to-r from-ember/[0.03] to-ember/[0.13] shadow-[inset_-1px_0_0_rgb(255_106_61/0.7)] transition-[width] duration-1000 ease-linear"
                style={{ width: `${(left / r.total) * 100}%`, opacity: left ? 1 : 0 }}
              />
              <span className="relative text-[1.15em]">{r.who}</span>
              <span className="relative text-muted">{r.door}</span>
              <span className={`relative text-right font-mono text-[1.25em] tabular-nums ${left ? "text-paper" : "text-muted"}`}>{left ? mmss(left) : "Cleared"}</span>
              <span className={`relative justify-self-end rounded-[0.4em] px-[1em] py-[0.4em] ${left ? "shadow-[inset_0_0_0_1px_rgb(237_234_227/0.22)]" : "text-faint"}`}>Reset</span>
            </div>
          );
        })}
      </div>
    </Screen>
  );
}

function Floors({ on }: { on: boolean }) {
  const t = useTick(2200, on);
  const floors = ["L6", "L5", "L4", "L3", "L2", "L1", "G"];
  // each car follows its own route; index 0 is the top floor
  const routes = [
    [6, 2, 2, 4, 6, 0],
    [3, 3, 6, 1, 1, 5],
    [0, 5, 5, 6, 2, 4],
    [6, 6, 3, 3, 0, 6],
  ];
  const stops = routes.map((r) => r[t % r.length]);
  const active = stops[0];
  return (
    <Screen path={["Buildings", "Floors and lift banks"]} aside={<Label>Step 2 of 4</Label>}>
      <div className="grid h-full grid-cols-1 @md:grid-cols-[1fr_17em]">
        <div className="relative grid grid-rows-7 px-[1.6em] py-[0.8em]">
          {floors.map((f, i) => (
            <div key={f} className="flex items-center gap-[1.4em] border-b border-line last:border-0">
              <span className={`w-[2.2em] font-mono transition-colors duration-500 ${i === active ? "text-ember" : "text-muted"}`}>{f}</span>
              <span className={`h-px flex-1 transition-colors duration-500 ${i === active ? "bg-ember/50" : "bg-transparent"}`} />
            </div>
          ))}
          {/* two banks of two shafts */}
          <div className="absolute inset-y-[0.8em] left-[7em] right-[2.4em] flex justify-between">
            {[0, 1].map((bank) => (
              <div key={bank} className="flex gap-[1em]">
                {[0, 1].map((n) => {
                  const car = bank * 2 + n;
                  return (
                    <div key={n} className="relative w-[4em] border-x border-line-strong bg-ink/50">
                      <motion.div
                        className="absolute inset-x-[0.35em] flex h-[14.285%] items-center justify-center py-[0.35em]"
                        initial={false}
                        animate={{ top: `${stops[car] * 14.285}%` }}
                        transition={{ duration: 1.7, ease: [0.65, 0, 0.35, 1] }}
                      >
                        <span className={`flex size-full items-center justify-center rounded-[0.25em] ${car === 0 ? "bg-ember text-ink" : "bg-paper/85 text-ink"}`}>
                          <span className="h-full w-px bg-ink/40" />
                        </span>
                      </motion.div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="hidden flex-col justify-between border-l border-line p-[1.6em] @md:flex">
          <div>
            <Label>Selected</Label>
            <div className="mt-[0.3em] text-[2.1em] font-medium leading-none tracking-tight">Level {floors[active].replace("L", "")}</div>
          </div>
          {[
            ["Bank", "A"],
            ["Barriers", "2"],
            ["Readers", "4"],
            ["Default users", "Everyone"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between border-t border-line pt-[0.7em]">
              <span className="text-muted">{k}</span>
              <span>{v}</span>
            </div>
          ))}
          <span className="rounded-[0.4em] bg-paper py-[0.6em] text-center font-medium text-ink">Set barriers and readers</span>
        </div>
      </div>
    </Screen>
  );
}

const PHASES = ["Setup", "Plans", "Single add", "Bulk import", "Banners", "Bulk edit", "Roles", "User details", "Visitors", "Attendance"];
// how many checks each row shows; purely illustrative
const CHECKS = [8, 14, 18, 22, 12, 16, 10, 15, 20, 13];

function E2E({ on }: { on: boolean }) {
  const t = useTick(650, on);
  const step = t % (PHASES.length + 5);
  return (
    <Screen
      path={["user-limits", "playwright test"]}
      aside={
        <span className="font-mono text-[0.9em]" style={{ color: step >= PHASES.length ? OK : "var(--color-muted)" }}>
          {step >= PHASES.length ? "All phases passed" : "Running"}
        </span>
      }
    >
      <div className="grid h-full grid-rows-10 px-[1.6em] py-[0.6em]">
        {PHASES.map((p, r) => {
          const done = r < step;
          const live = r === step;
          return (
            <div key={p} className="grid grid-cols-[2em_9em_1fr_4em] items-center gap-[1em]">
              <span className="font-mono text-[0.85em] text-faint">{String(r).padStart(2, "0")}</span>
              <span className={`transition-colors duration-300 ${done || live ? "text-paper" : "text-faint"}`}>{p}</span>
              <span className="flex gap-[0.35em] overflow-hidden">
                {Array.from({ length: CHECKS[r] }, (_, i) => (
                  <span
                    key={i}
                    className="size-[1.05em] shrink-0 rounded-[0.2em] transition-colors duration-200"
                    style={{ transitionDelay: `${i * 22}ms`, backgroundColor: done ? OK : live ? "rgb(237 234 227 / 0.4)" : "rgb(237 234 227 / 0.08)" }}
                  />
                ))}
              </span>
              <span className="text-right font-mono text-[0.85em]" style={{ color: done ? OK : "var(--color-faint)" }}>
                {done ? "passed" : live ? "…" : ""}
              </span>
            </div>
          );
        })}
      </div>
    </Screen>
  );
}

function Dashboard({ dark }: { dark: boolean }) {
  const c = dark
    ? { bg: "#141417", card: "#1c1c21", line: "rgb(255 255 255 / 0.08)", fg: "#edeae3", mute: "#8d8a83", shadow: "inset 0 0 0 1px rgb(255 255 255 / 0.07)" }
    : { bg: "#f1efe9", card: "#ffffff", line: "rgb(0 0 0 / 0.08)", fg: "#17171a", mute: "#77736b", shadow: "0 0.5em 1.4em -0.6em rgb(0 0 0 / 0.25)" };
  const bars = [38, 52, 45, 70, 62, 88, 74, 58, 80, 66, 92, 71];
  return (
    <div className="absolute inset-0 grid grid-cols-3 grid-rows-[auto_1fr] gap-[1.1em] p-[1.6em]" style={{ backgroundColor: c.bg, color: c.fg }}>
      {[
        ["Doors online", "128"],
        ["Entries today", "3,204"],
        ["Occupancy", "64%"],
      ].map(([k, v]) => (
        <div key={k} className="rounded-[0.7em] p-[1.2em]" style={{ backgroundColor: c.card, boxShadow: c.shadow }}>
          <div style={{ color: c.mute }}>{k}</div>
          <div className="mt-[0.15em] text-[2.1em] font-medium leading-tight tracking-tight tabular-nums">{v}</div>
        </div>
      ))}
      <div className="col-span-3 flex min-h-0 flex-col rounded-[0.7em] p-[1.2em]" style={{ backgroundColor: c.card, boxShadow: c.shadow }}>
        <div className="flex justify-between" style={{ color: c.mute }}>
          <span>Entries by hour</span>
          <span className="font-mono text-[0.85em]">--shadow-card</span>
        </div>
        <div className="mt-[1em] flex min-h-0 flex-1 items-end gap-[0.9em] border-b" style={{ borderColor: c.line }}>
          {bars.map((b, i) => (
            <span key={i} className="flex-1 rounded-t-[0.3em]" style={{ height: `${b}%`, backgroundColor: i === 10 ? "var(--color-ember)" : dark ? "rgb(237 234 227 / 0.3)" : "rgb(23 23 26 / 0.22)" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** One dashboard, two themes: a seam travels across and swaps the tokens behind it. */
function Theme({ on }: { on: boolean }) {
  const t = useTick(3200, on);
  const seam = [62, 24, 78, 40][t % 4];
  return (
    <Screen path={["OptiSpaces", "Overview"]} aside={<Label>Theme tokens</Label>}>
      <Dashboard dark />
      <motion.div className="absolute inset-0" initial={false} animate={{ clipPath: `inset(0 0 0 ${seam}%)` }} transition={{ duration: 2.4, ease: [0.65, 0, 0.35, 1] }}>
        <Dashboard dark={false} />
      </motion.div>
      <motion.span className="absolute inset-y-0 w-[2px] -translate-x-px bg-ember" initial={false} animate={{ left: `${seam}%` }} transition={{ duration: 2.4, ease: [0.65, 0, 0.35, 1] }} />
    </Screen>
  );
}

const EVENTS = [
  { type: "ANPR", what: "Vehicle recognised", where: "Gate 1", ok: true },
  { type: "Geo-fence", what: "Phone inside the fence", where: "Main entrance", ok: true },
  { type: "Selfie", what: "Photo matched", where: "Site office", ok: true },
  { type: "Keypad", what: "Unrecognised code", where: "Store room", ok: false },
  { type: "Face", what: "Face matched", where: "Lobby", ok: true },
  { type: "QR", what: "Visitor pass scanned", where: "Reception", ok: true },
  { type: "Card", what: "Badge accepted", where: "Lab, east door", ok: true },
];

function History({ on }: { on: boolean }) {
  const t = useTick(2000, on);
  const n = EVENTS.length;
  // newest first; the key follows the event so rows slide down instead of re-rendering
  const rows = Array.from({ length: 7 }, (_, i) => ({ ...EVENTS[(((t - i) % n) + n) % n], id: t - i }));
  const clock = (id: number) => `09:${String(41 + Math.floor((id * 7) / 60)).padStart(2, "0")}:${String((((id * 7) % 60) + 60) % 60).padStart(2, "0")}`;
  return (
    <Screen
      path={["Reports", "Access history"]}
      aside={
        <span className="flex items-center gap-[0.6em]">
          <span className="rounded-[0.4em] px-[0.9em] py-[0.35em] text-muted shadow-[inset_0_0_0_1px_rgb(237_234_227/0.18)]">.txt</span>
          <span className="rounded-[0.4em] bg-paper px-[0.9em] py-[0.35em] font-medium text-ink">Export</span>
        </span>
      }
    >
      <div className="grid h-full grid-rows-7">
        {rows.map((r, i) => (
          <motion.div
            key={r.id}
            layout="position"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 - i * 0.07 }}
            // the newcomer waits until the older rows have moved down
            transition={{ duration: 0.8, ease, opacity: { duration: 0.5, delay: 0.3 } }}
            className="grid grid-cols-[6em_7em_1.4fr_1fr_1em] items-center gap-[1em] border-b border-line px-[1.6em] last:border-0"
          >
            <span className="font-mono text-[0.9em] tabular-nums text-muted">{clock(r.id + 20)}</span>
            <span className="justify-self-start rounded-[0.35em] px-[0.7em] py-[0.2em] font-mono text-[0.85em] shadow-[inset_0_0_0_1px_rgb(237_234_227/0.16)]">{r.type}</span>
            <span className={`truncate text-[1.1em] ${r.ok ? "" : "text-ember"}`}>{r.what}</span>
            <span className="truncate text-muted">{r.where}</span>
            <span className="size-[0.55em] rounded-full" style={{ backgroundColor: r.ok ? OK : "var(--color-ember)" }} />
          </motion.div>
        ))}
      </div>
    </Screen>
  );
}

const VIEWS = { licenses: Licenses, apb: Apb, floors: Floors, e2e: E2E, theme: Theme, history: History };

export default function PreviewUI({ kind }: { kind: Preview }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref);
  const calm = useReducedMotion();
  const View = VIEWS[kind];
  // Nothing ticks while the preview is off screen or the visitor asked for less motion
  return (
    <div ref={ref} className="size-full" aria-hidden>
      <View on={seen && !calm} />
    </div>
  );
}
