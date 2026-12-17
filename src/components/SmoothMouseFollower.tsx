"use client";

import { useEffect, useRef } from "react";

export default function SmoothMouseFollower() {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const container = root.current!;
    const point = dot.current!;
    const circle = ring.current!;
    let raf = 0;
    let previousTime = 0;
    let initialized = false;
    const target = { x: 0, y: 0 };
    const inner = { x: 0, y: 0 };
    const outer = { x: 0, y: 0 };

    function place() {
      point.style.transform =
        "translate3d(" + inner.x + "px," + inner.y + "px,0)";
      circle.style.transform =
        "translate3d(" + outer.x + "px," + outer.y + "px,0)";
    }
    function animate(time: number) {
      raf = 0;
      const elapsed = previousTime ? Math.min(time - previousTime, 50) : 16.67;
      previousTime = time;
      const fast = 1 - Math.exp(-elapsed / 38);
      const slow = 1 - Math.exp(-elapsed / 85);
      inner.x += (target.x - inner.x) * fast;
      inner.y += (target.y - inner.y) * fast;
      outer.x += (target.x - outer.x) * slow;
      outer.y += (target.y - outer.y) * slow;
      if (Math.hypot(target.x - outer.x, target.y - outer.y) < 0.1) {
        Object.assign(inner, target);
        Object.assign(outer, target);
        place();
        previousTime = 0;
        return;
      }
      place();
      raf = requestAnimationFrame(animate);
    }
    function hide() {
      container.dataset.visible = "false";
      initialized = false;
      cancelAnimationFrame(raf);
      raf = 0;
      previousTime = 0;
    }
    function move(event: PointerEvent) {
      if (!media.matches || event.pointerType !== "mouse") return;
      target.x = event.clientX;
      target.y = event.clientY;
      if (!initialized) {
        Object.assign(inner, target);
        Object.assign(outer, target);
        place();
        initialized = true;
      }
      const element = event.target instanceof Element ? event.target : null;
      const editing = !!element?.closest(
        'input,textarea,select,[contenteditable="true"]',
      );
      container.dataset.visible = String(!editing);
      container.dataset.hover = String(
        !!element?.closest('a,button,[role="button"]'),
      );
      if (!raf) raf = requestAnimationFrame(animate);
    }
    function leave(event: PointerEvent) {
      if (!event.relatedTarget) hide();
    }
    function visibility() {
      if (document.hidden) hide();
    }
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", leave);
    window.addEventListener("blur", hide);
    window.addEventListener("keydown", hide);
    document.addEventListener("visibilitychange", visibility);
    media.addEventListener("change", hide);
    return () => {
      hide();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", leave);
      window.removeEventListener("blur", hide);
      window.removeEventListener("keydown", hide);
      document.removeEventListener("visibilitychange", visibility);
      media.removeEventListener("change", hide);
    };
  }, []);

  return (
    <div
      ref={root}
      className="mouse-follower"
      data-visible="false"
      aria-hidden="true"
    >
      <div ref={dot} className="mouse-follower-dot" />
      <div ref={ring} className="mouse-follower-ring" />
    </div>
  );
}
