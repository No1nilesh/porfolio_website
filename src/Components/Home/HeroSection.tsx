import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import profileImg from "../../assets/profile.jpg";
import OmnitrixCore from "../Omnitrix";
import ArcRecator from "../ArcReactor";
import { useGalvanic } from "../../Context/GalvanicContext";
import { Icons } from "../Icons/Icons";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  SparkleIcon,
  LightningIcon,
  AtomIcon,
  UserIcon,
} from "@phosphor-icons/react";

export default function HeroSection() {
  const { isGalvanic, setGalvanic } = useGalvanic();
  const [activeTab, setActiveTab] = useState<"reactor" | "omnitrix" | "profile">(
    isGalvanic ? "omnitrix" : "reactor"
  );

  // Sync tab if user toggles theme from navbar
  useEffect(() => {
    if (isGalvanic && activeTab === "reactor") {
      setActiveTab("omnitrix");
    } else if (!isGalvanic && activeTab === "omnitrix") {
      setActiveTab("reactor");
    }
  }, [isGalvanic]);

  const handleTabSwitch = (tab: "reactor" | "omnitrix" | "profile") => {
    setActiveTab(tab);
    if (tab === "omnitrix" && !isGalvanic) {
      setGalvanic(true);
    } else if (tab === "reactor" && isGalvanic) {
      setGalvanic(false);
    }
  };

  return (
    <section className="relative pt-4 pb-16 sm:py-16 lg:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* ── Left Column: Headline, Bio & CTAs ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            {/* Status Pill with Sharp Edges */}
            <div className="inline-flex items-center gap-2 px-3 py-1 text-xs font-mono uppercase tracking-wider bg-surface border border-border shadow-xs text-text">
              <span className="size-2 bg-emerald-500 animate-pulse" />
              <span>Available for frontend engineering opportunities</span>
            </div>

            {/* Main Headline */}
            <div className="space-y-2">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-text tracking-tight leading-[1.1]">
                Hi, I'm <span className="text-primary">Nilesh Gautam</span>.
              </h1>
              <p className="text-2xl sm:text-3xl font-bold text-text-muted">
                Frontend Developer & UI Architect
              </p>
            </div>

            {/* Narrative Bio */}
            <p className="text-base sm:text-lg leading-relaxed text-text-muted max-w-xl">
              I specialize in crafting high-performance, accessible, and intuitive web
              applications. Currently engineering mission-critical smart access platforms at{" "}
              <span className="font-semibold text-text">Spintly</span>, transforming complex
              requirements into elegant, maintainable React systems.
            </p>

            {/* Action Buttons & Socials (Sharp Edges) */}
            <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href="#projects"
                className="btn-theme-primary !py-3 !px-6 text-sm font-semibold inline-flex items-center gap-2 hover:translate-y-[-2px] transition-transform shadow-xs"
              >
                <span>Explore My Work</span>
                <ArrowDownIcon size={16} weight="bold" />
              </a>

              <a
                href="#contact"
                className="px-5 py-3 text-sm font-semibold border border-border bg-surface text-text hover:border-primary hover:text-primary transition-all inline-flex items-center gap-2 shadow-xs hover:translate-y-[-2px]"
              >
                <span>Get In Touch</span>
                <ArrowRightIcon size={15} weight="bold" />
              </a>

              {/* Social Link Badges */}
              <div className="flex items-center gap-2 pl-1 sm:pl-2">
                <a
                  href="https://github.com/No1nilesh"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 border border-border bg-surface text-text-muted hover:text-text hover:border-text transition-colors"
                  title="GitHub Profile"
                >
                  <Icons.Github className="size-4.5" />
                </a>

                <a
                  href="https://www.linkedin.com/in/nilesh-gautam"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 border border-border bg-surface text-text-muted hover:text-blue-500 hover:border-blue-400 transition-colors"
                  title="LinkedIn Profile"
                >
                  <Icons.LinkedIn className="size-4.5" />
                </a>

                <a
                  href="mailto:gautamnilesh03@gmail.com"
                  className="p-2.5 border border-border bg-surface text-text-muted hover:text-red-500 hover:border-red-400 transition-colors"
                  title="Direct Email"
                >
                  <Icons.Gmail className="size-4.5" />
                </a>
              </div>
            </div>

            {/* Quick Skill Tags (Sharp Edges) */}
            <div className="pt-2 flex flex-wrap items-center gap-2 text-xs text-text-muted font-medium">
              <span className="text-text font-semibold flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider">
                <SparkleIcon size={14} weight="fill" className="text-primary" />
                Core Stack:
              </span>
              {["React 19", "Next.js", "TypeScript", "Tailwind CSS", "Node.js", "WebSockets"].map(
                (skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 bg-surface border border-border text-xs font-mono"
                  >
                    {skill}
                  </span>
                )
              )}
            </div>
          </motion.div>

          {/* ── Right Column: Cool Interactive Hero Cockpit (Omnitrix, Reactor, Profile) ── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex justify-center"
          >
            <div className="w-full max-w-[490px] border-2 border-border bg-surface shadow-xl relative overflow-hidden flex flex-col">
              {/* Technical Corner Brackets */}
              <span className="absolute top-1 left-1.5 font-mono text-xs text-text-muted/40 select-none z-30">
                +
              </span>
              <span className="absolute top-1 right-1.5 font-mono text-xs text-text-muted/40 select-none z-30">
                +
              </span>
              <span className="absolute bottom-1 left-1.5 font-mono text-xs text-text-muted/40 select-none z-30">
                +
              </span>
              <span className="absolute bottom-1 right-1.5 font-mono text-xs text-text-muted/40 select-none z-30">
                +
              </span>

              {/* ── Cockpit Header: Control Tabs ── */}
              <div className="px-3.5 py-2.5 border-b border-border bg-bg/80 flex flex-wrap items-center justify-between gap-2 z-20">
                <div className="flex items-center gap-2">
                  <span className="size-2 bg-emerald-500 animate-pulse" />
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-text">
                    DEV.CORE // {activeTab.toUpperCase()}
                  </span>
                </div>

                {/* Mode Selector Tabs (Sharp) */}
                <div className="flex items-center gap-1 font-mono text-[10px] font-bold">
                  <button
                    onClick={() => handleTabSwitch("reactor")}
                    className={`px-2.5 py-1 border transition-all cursor-pointer flex items-center gap-1 ${
                      activeTab === "reactor"
                        ? "bg-primary text-black border-primary"
                        : "bg-surface text-text-muted border-border hover:text-text hover:border-text-muted"
                    }`}
                  >
                    <AtomIcon size={12} weight="bold" />
                    <span>REACTOR</span>
                  </button>

                  <button
                    onClick={() => handleTabSwitch("omnitrix")}
                    className={`px-2.5 py-1 border transition-all cursor-pointer flex items-center gap-1 ${
                      activeTab === "omnitrix"
                        ? "bg-emerald-500 text-black border-emerald-500"
                        : "bg-surface text-text-muted border-border hover:text-text hover:border-text-muted"
                    }`}
                  >
                    <LightningIcon size={12} weight="fill" />
                    <span>OMNITRIX</span>
                  </button>

                  <button
                    onClick={() => handleTabSwitch("profile")}
                    className={`px-2.5 py-1 border transition-all cursor-pointer flex items-center gap-1 ${
                      activeTab === "profile"
                        ? "bg-primary text-black border-primary"
                        : "bg-surface text-text-muted border-border hover:text-text hover:border-text-muted"
                    }`}
                  >
                    <UserIcon size={12} weight="bold" />
                    <span>PROFILE</span>
                  </button>
                </div>
              </div>

              {/* ── Cockpit Stage Area ── */}
              <div className="relative min-h-[400px] sm:min-h-[440px] flex items-center justify-center p-3 sm:p-5 overflow-hidden bg-bg/40">
                <AnimatePresence mode="wait">
                  {/* MODE 1: ARC REACTOR */}
                  {activeTab === "reactor" && (
                    <motion.div
                      key="hero-reactor"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                      className="w-full flex flex-col items-center justify-center select-none"
                    >
                      <div className="w-full flex items-center justify-center scale-95 sm:scale-100">
                        <ArcRecator />
                      </div>
                      <p className="text-[10px] font-mono text-text-muted text-center mt-2">
                        [ HOVER OR CLICK STAGES: IDEA · BUILD · IMPROVE · SHIP ]
                      </p>
                    </motion.div>
                  )}

                  {/* MODE 2: OMNITRIX */}
                  {activeTab === "omnitrix" && (
                    <motion.div
                      key="hero-omnitrix"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                      className="w-full flex flex-col items-center justify-center select-none"
                    >
                      <div className="w-full flex items-center justify-center scale-95 sm:scale-100">
                        <OmnitrixCore />
                      </div>
                      <p className="text-[10px] font-mono text-emerald-400/90 text-center mt-2">
                        [ CLICK CENTER TO POP UP DIAL · CYCLE ALIENS · SLAM DOWN ]
                      </p>
                    </motion.div>
                  )}

                  {/* MODE 3: PROFILE PHOTO */}
                  {activeTab === "profile" && (
                    <motion.div
                      key="hero-profile"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                      className="w-full h-full flex flex-col items-center justify-center py-2"
                    >
                      <div className="relative w-64 sm:w-72 aspect-3/4 border-2 border-border overflow-hidden bg-surface shadow-lg">
                        <img
                          src={profileImg}
                          alt="Nilesh Gautam"
                          className="w-full h-full object-cover object-center"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/85 via-black/40 to-transparent" />
                        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-white">
                          <div>
                            <h4 className="text-sm font-bold font-mono">Nilesh Gautam</h4>
                            <p className="text-[11px] text-slate-300">Frontend Developer · Spintly</p>
                          </div>
                          <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                            Goa, India
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* ── Cockpit Sub-HUD Footer ── */}
              <div className="px-4 py-2.5 border-t border-border bg-bg/90 flex items-center justify-between text-xs z-20">
                <div className="flex items-center gap-2">
                  <div className="size-6 border border-border overflow-hidden shrink-0">
                    <img
                      src={profileImg}
                      alt="Nilesh"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-mono font-bold text-[11px] text-text leading-tight">
                      Nilesh Gautam
                    </span>
                    <span className="text-[10px] text-text-muted font-mono leading-tight">
                      Frontend Dev @ Spintly
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 font-mono text-[10px] text-text-muted">
                  <span className="hidden sm:inline">STATE: READY</span>
                  <span className="text-primary font-bold">100% INTERACTIVE</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ── Impact & Statistics Horizontal Strip (Sharp Edges) ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-14 sm:mt-16 pt-8 border-t border-border grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6"
        >
          <div className="space-y-1 p-3.5 border border-border bg-surface shadow-xs">
            <span className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight font-mono">
              1+
            </span>
            <p className="text-sm font-bold text-text">Years Experience</p>
            <p className="text-xs text-text-muted">Shipping production React code at Spintly</p>
          </div>

          <div className="space-y-1 p-3.5 border border-border bg-surface shadow-xs">
            <span className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight font-mono">
              5+
            </span>
            <p className="text-sm font-bold text-text">Shipped Projects</p>
            <p className="text-xs text-text-muted">Full-stack & frontend web applications</p>
          </div>

          <div className="space-y-1 p-3.5 border border-border bg-surface shadow-xs">
            <span className="text-3xl sm:text-4xl font-extrabold text-emerald-500 tracking-tight font-mono">
              100%
            </span>
            <p className="text-sm font-bold text-text">Modern Tech Focus</p>
            <p className="text-xs text-text-muted">React 19, TypeScript, Tailwind CSS v4</p>
          </div>

          <div className="space-y-1 p-3.5 border border-border bg-surface shadow-xs">
            <span className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight font-mono">
              ∞
            </span>
            <p className="text-sm font-bold text-text">Lifelong Learning</p>
            <p className="text-xs text-text-muted">Daily experiments in UI motion & architecture</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
