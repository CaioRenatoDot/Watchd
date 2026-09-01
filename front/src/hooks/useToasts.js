import { useCallback, useEffect, useRef, useState } from "react";

const defaultDuration = 4000;

/**
 * Fila de avisos temporários. Cada aviso some sozinho depois de um tempo,
 * e mensagens idênticas seguidas apenas reiniciam o relógio em vez de
 * empilhar a mesma frase várias vezes.
 */
export default function useToasts() {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());
  const nextIdRef = useRef(0);

  const dismiss = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }

    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (message, tone = "info", duration = defaultDuration) => {
      if (!message) return undefined;

      const id = ++nextIdRef.current;

      setToasts((current) => {
        const withoutDuplicate = current.filter((toast) => toast.message !== message);
        return [...withoutDuplicate, { id, message, tone, duration }].slice(-3);
      });

      timersRef.current.set(
        id,
        window.setTimeout(() => dismiss(id), duration)
      );

      return id;
    },
    [dismiss]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return { toasts, notify, dismiss };
}
