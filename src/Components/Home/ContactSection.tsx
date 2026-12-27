import { useState } from "react";
import { Icons } from "../Icons/Icons";
import {
  CheckIcon,
  CopyIcon,
  EnvelopeSimpleIcon,
  PaperPlaneTiltIcon,
  SparkleIcon,
  MapPinIcon,
  QuotesIcon,
} from "@phosphor-icons/react";

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const email = "gautamnilesh03@gmail.com";

  const handleCopy = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <section id="contact" className="py-16 sm:py-24 border-t border-border/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        {/* Section Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
            <SparkleIcon size={13} weight="fill" />
            <span>06 // GET IN TOUCH</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
            Let's Build Something Great Together
          </h2>
          <p className="text-base sm:text-lg text-text-muted max-w-2xl">
            Whether you have an upcoming project, are looking to hire a frontend engineer, or simply want to chat about tech — my inbox is always open.
          </p>
        </div>

        {/* Contact Grid: Info & Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct Contact & Availability (Sharp) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Quote Card */}
            <div className="bento-card p-6 bg-surface border border-border space-y-3 shadow-xs">
              <QuotesIcon size={28} weight="fill" className="text-primary/40 rotate-180" />
              <h3 className="text-lg font-bold text-text">
                "Better interfaces for a simpler world."
              </h3>
              <p className="text-sm text-text-muted leading-relaxed">
                I take pride in crafting software that not only works smoothly but also feels thoughtful, fast, and respectful of the user's time.
              </p>
            </div>

            {/* Quick Email Copy Card (Sharp) */}
            <div className="bento-card p-6 bg-surface border border-border space-y-3 shadow-xs">
              <span className="text-xs font-mono uppercase tracking-wider text-text-muted">
                Direct Email Contact
              </span>
              <div className="flex items-center justify-between gap-2 p-3 bg-bg border border-border">
                <span className="text-xs sm:text-sm font-mono font-semibold text-text truncate">
                  {email}
                </span>
                <button
                  onClick={handleCopy}
                  className="shrink-0 px-3 py-1.5 bg-primary/10 text-primary hover:bg-primary/20 transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer border border-primary/20"
                  title="Copy email to clipboard"
                >
                  {copied ? (
                    <>
                      <CheckIcon size={14} weight="bold" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <CopyIcon size={14} weight="bold" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2 pt-1 text-xs text-text-muted font-mono">
                <span className="size-2 bg-emerald-500 animate-pulse" />
                <span>Typically replies within 24 hours</span>
              </div>
            </div>

            {/* Availability & Social Strip (Sharp) */}
            <div className="bento-card p-5 bg-surface border border-border space-y-4 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold text-text font-mono">
                <MapPinIcon size={16} weight="duotone" className="text-primary" />
                <span>Based in Vasco, Goa, India (Open to Remote & Relocation)</span>
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-border-subtle">
                <a
                  href="https://github.com/No1nilesh"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 bg-bg border border-border text-xs font-mono font-semibold text-text hover:text-primary transition-colors flex items-center justify-center gap-1.5"
                >
                  <Icons.Github className="size-4" />
                  <span>GitHub</span>
                </a>
                <a
                  href="https://www.linkedin.com/in/nilesh-gautam"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 bg-bg border border-border text-xs font-mono font-semibold text-text hover:text-blue-500 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Icons.LinkedIn className="size-4" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={`mailto:${email}`}
                  className="flex-1 py-2 bg-bg border border-border text-xs font-mono font-semibold text-text hover:text-red-500 transition-colors flex items-center justify-center gap-1.5"
                >
                  <EnvelopeSimpleIcon size={16} weight="bold" />
                  <span>Mail</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Contact Form (Sharp) */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bento-card p-6 sm:p-8 bg-surface border border-border space-y-4 shadow-xs"
            >
              <h3 className="text-lg font-bold text-text">
                Send a Direct Message
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-text-muted mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Jane Doe"
                    className="w-full px-4 py-2.5 border border-border bg-bg text-text placeholder:text-text-muted/60 text-xs sm:text-sm focus:outline-none focus:border-primary transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-text-muted mb-1.5">
                    Your Email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="jane@example.com"
                    className="w-full px-4 py-2.5 border border-border bg-bg text-text placeholder:text-text-muted/60 text-xs sm:text-sm focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-text-muted mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  placeholder="Job Opportunity / Project Collaboration"
                  className="w-full px-4 py-2.5 border border-border bg-bg text-text placeholder:text-text-muted/60 text-xs sm:text-sm focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-text-muted mb-1.5">
                  Message
                </label>
                <textarea
                  rows={5}
                  required
                  placeholder="Hi Nilesh, I'd like to discuss an opportunity..."
                  className="w-full px-4 py-2.5 border border-border bg-bg text-text placeholder:text-text-muted/60 text-xs sm:text-sm focus:outline-none focus:border-primary transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                className="btn-theme-primary !py-3 !px-6 text-xs sm:text-sm font-semibold w-full justify-center cursor-pointer shadow-xs hover:translate-y-[-1px] transition-transform"
              >
                {submitted ? (
                  <div className="flex items-center gap-2 text-emerald-400 font-mono">
                    <CheckIcon size={16} weight="bold" />
                    <span>Message Sent Successfully!</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span>Send Message</span>
                    <PaperPlaneTiltIcon size={15} weight="bold" />
                  </div>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
