import { useEffect, useRef, useState } from "react";

/**
 * Observa um elemento e avisa quando ele entra na viewport.
 * Usado para revelar seções conforme o usuário rola a página.
 *
 * Quando o IntersectionObserver não existe (ou o usuário pediu menos
 * movimento), o elemento já nasce visível para nunca sumir do conteúdo.
 */
export default function useInView({
  once = true,
  rootMargin = "0px 0px -12% 0px",
  threshold = 0.15,
} = {}) {
  const elementRef = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = elementRef.current;

    if (!element) return undefined;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          if (once) observer.unobserve(entry.target);
          return;
        }

        if (!once) setIsInView(false);
      },
      { rootMargin, threshold }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [once, rootMargin, threshold]);

  return [elementRef, isInView];
}
