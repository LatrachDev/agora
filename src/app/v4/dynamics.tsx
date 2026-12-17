"use client";

import { useEffect } from "react";

/**
 * V4 continuous motion: scroll progress, parallax, card spotlight, magnetic CTAs.
 * Everything writes CSS variables (transform-only styling lives in v4.css), once per frame.
 */
export default function Dynamics() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>(".agora-v4");
    if (!page) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

    const progress = page.querySelector<HTMLElement>(".v4-progress");
    const heroArt = page.querySelector<HTMLElement>(".v4-hero-art");
    const waves = Array.from(page.querySelectorAll<HTMLElement>(".v4-waves:not(.v4-footer-ornament)"));
    const photos = Array.from(page.querySelectorAll<HTMLElement>(".v4-photo, .v4-statistics-art"));
    let raf = 0;

    const frame = () => {
      raf = 0;
      const y = window.scrollY;
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      progress?.style.setProperty("--p", String(max > 0 ? Math.min(1, y / max) : 0));
      if (heroArt && y < vh * 1.5) heroArt.style.setProperty("--py", `${(y * 0.18).toFixed(1)}px`);
      waves.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        el.style.setProperty("--wy", `${((r.top + r.height / 2 - vh / 2) * -0.12).toFixed(1)}px`);
      });
      photos.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const t = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 across the viewport
        el.style.setProperty("--iy", `${(t * -16).toFixed(1)}px`);
      });
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(frame); };
    frame();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);

    // Cursor-lit cards and magnetic buttons.
    const onMove = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      const card = event.target.closest<HTMLElement>(".v4-card, .contact-card");
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - r.left}px`);
        card.style.setProperty("--my", `${event.clientY - r.top}px`);
      }
      const cta = event.target.closest<HTMLElement>(".agora-v4 main .cta:not(:disabled)");
      if (cta) {
        const r = cta.getBoundingClientRect();
        cta.style.setProperty("--tx", `${((event.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px`);
        cta.style.setProperty("--ty", `${((event.clientY - r.top - r.height / 2) * 0.28).toFixed(1)}px`);
      }
    };
    const onLeave = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      const cta = event.target.closest<HTMLElement>(".cta");
      if (cta) { cta.style.removeProperty("--tx"); cta.style.removeProperty("--ty"); }
    };
    if (fine) {
      page.addEventListener("pointermove", onMove, { passive: true });
      page.addEventListener("pointerout", onLeave, { passive: true });
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      page.removeEventListener("pointermove", onMove);
      page.removeEventListener("pointerout", onLeave);
    };
  }, []);
  return null;
}
