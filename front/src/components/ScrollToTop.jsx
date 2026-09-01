import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

const radius = 18;
const circumference = 2 * Math.PI * radius;

/**
 * Botão flutuante que aparece depois da primeira dobra. O anel em volta
 * mostra quanto da página já foi lida.
 */
export default function ScrollToTop() {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let frame = null;

    function readScroll() {
      frame = null;

      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;

      setIsVisible(window.scrollY > 480);
      setProgress(scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0);
    }

    function handleScroll() {
      if (frame) return;
      frame = window.requestAnimationFrame(readScroll);
    }

    readScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  return (
    <button
      aria-hidden={!isVisible}
      aria-label="Back to top"
      className={`group fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full border border-slate-700 bg-slate-900/85 text-slate-300 shadow-2xl shadow-black/50 backdrop-blur transition-[opacity,transform,border-color,color] duration-300 ease-out-expo hover:border-brand hover:text-white sm:bottom-6 sm:right-6 ${
        isVisible
          ? "translate-y-0 scale-100 opacity-100"
          : "pointer-events-none translate-y-4 scale-90 opacity-0"
      }`}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      tabIndex={isVisible ? 0 : -1}
      type="button"
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full -rotate-90"
        viewBox="0 0 48 48"
      >
        <circle
          className="text-slate-800"
          cx="24"
          cy="24"
          fill="none"
          r={radius}
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <circle
          className="text-brand transition-[stroke-dashoffset] duration-150 ease-out"
          cx="24"
          cy="24"
          fill="none"
          r={radius}
          stroke="currentColor"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          strokeLinecap="round"
          strokeWidth="2.5"
        />
      </svg>

      <ArrowUp
        aria-hidden="true"
        className="relative h-4 w-4 transition-transform duration-300 ease-out-back group-hover:-translate-y-0.5"
        strokeWidth={2.8}
      />
    </button>
  );
}
