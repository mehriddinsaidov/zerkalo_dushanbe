"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { instagramEmbedUrl } from "@/lib/instagram";

const INSTAGRAM_ORIGIN = "https://www.instagram.com";

/**
 * Instagram's embed pages report their height with a postMessage ({ type: "MEASURE" }).
 * Each iframe is resized to fit, so no post is cut off and there is no empty space.
 */
export function InstagramGrid({ posts, title }: { posts: readonly string[]; title: string }) {
  const grid = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== INSTAGRAM_ORIGIN || typeof event.data !== "string") return;
      let data: { type?: string; details?: { height?: number } };
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      const height = data.details?.height;
      if (data.type !== "MEASURE" || typeof height !== "number" || height <= 0) return;
      for (const frame of grid.current?.querySelectorAll("iframe") ?? []) {
        if (frame.contentWindow === event.source) frame.style.height = `${Math.ceil(height)}px`;
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <ul ref={grid} className="columns-1 gap-5 sm:columns-2 lg:columns-3">
      {posts.map((path, i) => (
        <li
          key={path}
          style={{ "--i": i % 3 } as CSSProperties}
          className="reveal mb-5 break-inside-avoid overflow-hidden rounded-3xl border border-line bg-white shadow-[0_20px_50px_-35px_rgba(29,42,58,0.4)] transition-shadow duration-500 hover:shadow-[0_28px_60px_-30px_rgba(138,116,20,0.45)]"
        >
          <iframe
            src={instagramEmbedUrl(path)}
            title={`${title} ${i + 1}`}
            loading="lazy"
            scrolling="no"
            allow="encrypted-media; picture-in-picture; fullscreen"
            className="skeleton block h-[540px] w-full border-0"
          />
        </li>
      ))}
    </ul>
  );
}
