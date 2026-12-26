import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { Preview } from "../../data/content";

/**
 * Abstract, live mini-interfaces for each case study. These are not screenshots:
 * they are small re-creations of the interaction idea, so no client data is shown.
 */

function useTick(ms = 1000) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((x) => x + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
  return t;
}

const Frame = ({ children, title }: { children: React.ReactNode; title: string }) => (
  <div className="flex size-full flex-col overflow-hidden rounded-xl border border-line-strong bg-ink-2 text-[11px] text-paper shadow-2xl shadow-black/50">
    <div className="flex items-center justify-between border-b border-line px-3 py-2">
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-1.5 rounded-full bg-line-strong" />
        ))}
      </div>
      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">{title}</span>
      <span className="w-6" />
    </div>
    <div className="relative flex-1 p-3">{children}</div>
  </div>
);

function Licenses() {
  const t = useTick(1400);
  const rows = [
    { k: "Mobile", used: 46 + (t % 4), cap: 50 },
    { k: "QR dynamic", used: 31, cap: 50 },
    { k: "Face", used: 50, cap: 50 },
    { k: "Attendance", used: 18, cap: 25 },
  ];
  return (
    <Frame title="Plans & licences">
      <div className="space-y-2.5">
        {rows.map((r) => {
          const p = r.used / r.cap;
          const c = p >= 1 ? "bg-[#f87171]" : p > 0.9 ? "bg-ember" : "bg-paper/70";
          return (
            <div key={r.k}>
              <div className="mb-1 flex justify-between text-muted">
                <span>{r.k}</span>
                <span className="tabular-nums text-paper">
                  {Math.min(r.used, r.cap)}/{r.cap}
                </span>
              </div>
              <div className="h-1 overflow-hidden rounded-full bg-ink-3">
                <motion.div className={`h-full ${c}`} animate={{ width: `${Math.min(p, 1) * 100}%` }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between rounded-md border border-ember/30 bg-ember-soft px-2 py-1.5">
        <span className="text-ember">Face licences exhausted</span>
        <span className="rounded bg-ember px-1.5 py-0.5 text-[9px] font-medium text-ink">Request</span>
      </div>
    </Frame>
  );
}

function Apb() {
  const t = useTick(1000);
  const fmt = (s: number) => `00:${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const rows = [
    { door: "Lobby — Turnstile 2", left: Math.max(0, 118 - t), state: "Violation" },
    { door: "Server room", left: Math.max(0, 41 - t), state: "Violation" },
    { door: "Parking B1", left: 0, state: "Reset" },
  ];
  return (
    <Frame title="Reset events · live">
      <div className="mb-2 flex items-center gap-1.5 text-muted">
        <span className="relative flex size-1.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-ember opacity-70" />
          <span className="relative size-1.5 rounded-full bg-ember" />
        </span>
        Streaming device events
      </div>
      <div className="divide-y divide-line">
        {rows.map((r) => {
          const expired = r.state === "Violation" && r.left === 0;
          return (
            <div key={r.door} className="flex items-center justify-between py-1.5">
              <span>{r.door}</span>
              <span className="flex items-center gap-2">
                <span className="font-mono tabular-nums text-muted">{r.state === "Reset" ? "—" : expired ? "Expired" : fmt(r.left)}</span>
                <span className={`rounded px-1.5 py-0.5 text-[9px] ${r.state === "Reset" ? "bg-dusk/20 text-dusk" : "bg-ember-soft text-ember"}`}>{r.state}</span>
              </span>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-end">
        <span className="rounded border border-line-strong px-2 py-0.5">Reset all</span>
      </div>
    </Frame>
  );
}

function Floors() {
  const t = useTick(900);
  const floors = ["L6", "L5", "L4", "L3", "L2", "L1"];
  const active = t % floors.length;
  return (
    <Frame title="Add / edit floors">
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1">
        {floors.map((f, i) => (
          <div key={f} className="contents">
            <span className={`font-mono ${i === active ? "text-ember" : "text-muted"}`}>{f}</span>
            <motion.div className="h-4 rounded-sm border" animate={{ borderColor: i === active ? "rgba(255,106,61,.6)" : "rgba(237,234,227,.1)", backgroundColor: i === active ? "rgba(255,106,61,.1)" : "rgba(0,0,0,0)" }}>
              <div className="flex h-full items-center gap-1 px-1.5">
                <span className="rounded-sm bg-ink-3 px-1 text-[8px] text-muted">Bank {i < 3 ? "A" : "B"}</span>
              </div>
            </motion.div>
            <span className="text-[#4ade80]">✓</span>
          </div>
        ))}
      </div>
      <div className="mt-2 text-muted">Set barriers & readers →</div>
    </Frame>
  );
}

function E2E() {
  const t = useTick(450);
  const lines = [
    "phase 0 · setup",
    "plans & licences",
    "add single user",
    "bulk add via excel",
    "banners & details",
    "bulk edit",
    "licence request roles",
    "vms visitor licences",
    "attendance licences",
  ];
  const n = t % (lines.length + 4);
  return (
    <Frame title="npx playwright test">
      <div className="space-y-0.5 font-mono text-[10px]">
        {lines.slice(0, Math.min(n, lines.length)).map((l) => (
          <div key={l} className="flex gap-2">
            <span className="text-[#4ade80]">✓</span>
            <span className="text-muted">user-limits ›</span>
            <span>{l}</span>
          </div>
        ))}
        {n >= lines.length && <div className="pt-1 text-[#4ade80]">{lines.length} phases passed</div>}
        {n < lines.length && <span className="inline-block h-3 w-1.5 animate-pulse bg-paper/70" />}
      </div>
    </Frame>
  );
}

function Theme() {
  const t = useTick(1800);
  const dark = t % 2 === 0;
  return (
    <Frame title="Theme tokens">
      <motion.div
        className="flex h-full flex-col gap-2 rounded-lg p-2.5"
        animate={{ backgroundColor: dark ? "#16161a" : "#f3f1ec", color: dark ? "#edeae3" : "#16161a" }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center justify-between">
          <span className="font-medium">Dashboard</span>
          <motion.span className="flex h-3.5 w-7 items-center rounded-full p-0.5" animate={{ backgroundColor: dark ? "#ff6a3d" : "#c9c5bc" }}>
            <motion.span className="size-2.5 rounded-full bg-white" animate={{ x: dark ? 13 : 0 }} />
          </motion.span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="h-8 rounded-md"
              animate={{ backgroundColor: dark ? "#1f1f25" : "#ffffff", boxShadow: dark ? "0 0 0 1px rgba(255,255,255,.06)" : "0 4px 10px rgba(0,0,0,.08)" }}
            />
          ))}
        </div>
        <div className="font-mono text-[9px] opacity-60">--shadow-card: {dark ? "0 0 0 1px …" : "0 4px 10px …"}</div>
      </motion.div>
    </Frame>
  );
}

function History() {
  const t = useTick(1500);
  const all = [
    { k: "ANPR", v: "Vehicle entry · Gate 1" },
    { k: "Geo", v: "Mobile · inside fence" },
    { k: "Selfie", v: "Photo verified" },
    { k: "Keypad", v: "Unrecognised code" },
    { k: "Card", v: "Badge · Lobby" },
  ];
  const rows = Array.from({ length: 4 }, (_, i) => all[(t + i) % all.length]);
  return (
    <Frame title="Access history">
      <div className="space-y-1.5">
        {rows.map((r, i) => (
          <motion.div key={`${t}-${i}`} initial={i === 0 ? { opacity: 0, y: -6 } : false} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2">
            <span className="w-12 rounded bg-ink-3 px-1 py-0.5 text-center font-mono text-[9px] text-ember">{r.k}</span>
            <span className="flex-1 truncate">{r.v}</span>
            <span className="font-mono text-[9px] text-muted">{String(9 + i).padStart(2, "0")}:4{i}</span>
          </motion.div>
        ))}
      </div>
    </Frame>
  );
}

export default function PreviewUI({ kind }: { kind: Preview }) {
  switch (kind) {
    case "licenses": return <Licenses />;
    case "apb": return <Apb />;
    case "floors": return <Floors />;
    case "e2e": return <E2E />;
    case "theme": return <Theme />;
    case "history": return <History />;
  }
}
