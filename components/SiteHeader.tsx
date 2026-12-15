"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/museum", label: "The Museum" },
  { href: "/explore", label: "Explore Stories" },
  { href: "/leave", label: "Leave Something Behind" },
  { href: "/collections", label: "Collections" },
  { href: "/about", label: "About" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const onHome = pathname === "/";

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-700 ${
        scrolled || !onHome ? "bg-ivory/85 backdrop-blur-md border-b border-beige/60" : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
        <Link href="/" className="group flex items-center gap-3" aria-label="The Museum of Unsent Things — home">
          <span aria-hidden className="grid h-9 w-9 place-items-center rounded-full border border-brown/40 font-serif text-lg italic text-brown transition group-hover:bg-umber group-hover:text-ivory">
            u
          </span>
          <span className="hidden sm:block leading-tight">
            <span className="block font-serif text-[1.05rem] tracking-wide text-umber">The Museum</span>
            <span className="block text-[0.6rem] uppercase tracking-[0.3em] text-brown-soft">of Unsent Things</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`link-underline pb-1 text-[0.72rem] uppercase tracking-[0.2em] ${
                    item.href === "/leave" ? "text-rose-deep" : "text-brown"
                  } hover:text-umber`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="lg:hidden flex items-center gap-3 text-[0.7rem] uppercase tracking-[0.25em] text-brown"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
          <span aria-hidden className="relative block h-3 w-6">
            <span className={`absolute left-0 h-px w-6 bg-brown transition ${open ? "top-1.5 rotate-45" : "top-0"}`} />
            <span className={`absolute left-0 h-px w-6 bg-brown transition ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
          </span>
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="lg:hidden border-t border-beige/60 bg-ivory animate-fade-in">
          <ul className="mx-auto max-w-7xl px-5 py-6 space-y-1">
            {NAV.map((item, i) => (
              <li key={item.href} style={{ animationDelay: `${i * 60}ms` }} className="animate-fade-up">
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="block py-3 font-serif text-3xl text-umber aria-[current=page]:italic aria-[current=page]:text-rose-deep"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
