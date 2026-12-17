"use client";
import { useEffect, useRef } from "react";
export default function BackgroundFilm() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current!;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function sync() {
      if (visible && !preference.matches && !document.hidden) {
        void video.play().catch(() => {});
      } else video.pause();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    preference.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, []);
  return (
    <video
      ref={ref}
      className="v2-film"
      src="/video/bg-video.mp4"
      preload="metadata"
      muted
      loop
      playsInline
      disablePictureInPicture
      aria-hidden="true"
    />
  );
}
