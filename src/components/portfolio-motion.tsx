"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionTemplate,
  useReducedMotion,
} from "motion/react";
import Lenis from "lenis";

export function PortfolioHero({
  children,
  art,
}: {
  children: React.ReactNode;
  art: React.ReactNode;
}) {
  const { scrollY } = useScroll();
  const reduced = useReducedMotion();
  const opacity = useTransform(scrollY, [0, 800], [1, 0]);
  const scale = useTransform(scrollY, [0, 800], [1, 0.94]);
  const y = useTransform(scrollY, [0, 800], [0, -150]);
  // Blur finishes well before the fade, so the filter stops costing early.
  const blur = useTransform(scrollY, [0, 500], [0, 8]);
  const filter = useMotionTemplate`blur(${blur}px)`;
  return (
    <section className="hero wrap portfolio-hero">
      <motion.div
        className="hero-copy"
        style={reduced ? undefined : { opacity, scale, y, filter }}
      >
        {children}
      </motion.div>
      <motion.div style={reduced ? undefined : { opacity }}>{art}</motion.div>
    </section>
  );
}

export function ScrollEffects() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      autoRaf: true,
      prevent: (node) => node.tagName === "TEXTAREA",
    });
    return () => lenis.destroy();
  }, [reduced]);
  return null;
}

// Observe content groups rather than applying a full-screen filter to long sections.
export function TransitionSection({
  children,
  ...props
}: React.ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (
      !ref.current ||
      reduced ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const section = ref.current;
    const container =
      section.children.length === 1 &&
      section.firstElementChild?.classList.contains("wrap")
        ? section.firstElementChild
        : section;
    const groups = Array.from(container.children) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          (entry.target as HTMLElement).dataset.reveal = entry.isIntersecting
            ? "in"
            : "out";
      },
      { rootMargin: "-60px 0px -30px 0px" },
    );
    groups.forEach((el) => {
      const rect = el.getBoundingClientRect();
      el.dataset.reveal =
        rect.bottom > 60 && rect.top < innerHeight - 60 ? "in" : "out";
      observer.observe(el);
    });
    return () => {
      observer.disconnect();
      groups.forEach((el) => delete el.dataset.reveal);
    };
  }, [reduced]);
  return (
    <section ref={ref} {...props}>
      {children}
    </section>
  );
}
