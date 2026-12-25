import { useEffect, useRef, useState } from "react";

const reducedMotion = () =>
  typeof window === "undefined" ||
  typeof window.matchMedia !== "function" ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Eases a displayed number towards its target, so changes are noticeable. */
export function useCountUp(target: number, duration = 600): number {
  const [value, setValue] = useState(() => (reducedMotion() ? target : 0));
  const shown = useRef(value);

  useEffect(() => {
    const from = shown.current;
    if (from === target) return;
    const length = reducedMotion() ? 0 : duration;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const t = length ? Math.min(1, (now - start) / length) : 1;
      shown.current = Math.round(from + (target - from) * (1 - (1 - t) ** 3));
      setValue(shown.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}
