"use client";

import { useEffect } from "react";

/** One observer for V4. Entrances finish even when scrolling stops. */
export default function SectionMotion() {
  useEffect(() => {
    const page = document.querySelector(".agora-v4");
    if (!page) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Map<Element, Animation>();
    const seen = new WeakSet<Element>();
    const selector = [
      ".v4-hero-copy > div", ".v4-heading", ".v4-card", ".v4-photo", ".morocco-grid",
      ".v4-territory", ".v4-statistics", ".v4-trips", ".contact-card",
      ".v4-footer-grid > *", ".v4-section .v4-split > div > p",
      ".v4-section .v4-split > div > .cta",
    ].join(",");
    const targets = Array.from(page.querySelectorAll<HTMLElement>(selector));
    let observer: IntersectionObserver | undefined;

    function finishAll() {
      animations.forEach(animation => animation.finish());
    }
    function start() {
      if (document.documentElement.hasAttribute("data-booting")) return;
      bootObserver.disconnect();
      if (preference.matches) return;
      observer = new IntersectionObserver(entries => {
        const entering = entries.filter(entry => entry.isIntersecting && !seen.has(entry.target));
        entering.forEach((entry, index) => {
          seen.add(entry.target);
          observer?.unobserve(entry.target);
          if (preference.matches) return;
          // Cap stagger to avoid slow reveals after a large anchor jump.
          // Photos in split layouts slide in from their own side; the rest rise.
          const el = entry.target as HTMLElement;
          const side = el.parentElement?.classList.contains("v4-split") ? (el === el.parentElement.firstElementChild ? -1 : 1) : 0;
          const dx = el.matches(".v4-photo, .morocco-grid") ? side * 56 : 0;
          const animation = entry.target.animate([
            { opacity: 0, translate: `${dx}px 30px`, filter: "blur(4px)" },
            { opacity: 1, translate: "0 0", filter: "blur(0px)" },
          ], {
            duration: 720,
            delay: Math.min(index * 75, 300),
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "backwards",
          });
          animations.set(entry.target, animation);
          animation.onfinish = () => animations.delete(entry.target);
        });
      }, { threshold: 0, rootMargin: "0px 0px -24px 0px" });
      targets.forEach(target => observer?.observe(target));
    }
    const bootObserver = new MutationObserver(start);
    bootObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-booting"] });
    start();
    const onPreference = () => { if (preference.matches) finishAll(); };
    // Keyboard focus must never wait for decorative motion.
    const onFocus = (event: Event) => {
      animations.forEach((animation, element) => {
        if (event.target instanceof Node && element.contains(event.target)) animation.finish();
      });
    };
    preference.addEventListener("change", onPreference);
    page.addEventListener("focusin", onFocus);
    return () => {
      observer?.disconnect();
      bootObserver.disconnect();
      animations.forEach(animation => animation.cancel());
      preference.removeEventListener("change", onPreference);
      page.removeEventListener("focusin", onFocus);
    };
  }, []);
  return null;
}
