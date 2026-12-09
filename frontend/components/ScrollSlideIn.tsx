"use client";

import { useEffect, useRef, useState } from "react";

interface ScrollSlideInProps {
  direction: "left" | "right";
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

export function ScrollSlideIn({
  direction,
  children,
  className = "",
  delayMs = 0,
}: ScrollSlideInProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform =
    direction === "left" ? "-translate-x-12 opacity-0" : "translate-x-12 opacity-0";

  return (
    <div
      ref={ref}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? "translate-x-0 opacity-100" : hiddenTransform
      } ${className}`}
    >
      {children}
    </div>
  );
}
