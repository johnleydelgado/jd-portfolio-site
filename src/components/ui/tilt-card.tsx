"use client";

import { useEffect, useRef, type ComponentProps, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

interface TiltCardProps extends ComponentProps<"div"> {
  /** Largest tilt in degrees, reached at the card's edges. */
  maxTilt?: number;
}

/**
 * A card that leans toward the mouse in 3D. Touch input is ignored, and the
 * tilt is switched off in CSS for people who prefer reduced motion.
 */
export function TiltCard({ maxTilt = 4, className, children, ...props }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const card = ref.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      card.dataset.tilting = "true";
      card.style.setProperty("--rx", `${((0.5 - py) * 2 * maxTilt).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${((px - 0.5) * 2 * maxTilt).toFixed(2)}deg`);
      card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    });
  };

  const handleLeave = () => {
    const card = ref.current;
    if (!card) return;
    cancelAnimationFrame(frame.current);
    card.dataset.tilting = "false";
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      ref={ref}
      className={cn("tilt-card", className)}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...props}
    >
      {children}
      <span className="tilt-glare" aria-hidden />
    </div>
  );
}
