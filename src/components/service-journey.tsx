"use client";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import content from "@/data/content.json";

// Section 06 ("Comment travaillons-nous ensemble ?") lives here: one panel per
// step, then the field-trip note as the last panel.
const panels = [
  ...content.steps.map(([title, desc], i) => ({
    index: "Étape 0" + (i + 1),
    title,
    desc,
    cta: false,
  })),
  {
    index: "Sur le terrain",
    title: "Et lorsque le terrain compte",
    desc: content.trips,
    cta: true,
  },
];
const images = ["pic-1.png", "pic-2.png", "pic-3.png", "pic-4.png", "pic-5.png", "pic-6.png"];
const count = panels.length;
const pad = (n: number) => String(n).padStart(2, "0");

export default function ServiceJourney() {
  const scene = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const scrollStep = useRef(400);
  const stickyTop = useRef(84);

  useEffect(() => {
    const host = scene.current!;
    const rail = viewport.current!;
    const desktop = matchMedia(
      "(min-width: 900px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)",
    );
    let raf = 0;
    let slideFrame = 0;
    let selected = -1;
    let target = 0;
    let current = rail.scrollLeft;
    let velocity = 0;
    let lastTime = 0;
    let lastPosition = -100;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    // Distance between two panels: 100% wide on tablets, narrower on phones so the next one peeks in.
    const panelStep = () => {
      const a = rail.children[0] as HTMLElement | undefined;
      const b = rail.children[1] as HTMLElement | undefined;
      return a && b ? Math.max(1, b.offsetLeft - a.offsetLeft) : Math.max(1, rail.clientWidth);
    };
    const clampIndex = (n: number) => Math.max(0, Math.min(count - 1, n));
    const progress = () => {
      const travel = rail.scrollWidth - rail.clientWidth;
      host.style.setProperty("--progress", String(travel ? rail.scrollLeft / travel : 0));
    };
    // A critically damped spring preserves velocity as the scroll target changes.
    // One continuous animation avoids restarting an ease on every wheel event.
    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, .032);
      lastTime = now;
      const omega = 9;
      const delta = current - target;
      const decay = Math.exp(-omega * dt);
      const tangent = velocity + omega * delta;
      current = target + (delta + tangent * dt) * decay;
      velocity = (velocity - omega * tangent * dt) * decay;
      if (Math.abs(current - target) < .5 && Math.abs(velocity) < 3) {
        current = target;
        velocity = 0;
        slideFrame = 0;
      } else slideFrame = requestAnimationFrame(tick);
      rail.scrollLeft = current;
      progress();
    };
    const move = (position: number, immediate = false) => {
      target = Math.max(0, Math.min(rail.scrollWidth - rail.clientWidth, position));
      if (immediate) {
        cancelAnimationFrame(slideFrame);
        slideFrame = 0;
        current = target;
        velocity = 0;
        rail.scrollLeft = target;
        progress();
      } else if (!slideFrame) {
        lastTime = performance.now();
        slideFrame = requestAnimationFrame(tick);
      }
    };
    const update = () => {
      if (!desktop.matches) {
        progress();
        setActive(clampIndex(Math.round(rail.scrollLeft / panelStep())));
        return;
      }
      const position = (stickyTop.current - host.getBoundingClientRect().top) / scrollStep.current;
      if (Math.abs(position - lastPosition) < .002) return;
      lastPosition = position;
      if (selected < 0 || Math.abs(position - selected) > .6) {
        selected = clampIndex(Math.round(position));
        setActive(selected);
      }
      // Small gestures reveal a hint of the next panel before committing.
      const hint = Math.max(-.12, Math.min(.12, (position - selected) * .22));
      move((selected + hint) * rail.clientWidth);
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => move(selected * rail.clientWidth), 180);
    };
    const measure = () => {
      stickyTop.current = document.querySelector("header")?.getBoundingClientRect().height || 84;
      scrollStep.current = Math.max(380, Math.min(760, (innerHeight - stickyTop.current) * .75));
      host.dataset.pinned = String(desktop.matches);
      host.style.setProperty("--journey-top", stickyTop.current + "px");
      // Comfortable gesture distance with room to read the final panel.
      host.style.setProperty("--travel", scrollStep.current * (count - 1 + .55) + "px");
      if (desktop.matches) {
        const position = (stickyTop.current - host.getBoundingClientRect().top) / scrollStep.current;
        clearTimeout(idleTimer);
        selected = clampIndex(Math.round(position));
        lastPosition = position;
        setActive(selected);
        move(selected * rail.clientWidth, true);
      } else {
        cancelAnimationFrame(slideFrame);
        slideFrame = 0;
        clearTimeout(idleTimer);
        selected = -1;
        update();
      }
    };
    measure();
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    desktop.addEventListener("change", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    // Programmatic horizontal movement must not feed back into the vertical driver.
    const onRailScroll = () => { if (!desktop.matches) onScroll(); };
    rail.addEventListener("scroll", onRailScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(slideFrame);
      clearTimeout(idleTimer);
      observer.disconnect();
      desktop.removeEventListener("change", measure);
      window.removeEventListener("scroll", onScroll);
      rail.removeEventListener("scroll", onRailScroll);
    };
  }, []);

  function go(index: number) {
    const host = scene.current!,
      rail = viewport.current!;
    const first = rail.children[0] as HTMLElement | undefined;
    const second = rail.children[1] as HTMLElement | undefined;
    const step = first && second ? second.offsetLeft - first.offsetLeft : rail.clientWidth;
    const offset = Math.max(0, Math.min(index, count - 1)) * step;
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth";
    if (host.dataset.pinned === "true")
      window.scrollTo({
        top: window.scrollY + host.getBoundingClientRect().top - stickyTop.current +
          Math.max(0, Math.min(index, count - 1)) * scrollStep.current,
        behavior,
      });
    else rail.scrollTo({ left: offset, behavior });
  }
  return (
    <div ref={scene} className="journey">
      <div className="journey-stage">
        <div className="journey-top">
          <span>Comment travaillons-nous ensemble ?</span>
          <h2>Un accompagnement qui commence par votre projet</h2>
        </div>
        <div
          className="journey-rail"
          ref={viewport}
          tabIndex={0}
          role="region"
          aria-label="Parcourir les étapes de l’accompagnement"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              go(active + (e.key === "ArrowRight" ? 1 : -1));
            }
          }}
        >
          {panels.map(({ index, title, desc, cta }, i) => (
            <article key={title} className="journey-panel">
              <div className="journey-photo">
                <Image
                  src={"/images/" + images[i]}
                  fill
                  sizes="(min-width:900px) 48vw, 90vw"
                  alt=""
                />
              </div>
              <div className="journey-copy">
                <span className="journey-index">
                  {index} / {pad(count)}
                </span>
                <h3>{title}</h3>
                <p>{desc}</p>
                {cta && (
                  <a className="cta" href="#contact">
                    Parler de votre projet <ArrowUpRight size={18} />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
        <div className="journey-foot">
          <span aria-hidden="true">
            {pad(active + 1)} / {pad(count)}
          </span>
          <div className="journey-meter" aria-hidden="true">
            <i />
          </div>
          <button
            aria-label="Étape précédente"
            disabled={!active}
            onClick={() => go(active - 1)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Étape suivante"
            disabled={active === count - 1}
            onClick={() => go(active + 1)}
          >
            <ArrowRight />
          </button>
          <a href="#apres-services">Continuer ↓</a>
        </div>
      </div>
    </div>
  );
}
