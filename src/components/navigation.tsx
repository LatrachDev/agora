"use client";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Menu, X, ArrowUpRight } from "lucide-react";
export function Logo({ white = false }: { white?: boolean }) {
  return (
    <Image
      src={
        white
          ? "/logo/agora-inverst-logo-h-white.png"
          : "/logo/agora-inverst-logo-h.png"
      }
      sizes="(max-width: 760px) 170px, 216px"
      width={3970}
      height={1062}
      alt="Agora Invest Méditerranée"
      className="logo"
    />
  );
}
export default function Navigation() {
  const [open, setOpen] = useState(false),
    [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("accueil");
  // One frame-throttled listener: reads layout at most once per frame.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const footer = document.getElementById("actualites"),
        contact = document.getElementById("contact");
      setActive(
        footer && footer.getBoundingClientRect().top < innerHeight / 2
          ? "actualites"
          : contact && contact.getBoundingClientRect().top < innerHeight / 2
            ? "contact"
            : "accueil",
      );
      setScrolled(window.scrollY > 12);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header
      data-scrolled={scrolled}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="wrap topbar">
        <a href="#accueil" aria-label="Agora Invest Méditerranée — Accueil" onClick={() => setOpen(false)}>
          <Logo />
        </a>
        <button
          ref={toggle}
          className="menu"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
          aria-controls="navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="navigation" data-open={open} onClick={() => setOpen(false)}>
          <a
            aria-current={active === "accueil" ? "location" : undefined}
            href="#accueil"
          >
            Accueil
          </a>
          <a
            aria-current={active === "actualites" ? "location" : undefined}
            href="#actualites"
          >
            Actualités
          </a>
          <a className="cta" href="#contact">
            Parler de votre projet <ArrowUpRight size={17} />
          </a>
        </nav>
      </div>
    </header>
  );
}
