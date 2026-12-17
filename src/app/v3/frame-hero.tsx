"use client";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";
import c from "@/data/content.json";

export default function FrameHero() {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: host,
    offset: ["start start", "end end"],
  });
  // Lenis already eases the scroll, so a second spring only adds lag.
  const progress = scrollYProgress;
  const [chapter, setChapter] = useState(0);
  useEffect(() => {
    function select(value: number) {
      setChapter(reduced ? 0 : value < 0.285 ? 0 : value < 0.67 ? 1 : 2);
    }
    select(progress.get());
    return progress.on("change", select);
  }, [progress, reduced]);
  const fade = useTransform(progress, [0, 0.88, 1], [1, 1, 0]);
  const lift = useTransform(progress, [0, 0.3], [0, -50]);

  useEffect(() => {
    if (reduced || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d", { alpha: false });
    if (!ctx) return;
    const last = 119;
    const KEEP = 20; // decoded frames held either side of the playhead
    const MAX_PENDING = 6;
    const frames = new Map<number, HTMLImageElement>();
    const pending = new Set<number>();
    const failed = new Set<number>();
    let active = true,
      visible = false,
      raf = 0;
    let position = 0,
      direction = 1,
      previousPaint = "";

    function schedule() {
      if (active && visible && !raf) raf = requestAnimationFrame(render);
    }
    function request(index: number) {
      if (
        index < 0 ||
        index > last ||
        frames.has(index) ||
        pending.has(index) ||
        failed.has(index) ||
        pending.size >= MAX_PENDING
      )
        return;
      pending.add(index);
      const image = new Image();
      image.decoding = "async";
      image.src =
        "/video/hero-frames/frame-" +
        String(index + 1).padStart(3, "0") +
        ".webp";
      image
        .decode()
        .then(() => {
          if (active && Math.abs(index - position) <= KEEP)
            frames.set(index, image);
        })
        .catch(() => failed.add(index))
        .finally(() => {
          pending.delete(index);
          schedule();
        });
    }
    function draw(index: number, alpha: number) {
      const image = frames.get(index)!;
      const scale = Math.max(cv.width / image.width, cv.height / image.height);
      const w = image.width * scale,
        h = image.height * scale;
      ctx!.globalAlpha = alpha;
      ctx!.drawImage(image, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
    }
    function render() {
      raf = 0;
      const lower = Math.floor(position),
        upper = Math.ceil(position);
      request(lower);
      request(upper);
      for (let ahead = 1; ahead <= 12; ahead++)
        request(Math.round(position) + ahead * direction);
      for (let behind = 1; behind <= 4; behind++)
        request(Math.round(position) - behind * direction);
      for (const key of frames.keys())
        if (Math.abs(key - position) > KEEP) frames.delete(key);
      if (!frames.size) return;
      const base = frames.has(lower)
        ? lower
        : [...frames.keys()].reduce((a, b) =>
            Math.abs(a - position) < Math.abs(b - position) ? a : b,
          );
      const blend = base === lower && frames.has(upper) ? position - lower : 0;
      const signature = base + "/" + blend.toFixed(3);
      if (signature === previousPaint) return;
      draw(base, 1);
      if (blend > 0) draw(upper, blend);
      ctx!.globalAlpha = 1;
      previousPaint = signature;
    }
    let settleTimer: ReturnType<typeof setTimeout>;
    function update(value: number) {
      const next = Math.min(last, Math.max(0, (value / 0.88) * last));
      if (next !== position) direction = next > position ? 1 : -1;
      position = next;
      schedule();
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        position = Math.round(position);
        schedule();
      }, 100);
    }
    const unsubscribe = progress.on("change", update);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) update(progress.get());
    });
    intersection.observe(cv);
    const observer = new ResizeObserver(() => {
      const rect = cv.getBoundingClientRect();
      const density = Math.min(
        devicePixelRatio,
        1.5,
        Math.max(1, 1600 / rect.width),
      );
      cv.width = Math.round(rect.width * density);
      cv.height = Math.round(rect.height * density);
      previousPaint = "";
      schedule();
    });
    observer.observe(cv);
    return () => {
      active = false;
      clearTimeout(settleTimer);
      unsubscribe();
      cancelAnimationFrame(raf);
      intersection.disconnect();
      observer.disconnect();
      frames.clear();
    };
  }, [reduced, progress]);

  return (
    <div ref={host} className="v3-sequence">
      <motion.section
        className="v3-screen"
        style={reduced ? undefined : { opacity: fade }}
      >
        <canvas ref={canvas} className="v3-canvas" aria-hidden="true" />
        <div className="v3-black" />
        <div className="v3-grid" aria-hidden="true" />
        <div className="v3-stage wrap">
          <motion.div
            className="v3-opening"
            hidden={chapter !== 0}
            style={reduced ? undefined : { y: lift }}
          >
            <div className="eyebrow">France — Méditerranée</div>
            <h1>
              Entreprenez en <em>Méditerranée.</em>
            </h1>
            <p>Avec un réseau qui ouvre les bonnes portes.</p>
            <a className="cta" href="#contact">
              Parler de votre projet ↗
            </a>
          </motion.div>
          <motion.div className="v3-chapter" hidden={chapter !== 1}>
            <span>01 / Une nouvelle perspective</span>
            <h2>Une passerelle entre la France et la Méditerranée</h2>
          </motion.div>
          <motion.div className="v3-chapter" hidden={chapter !== 2}>
            <span>02 / Ouvrir les bonnes portes</span>
            <h2>
              Votre projet.
              <br />
              Les bonnes connexions.
            </h2>
            <p>{c.hero}</p>
          </motion.div>
        </div>
        <div className="v3-bottom wrap">
          <span>AGORA INVEST MÉDITERRANÉE</span>
          <a href="#association">Explorer ↓</a>
          <span>Défilez pour avancer</span>
        </div>
      </motion.section>
    </div>
  );
}
