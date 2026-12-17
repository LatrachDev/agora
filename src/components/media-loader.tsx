"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";

type Phase = "loading" | "leaving" | "done";

const MIN_MS = 900; // long enough for the logo animation to read
const SKIP_MS = 3500;
// Slow connections: show the page once the budget (measured from navigation
// start) is spent and keep fetching quietly, so the hero still finds its
// frames in the HTTP cache.
const MAX_MS = 8000;
const FRAME_COUNT = 120;
const WORKERS = 8;

export default function MediaLoader() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [canSkip, setCanSkip] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const label = useRef<HTMLElement>(null);
  const reveal = useRef<() => void>(() => {});

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden";

    const controller = new AbortController();
    const started = performance.now();
    // Approximate transfer sizes (KB) so the bar moves in proportion to bytes.
    const tasks: { weight: number; done: number }[] = [];
    let total = 0;
    let finished = false;
    let revealed = false;
    let shown = 0;
    let raf = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];

    function track(weight: number) {
      const task = { weight, done: 0 };
      tasks.push(task);
      total += weight;
      return task;
    }
    function progress() {
      if (!total) return 0;
      let sum = 0;
      for (const t of tasks) sum += t.weight * t.done;
      return sum / total;
    }

    function show() {
      if (revealed) return;
      revealed = true;
      cancelAnimationFrame(raf);
      body.style.overflow = previousOverflow;
      if (bar.current) bar.current.style.transform = "scaleX(1)";
      if (label.current) label.current.textContent = "100";
      // Releasing the boot flag starts the hero entrance while the curtain lifts.
      root.removeAttribute("data-booting");
      setPhase("leaving");
      timers.push(setTimeout(() => setPhase("done"), 1500));
      timers.push(setTimeout(() => root.removeAttribute("data-intro"), 2800));
    }
    reveal.current = show;

    function tick(now: number) {
      const target = finished ? 1 : Math.min(progress(), 0.99);
      shown += (target - shown) * 0.14;
      if (target - shown < 0.0008) shown = target;
      if (bar.current) bar.current.style.transform = "scaleX(" + shown + ")";
      if (label.current) label.current.textContent = String(Math.round(shown * 100));
      if (finished && shown >= 1 && now - started >= MIN_MS) return show();
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    timers.push(setTimeout(() => setCanSkip(true), SKIP_MS));
    timers.push(setTimeout(show, Math.max(2000, MAX_MS - performance.now())));

    async function images() {
      const list = Array.from(document.images);
      await Promise.all(
        list.map((image) => {
          const task = track(150);
          image.loading = "eager";
          const complete = () => void (task.done = 1);
          if (image.complete && image.naturalWidth) return complete();
          return image.decode().then(complete, complete);
        }),
      );
    }

    async function videos() {
      const list = Array.from(
        document.querySelectorAll<HTMLVideoElement>("video[src]"),
      );
      await Promise.all(
        list.map(async (video) => {
          const task = track(8500);
          try {
            const response = await fetch(video.src, {
              signal: controller.signal,
            });
            if (!response.ok || !response.body) return;
            const size = Number(response.headers.get("content-length")) || 0;
            const reader = response.body.getReader();
            const chunks: BlobPart[] = [];
            let received = 0;
            for (;;) {
              const { done, value } = await reader.read();
              if (done) break;
              chunks.push(value as BlobPart);
              received += value.length;
              if (size) task.done = Math.min(0.98, received / size);
            }
            // Playing from memory means the film never stalls once it is on screen.
            const type = response.headers.get("content-type") || "video/mp4";
            if (!revealed)
              video.src = URL.createObjectURL(new Blob(chunks, { type }));
          } catch {
            /* A failed asset must not block the page. */
          } finally {
            task.done = 1;
          }
        }),
      );
    }

    async function frames() {
      if (!document.querySelector(".v3-sequence")) return;
      const queue = Array.from(
        { length: FRAME_COUNT },
        (_, i) => "/video/hero-frames/frame-" + String(i + 1).padStart(3, "0") + ".webp",
      );
      async function worker() {
        while (queue.length && !controller.signal.aborted) {
          const url = queue.shift()!;
          const task = track(95);
          try {
            const response = await fetch(url, { signal: controller.signal });
            if (response.ok) await response.blob();
          } catch {
            /* A failed frame is requested again on demand by the hero. */
          }
          task.done = 1;
        }
      }
      await Promise.all(Array.from({ length: WORKERS }, worker));
    }

    // Wait one frame so lazily rendered images are in the DOM and measured.
    const start = requestAnimationFrame(() => {
      // Images first (they paint the page), then the hero frames in playback
      // order alongside the film.
      images()
        .then(() => Promise.all([frames(), videos()]))
        .then(() => {
          finished = true;
        });
    });

    return () => {
      cancelAnimationFrame(start);
      cancelAnimationFrame(raf);
      controller.abort();
      timers.forEach(clearTimeout);
      body.style.overflow = previousOverflow;
    };
  }, []);

  if (phase === "done") return null;
  return (
    <div
      className="media-loader"
      data-phase={phase}
      role="status"
      aria-live="polite"
    >
      <div className="ml-center">
        <div className="ml-logo">
          <Image
            src="/logo/agora-inverst-logo-h-white.png"
            width={3970}
            height={1062}
            sizes="(max-width: 760px) 240px, 340px"
            alt="Agora Invest Méditerranée"
            preload
          />
        </div>
        <div className="ml-track" aria-hidden="true">
          <i ref={bar} />
        </div>
        <div className="ml-meta">
          <span>Chargement de l’expérience</span>
          <b>
            <span ref={label}>0</span>%
          </b>
        </div>
        {canSkip && phase === "loading" && (
          <button
            type="button"
            className="ml-skip"
            onClick={() => reveal.current()}
          >
            Afficher la page
          </button>
        )}
      </div>
    </div>
  );
}
