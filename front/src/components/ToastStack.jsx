import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

const toneStyles = {
  success: {
    icon: CheckCircle2,
    className: "border-brand/50 bg-[#0f1b12] text-brand-soft",
    bar: "bg-brand",
  },
  error: {
    icon: AlertTriangle,
    className: "border-red-800/70 bg-[#1c1012] text-red-200",
    bar: "bg-red-500",
  },
  info: {
    icon: Info,
    className: "border-slate-700 bg-slate-900 text-slate-200",
    bar: "bg-slate-500",
  },
};

/**
 * Pilha de avisos no canto da tela. Cada item desliza da direita e mostra
 * uma barra que encolhe até o tempo acabar.
 */
export default function ToastStack({ onDismiss, toasts }) {
  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-80"
    >
      {toasts.map((toast) => {
        const tone = toneStyles[toast.tone] || toneStyles.info;
        const ToneIcon = tone.icon;

        return (
          <div
            className={`animate-toast-in pointer-events-auto relative w-full overflow-hidden rounded-lg border px-4 py-3 pr-10 shadow-2xl shadow-black/50 backdrop-blur ${tone.className}`}
            key={toast.id}
            role="status"
          >
            <div className="flex items-start gap-2.5">
              <ToneIcon aria-hidden="true" className="mt-0.5 h-4 w-4 flex-none" strokeWidth={2.4} />
              <p className="text-sm font-bold leading-5">{toast.message}</p>
            </div>

            <button
              aria-label="Dismiss notification"
              className="absolute right-2 top-2.5 grid h-6 w-6 place-items-center rounded-full text-current opacity-50 transition hover:bg-white/10 hover:opacity-100"
              onClick={() => onDismiss(toast.id)}
              type="button"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2.6} />
            </button>

            <span
              aria-hidden="true"
              className={`absolute inset-x-0 bottom-0 h-0.5 origin-left ${tone.bar}`}
              style={{ animation: `toast-timer ${toast.duration}ms linear forwards` }}
            />
          </div>
        );
      })}
    </div>
  );
}
