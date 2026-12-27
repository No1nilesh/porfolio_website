import { motion } from "motion/react";
import { Icons } from "../Icons/Icons";
import {
  CodeIcon,
  DatabaseIcon,
  GearIcon,
  SparkleIcon,
} from "@phosphor-icons/react";

interface SkillItem {
  name: string;
  desc: string;
  icon?: (props: { className?: string }) => React.JSX.Element;
}

export default function SkillsSection() {
  const frontendSkills: SkillItem[] = [
    { name: "React 19", desc: "Hooks, Context, Fiber, Concurrent Mode", icon: Icons.React },
    { name: "Next.js", desc: "App Router, SSR, SSG, Server Actions", icon: Icons.NextJs },
    { name: "TypeScript", desc: "Strong typing, Generics, Utility Types", icon: Icons.TypeScript },
    { name: "Tailwind CSS v4", desc: "Modern styling, @theme tokens, animations", icon: Icons.Tailwind },
    { name: "Framer Motion", desc: "Fluid spring animations, layout gestures, physics" },
    { name: "HTML5 & Modern CSS", desc: "Semantic markup, CSS Grid, Flexbox, Canvas" },
  ];

  const backendSkills: SkillItem[] = [
    { name: "Node.js", desc: "Asynchronous runtime, Event loops, Express.js", icon: Icons.NodeJs },
    { name: "MongoDB", desc: "NoSQL document storage, Mongoose schemas", icon: Icons.MongoDB },
    { name: "Socket.io", desc: "Bi-directional real-time WebSocket communication" },
    { name: "Redis", desc: "In-memory caching, message queues, pub/sub" },
    { name: "RESTful APIs", desc: "API architecture, CRUD, token authentication" },
  ];

  const toolsSkills: SkillItem[] = [
    { name: "Git & GitHub", desc: "Version control, feature branching, code reviews" },
    { name: "Vite", desc: "Lightning fast bundler, HMR & build optimizations" },
    { name: "Postman", desc: "API testing, collections, documentation" },
    { name: "VS Code", desc: "Power IDE, productivity extensions & shortcuts" },
    { name: "Vercel / Netlify", desc: "Continuous deployment, preview branches, edge hosting" },
  ];

  return (
    <section id="skills" className="py-16 sm:py-24 border-t border-border/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        {/* Section Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
            <SparkleIcon size={13} weight="fill" />
            <span>04 // ARSENAL</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
            Technical Stack & Tools
          </h2>
          <p className="text-base sm:text-lg text-text-muted max-w-2xl">
            A battle-tested set of languages, frameworks, and developer tools I use to bring ideas to reality.
          </p>
        </div>

        {/* Pillars Grid */}
        <div className="space-y-10">
          {/* 1. Frontend Technologies */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary font-bold text-sm sm:text-base font-mono uppercase tracking-wider">
              <CodeIcon size={20} weight="duotone" />
              <span>Frontend Architecture & Frameworks</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {frontendSkills.map((skill, idx) => {
                const IconComp = skill.icon;
                return (
                  <motion.div
                    key={skill.name}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                    whileHover={{ y: -2 }}
                    className="bento-card p-4.5 bg-surface border border-border flex items-start gap-3.5 hover:border-primary/50 transition-colors shadow-xs"
                  >
                    {IconComp ? (
                      <div className="p-2.5 bg-primary/10 text-primary border border-primary/20 shrink-0 mt-0.5">
                        <IconComp className="size-4.5" />
                      </div>
                    ) : (
                      <div className="p-2.5 bg-primary/10 text-primary border border-primary/20 shrink-0 mt-0.5">
                        <CodeIcon size={18} weight="bold" />
                      </div>
                    )}
                    <div>
                      <h4 className="text-sm font-bold text-text">
                        {skill.name}
                      </h4>
                      <p className="text-xs text-text-muted mt-0.5 leading-relaxed">
                        {skill.desc}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* 2. Backend & Real-time */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary font-bold text-sm sm:text-base font-mono uppercase tracking-wider">
              <DatabaseIcon size={20} weight="duotone" />
              <span>Backend & Real-Time Data</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {backendSkills.map((skill, idx) => {
                const IconComp = skill.icon;
                return (
                  <motion.div
                    key={skill.name}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                    whileHover={{ y: -2 }}
                    className="bento-card p-4.5 bg-surface border border-border flex items-start gap-3.5 hover:border-primary/50 transition-colors shadow-xs"
                  >
                    {IconComp ? (
                      <div className="p-2.5 bg-primary/10 text-primary border border-primary/20 shrink-0 mt-0.5">
                        <IconComp className="size-4.5" />
                      </div>
                    ) : (
                      <div className="p-2.5 bg-primary/10 text-primary border border-primary/20 shrink-0 mt-0.5">
                        <DatabaseIcon size={18} weight="bold" />
                      </div>
                    )}
                    <div>
                      <h4 className="text-sm font-bold text-text">
                        {skill.name}
                      </h4>
                      <p className="text-xs text-text-muted mt-0.5 leading-relaxed">
                        {skill.desc}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* 3. Tooling & Workflow */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary font-bold text-sm sm:text-base font-mono uppercase tracking-wider">
              <GearIcon size={20} weight="duotone" />
              <span>DevOps, Tooling & Workflow</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {toolsSkills.map((skill, idx) => (
                <motion.div
                  key={skill.name}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  whileHover={{ y: -2 }}
                  className="bento-card p-4.5 bg-surface border border-border flex items-start gap-3.5 hover:border-primary/50 transition-colors shadow-xs"
                >
                  <div className="p-2.5 bg-primary/10 text-primary border border-primary/20 shrink-0 mt-0.5">
                    <GearIcon size={18} weight="bold" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-text">
                      {skill.name}
                    </h4>
                    <p className="text-xs text-text-muted mt-0.5 leading-relaxed">
                      {skill.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
