"use client";

import { useEffect, useRef } from "react";

/**
 * The hero's moment: a soft light on the ground that follows the pointer with a
 * short lag and shows a fine dot grid around it. It rests at a fixed spot on
 * touch screens, under reduced motion, and before hydration.
 */
export default function HeroSpotlight() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const light = ref.current;
    const root = light?.parentElement;
    if (!light || !root) return;

    const rest: [number, number] = [0.72, 0.28];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    let tx = rest[0];
    let ty = rest[1];
    let cx = tx;
    let cy = ty;
    let raf = 0;

    const set = (x: number, y: number) => {
      root.style.setProperty("--mo-x", `${(x * 100).toFixed(2)}%`);
      root.style.setProperty("--mo-y", `${(y * 100).toFixed(2)}%`);
    };

    root.style.setProperty("--mo-r", "420px");
    set(cx, cy);

    if (reduce || coarse) return;

    const tick = () => {
      raf = 0;
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      set(cx, cy);
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001) {
        raf = requestAnimationFrame(tick);
      } else {
        cx = tx;
        cy = ty;
        set(tx, ty);
      }
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      tx = (event.clientX - rect.left) / rect.width;
      ty = (event.clientY - rect.top) / rect.height;
      request();
    };
    const leave = () => {
      tx = rest[0];
      ty = rest[1];
      request();
    };

    root.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", leave);

    return () => {
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={ref} className="mo-cs__light" aria-hidden="true" />;
}
