"use client";

import delivery from "@/lib/delivery-images.json";
import { useEffect, useRef } from "react";

export function FieldVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const poster = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      video.poster = delivery["/field/secao-churrasco-poster.jpg"];
      poster.disconnect();
    }, { rootMargin: "600px" });
    poster.observe(video);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const autoplay = window.matchMedia("(min-width: 761px) and (pointer: fine)");
    let visible = false;
    const sync = () => {
      if (!visible || document.hidden) video.pause();
      else if (autoplay.matches && !reducedMotion.matches) void video.play().catch(() => {});
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.25 });
    observer.observe(video);
    reducedMotion.addEventListener("change", sync);
    autoplay.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      poster.disconnect();
      observer.disconnect();
      reducedMotion.removeEventListener("change", sync);
      autoplay.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <video
      ref={videoRef}
      className="home-about-video-element"
      src="/field/secao-churrasco.mp4"
      aria-label="Vídeo de uma seção churrasco montada em loja, com produtos, acessórios e equipamentos"
      width={576}
      height={1024}
      muted
      loop
      playsInline
      controls
      preload="none"
    />
  );
}
