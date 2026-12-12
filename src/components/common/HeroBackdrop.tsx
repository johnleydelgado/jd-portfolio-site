"use client";

import Image from "next/image";
import { useEffect, useRef, type RefObject } from "react";

interface HeroBackdropProps {
  /** The element the cursor is tracked across. */
  containerRef: RefObject<HTMLElement | null>;
  /** Image shown by default. */
  base?: string;
  /** Image shown inside the cursor spotlight. */
  reveal?: string;
  /** Load the base image early (use for the first screen only). */
  priority?: boolean;
  /**
   * "hero" darkens the left for the headline and fades out at the bottom.
   * "closing" darkens evenly and fades in from the section above.
   */
  variant?: "hero" | "closing";
}

/**
 * Full-bleed backdrop. A soft spotlight follows the cursor and shows the
 * second version of the same scene underneath the first one.
 * Set the CSS variable --zoom on a parent to push in on the scene.
 */
const zoomStyle = {
  transform: "scale(var(--zoom, 1))",
  transformOrigin: "72% 56%",
  willChange: "transform",
} as const;

export function HeroBackdrop({
  containerRef,
  base = "/hero/backdrop.webp",
  reveal = "/hero/backdrop-blueprint.webp",
  priority = false,
  variant = "hero",
}: HeroBackdropProps) {
  const revealRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const reveal = revealRef.current;
    if (!container || !reveal) return;
    // Touch screens have no cursor to follow.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;
    let started = false;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;

    const tick = () => {
      x += (targetX - x) * 0.16;
      y += (targetY - y) * 0.16;
      reveal.style.setProperty("--mx", `${x.toFixed(1)}px`);
      reveal.style.setProperty("--my", `${y.toFixed(1)}px`);
      const settled = Math.abs(targetX - x) < 0.3 && Math.abs(targetY - y) < 0.3;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = container.getBoundingClientRect();
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;
      if (!started) {
        started = true;
        x = targetX;
        y = targetY;
      }
      reveal.style.opacity = "1";
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      reveal.style.opacity = "0";
      started = false;
    };

    container.addEventListener("pointermove", onMove, { passive: true });
    container.addEventListener("pointerleave", onLeave);
    return () => {
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, [containerRef]);

  return (
    <div className="absolute inset-0 -z-10" aria-hidden>
      <Image
        src={base}
        alt=""
        fill
        priority={priority}
        sizes="100vw"
        className="object-cover object-[70%_58%] lg:object-[50%_58%]"
        style={zoomStyle}
      />

      {/* Scrim that keeps the copy readable */}
      {variant === "hero" ? (
        <div className="absolute inset-0 bg-[#060814]/45 lg:bg-transparent lg:bg-gradient-to-r lg:from-[#060814]/90 lg:via-[#060814]/45 lg:to-transparent" />
      ) : (
        <div className="absolute inset-0 bg-[#060814]/55" />
      )}

      <div ref={revealRef} className="hero-reveal absolute inset-0">
        <Image
          src={reveal}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[70%_58%] lg:object-[50%_58%]"
          style={zoomStyle}
        />
      </div>

      {/* Blend into the neighbouring section */}
      {variant === "hero" ? (
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
      ) : (
        <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-background to-transparent" />
      )}
    </div>
  );
}
