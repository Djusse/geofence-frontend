"use client";

import { useEffect, useRef, useState } from "react";

interface UseInViewOptions {
  /** Déclenchement une seule fois (défaut: true) */
  once?: boolean;
  /** Seuil de visibilité 0-1 (défaut: 0.12) */
  threshold?: number;
  /** Marge avant/après le viewport (défaut: "0px 0px -60px 0px") */
  rootMargin?: string;
}

export function useInView<T extends HTMLElement = HTMLDivElement>({
  once = true,
  threshold = 0.12,
  rootMargin = "0px 0px -60px 0px",
}: UseInViewOptions = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once, threshold, rootMargin]);

  return { ref, inView };
}
