import DeveloperCore from "../DeveloperCore";
import {
  SparkleIcon,
  LightningIcon,
  AtomIcon,
  SpeakerHighIcon,
  SlidersHorizontalIcon,
} from "@phosphor-icons/react";
import { useGalvanic } from "../../Context/GalvanicContext";

export default function CreativeLabSection() {
  const { isGalvanic, setGalvanic } = useGalvanic();

  const labFeatures = [
    {
      icon: AtomIcon,
      title: "Parametric SVG Mathematics",
      desc: "Custom trigonometry calculations for orbits, meteor tails, and knurled dial bevels.",
    },
    {
      icon: LightningIcon,
      title: "Dynamic Nanotech Theme Engine",
      desc: "Switching to Galvanic mode injects animated circuit board SVG traces across the entire page.",
    },
    {
      icon: SpeakerHighIcon,
      title: "Interactive Sound Synthesis",
      desc: "Tactile click, transformation shockwaves, and audio feedback on dial engagement.",
    },
  ];

  return (
    <section id="lab" className="py-16 sm:py-24 border-t border-border/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
              <SparkleIcon size={13} weight="fill" />
              <span>05 // CREATIVE LAB</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
              Kinetic Developer Core
            </h2>
            <p className="text-base sm:text-lg text-text-muted max-w-2xl">
              Beyond production software, I build kinetic UI experiments combining SVG geometry, physics-based motion, and superhero-inspired tactile craftsmanship.
            </p>
          </div>

          {/* Quick Mode Toggle (Sharp) */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setGalvanic(!isGalvanic)}
              className="btn-theme-primary !py-2 !px-4 text-xs font-semibold cursor-pointer inline-flex items-center gap-2 shadow-xs"
            >
              <SlidersHorizontalIcon size={14} weight="bold" />
              <span>{isGalvanic ? "Switch to Arc Reactor" : "Switch to Omnitrix Mode"}</span>
            </button>
          </div>
        </div>

        {/* Showcase Grid: Interactive Core Canvas + Engineering Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: The Kinetic Core Device (Sharp Frame) */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center p-6 sm:p-10 bg-surface border border-border shadow-xs relative overflow-hidden">
            {/* Ambient Background Glow */}
            <div
              className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
                isGalvanic ? "opacity-30 bg-emerald-950/20" : "opacity-20 bg-purple-950/15"
              }`}
            />

            <div className="relative z-10 w-full flex flex-col items-center">
              <DeveloperCore />
            </div>

            {/* Instruction footnote */}
            <p className="text-xs text-text-muted font-mono mt-4 text-center z-10 border-t border-border-subtle pt-3 w-full">
              {isGalvanic
                ? "💡 Click dial center to pop up alien selection · Use arrows to cycle aliens · Slam down to transform!"
                : "💡 Hover or click on outer stage labels (IDEA, BUILD, IMPROVE, SHIP) to inspect cycle stages."}
            </p>
          </div>

          {/* Right: Technical Notes & Craftsmanship */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider text-primary font-bold">
                Design Engineering Behind the Core
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-text">
                Merging Mathematics with Fluid Motion
              </h3>
              <p className="text-sm text-text-muted leading-relaxed">
                This interactive widget is built entirely with pure SVG, React, Framer Motion, and Tailwind CSS.
                Zero third-party 3D canvas libraries or pre-baked video renders — every ring, shine gradient,
                and particle shockwave is dynamically computed in real-time.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {labFeatures.map((feat, idx) => {
                const IconComp = feat.icon;
                return (
                  <div
                    key={idx}
                    className="p-4 bg-surface border border-border space-y-1 shadow-xs hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-text font-mono">
                      <div className="p-1.5 bg-primary/10 text-primary border border-primary/20">
                        <IconComp size={16} weight="duotone" />
                      </div>
                      <span>{feat.title}</span>
                    </div>
                    <p className="text-xs text-text-muted leading-relaxed pl-8">
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
