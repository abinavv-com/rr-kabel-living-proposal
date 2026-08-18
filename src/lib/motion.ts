import { useEffect, useRef, useState } from "react";

/**
 * Motion primitives for "the drawn line".
 *
 * Two rules hold everywhere:
 *  - Reduced motion is honoured in JS, not just CSS: hooks report "already revealed"
 *    so nothing depends on an observer that will never usefully fire.
 *  - Nothing observes scroll except one rAF-throttled listener, because this is
 *    delivered by QR and runs on phones.
 */

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Reveals an element once, when it first enters the viewport.
 * Returns a ref plus the `data-shown` value the CSS classes key off.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(options?: {
  threshold?: number;
  rootMargin?: string;
}) {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (shown) return;
    const node = ref.current;
    if (!node) return;

    // No IntersectionObserver (jsdom, very old engines): show immediately rather
    // than leaving content permanently invisible.
    if (typeof IntersectionObserver !== "function") {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      {
        threshold: options?.threshold ?? 0.15,
        rootMargin: options?.rootMargin ?? "0px 0px -8% 0px",
      },
    );
    observer.observe(node);

    // Safety net: content must never stay invisible because an observer was throttled,
    // never fired, or the page was captured/printed without scrolling. A hidden
    // proposal is a far worse failure than an unanimated one.
    const failsafe = window.setTimeout(() => setShown(true), 2500);

    return () => {
      observer.disconnect();
      window.clearTimeout(failsafe);
    };
  }, [shown, options?.threshold, options?.rootMargin]);

  return { ref, shown };
}

/**
 * Whole-document scroll progress, 0 → 1. Drives the spine being drawn.
 * One passive listener, coalesced to a single rAF per frame.
 */
export function useScrollProgress(): number {
  const [progress, setProgress] = useState(() => (prefersReducedMotion() ? 1 : 0));

  useEffect(() => {
    if (prefersReducedMotion()) {
      setProgress(1);
      return;
    }

    let frame = 0;
    const measure = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable <= 0 ? 1 : Math.min(1, Math.max(0, window.scrollY / scrollable)));
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return progress;
}

/** Staggered `--reveal-delay`, capped so a long list never stalls at the end. */
export function stagger(index: number, step = 90, max = 540): React.CSSProperties {
  return { "--reveal-delay": `${Math.min(index * step, max)}ms` } as React.CSSProperties;
}
