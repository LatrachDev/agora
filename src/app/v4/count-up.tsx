"use client";

import { useEffect, useRef, useState } from "react";

/** Counts the first number of a stat ("46 000 km", "248 Md €") up when it scrolls into view. */
export default function CountUp({ value }: { value: string }) {
  const match = value.match(/^(\d+(?:[\s  ]\d{3})*)(.*)$/);
  const target = match ? parseInt(match[1].replace(/\D/g, ""), 10) : NaN;
  const [shown, setShown] = useState<number | null>(null);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || Number.isNaN(target)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const duration = 1800;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        setShown(Math.round(target * (1 - Math.pow(1 - t, 4))));
        if (t < 1) raf = requestAnimationFrame(step);
      };
      setShown(0);
      raf = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(raf); };
  }, [target]);

  if (!match || Number.isNaN(target)) return <>{value}</>;
  const formatted = (shown ?? target).toLocaleString("fr-FR").replace(/[  ]/g, " ");
  return <span ref={ref} aria-label={value} style={{ fontVariantNumeric: "tabular-nums" }}>{formatted}{match[2]}</span>;
}
