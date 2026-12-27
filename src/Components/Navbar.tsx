import { useState, useEffect } from "react";
import { Icons } from "./Icons/Icons";
import { useGalvanic } from "../Context/GalvanicContext";
import {
  ListIcon,
  XIcon,
  LightningIcon,
  SunIcon,
  ArrowRightIcon,
} from "@phosphor-icons/react";

export default function Navbar() {
  const { isGalvanic, toggleGalvanic } = useGalvanic();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Projects", href: "#projects" },
    { label: "Skills", href: "#skills" },
    { label: "Creative Lab", href: "#lab" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? "bg-bg/90 backdrop-blur-md shadow-xs border-b border-border py-3"
          : "bg-transparent py-4 sm:py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand Logo / Identity */}
        <a
          href="#"
          className="flex items-center gap-3 group focus:outline-none"
        >
          <div className="size-9 bg-primary/10 border border-primary/30 flex items-center justify-center font-bold text-primary text-sm tracking-wider group-hover:bg-primary group-hover:text-black transition-all">
            NG
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="brand-text text-base font-bold tracking-tight text-text">
                Nilesh Gautam
              </span>
              <span
                className="size-2 bg-emerald-500 animate-pulse"
                title="Available for opportunities"
              />
            </div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted leading-none">
              Frontend Developer
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 p-1 bg-surface border border-border shadow-xs">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="px-3.5 py-1.5 text-xs font-semibold text-text-muted hover:text-text hover:bg-bg border border-transparent hover:border-border transition-all"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Action Controls & Socials */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleGalvanic}
            className="p-2 border border-border bg-surface text-text hover:border-primary hover:text-primary transition-all cursor-pointer"
            title={
              isGalvanic
                ? "Switch to Light Theme"
                : "Switch to Galvanic Mechamorph Theme"
            }
          >
            {isGalvanic ? (
              <SunIcon size={17} weight="bold" className="text-amber-400" />
            ) : (
              <LightningIcon size={17} weight="fill" className="text-primary" />
            )}
          </button>

          {/* Social Links (Desktop) */}
          <div className="hidden sm:flex items-center gap-1 text-text-muted">
            <a
              href="https://github.com/No1nilesh"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 border border-border bg-surface hover:text-text hover:border-text-muted transition-colors"
              title="GitHub Profile"
            >
              <Icons.Github className="size-4" />
            </a>
            <a
              href="https://www.linkedin.com/in/nilesh-gautam"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 border border-border bg-surface hover:text-primary hover:border-primary transition-colors"
              title="LinkedIn Profile"
            >
              <Icons.LinkedIn className="size-4" />
            </a>
          </div>

          {/* Primary CTA */}
          <a
            href="#contact"
            className="btn-theme-primary !py-2 !px-4 text-xs font-semibold hidden sm:inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>Let's Talk</span>
            <ArrowRightIcon size={13} weight="bold" />
          </a>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 border border-border bg-surface text-text md:hidden cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? (
              <XIcon size={20} weight="bold" />
            ) : (
              <ListIcon size={20} weight="bold" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-bg/98 px-4 pt-3 pb-6 animate-in slide-in-from-top duration-150">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2.5 border border-transparent hover:border-border text-sm font-semibold text-text-muted hover:text-text hover:bg-surface transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <a
                href="https://github.com/No1nilesh"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-surface border border-border text-text hover:text-primary"
              >
                <Icons.Github className="size-4" />
              </a>
              <a
                href="https://www.linkedin.com/in/nilesh-gautam"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-surface border border-border text-text hover:text-primary"
              >
                <Icons.LinkedIn className="size-4" />
              </a>
            </div>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="btn-theme-primary !py-2 !px-4 text-xs font-semibold"
            >
              Let's Talk
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
