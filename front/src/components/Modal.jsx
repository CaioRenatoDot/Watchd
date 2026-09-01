import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

export default function Modal({ children, onClose, title }) {
  const [isVisible, setIsVisible] = useState(false);
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  // Entrada em dois frames: monta escondido e anima no frame seguinte.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setIsVisible(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Trava a rolagem do fundo sem deixar a página "pular" pela barra sumindo.
  useEffect(() => {
    const { body } = document;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
    };
  }, []);

  // Foco preso dentro do diálogo e devolvido a quem abriu ao fechar.
  useEffect(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    dialogRef.current
      ?.querySelector(focusableSelector)
      ?.focus({ preventScroll: true });

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = Array.from(
        dialogRef.current?.querySelectorAll(focusableSelector) || []
      ).filter((element) => element.offsetParent !== null);

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
        return;
      }

      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm transition-opacity duration-300 ease-out ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
      onClick={(event) => {
        event.stopPropagation();
        onClose();
      }}
      role="presentation"
    >
      <div
        aria-label={title}
        aria-modal="true"
        className={`max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded border border-slate-700 bg-slate-900 shadow-2xl shadow-black/50 transition-[opacity,transform] duration-300 ease-out-expo ${
          isVisible ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-[0.97] opacity-0"
        }`}
        onClick={(event) => event.stopPropagation()}
        ref={dialogRef}
        role="dialog"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-6 py-5 backdrop-blur">
          <h2 className="truncate text-2xl font-black text-white">{title}</h2>
          <button
            aria-label="Close"
            className="grid h-10 w-10 flex-none place-items-center rounded-full text-slate-400 transition duration-200 ease-out-back hover:rotate-90 hover:bg-slate-800 hover:text-white"
            onClick={(event) => {
              event.stopPropagation();
              onClose();
            }}
            type="button"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6 sm:p-8">{children}</div>
      </div>
    </div>
  );
}
