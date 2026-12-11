import { useEffect, useRef } from "react";

/**
 * Keeps a `fixed bottom-0` bar on the bottom edge of what's on screen. iOS Safari
 * places fixed elements by its layout viewport, which can be left out of step
 * with the screen when its toolbars collapse or the keyboard closes; the bar then
 * floats partway up the page. This moves it by the difference, using the visual
 * viewport (what's actually on screen).
 */
export default function useVisualBottom<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    let frame = 0;
    const place = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const shift = Math.round(vv.offsetTop + vv.height - window.innerHeight);
        el.style.transform = shift ? `translateY(${shift}px)` : "";
      });
    };
    place();
    vv.addEventListener("resize", place);
    vv.addEventListener("scroll", place);
    window.addEventListener("scroll", place, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      vv.removeEventListener("resize", place);
      vv.removeEventListener("scroll", place);
      window.removeEventListener("scroll", place);
    };
  }, []);
  return ref;
}
