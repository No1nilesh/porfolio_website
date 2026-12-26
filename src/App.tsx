import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig } from "motion/react";
import { initSmoothScroll } from "./lib/scroll";
import Cursor from "./Components/ui/Cursor";
import Preloader from "./Components/ui/Preloader";
import CommandPalette from "./Components/ui/CommandPalette";
import Nav from "./Components/sections/Nav";
import Hero from "./Components/sections/Hero";
import Marquee from "./Components/sections/Marquee";
import Statement from "./Components/sections/Statement";
import Work from "./Components/sections/Work";
import CasePanel from "./Components/sections/CasePanel";
import About from "./Components/sections/About";
import Contact from "./Components/sections/Contact";

const SEEN = "ng_intro_seen";

export default function App() {
  const [loading, setLoading] = useState(() => {
    try {
      return !sessionStorage.getItem(SEEN) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return false;
    }
  });
  const [ready, setReady] = useState(!loading);
  const [palette, setPalette] = useState(false);
  const [caseId, setCaseId] = useState<string | null>(null);

  useEffect(() => initSmoothScroll(), []);

  const finishIntro = useCallback(() => {
    try {
      sessionStorage.setItem(SEEN, "1");
    } catch {
      /* private mode */
    }
    setLoading(false);
    setTimeout(() => setReady(true), 350);
  }, []);

  const openCase = useCallback((id: string) => setCaseId(id), []);
  const closeCase = useCallback(() => setCaseId(null), []);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#work" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-paper focus:px-3 focus:py-2 focus:text-ink">
        Skip to work
      </a>
      <AnimatePresence>{loading && <Preloader onDone={finishIntro} />}</AnimatePresence>
      <Cursor />
      <div className="grain" aria-hidden />
      <Nav ready={ready} onPalette={() => setPalette(true)} />
      <main>
        <Hero ready={ready} />
        <Marquee />
        <Statement />
        <Work onOpen={openCase} />
        <About />
      </main>
      <Contact />
      <CasePanel id={caseId} onClose={closeCase} onNav={openCase} />
      <CommandPalette open={palette} setOpen={setPalette} openCase={openCase} />
    </MotionConfig>
  );
}
