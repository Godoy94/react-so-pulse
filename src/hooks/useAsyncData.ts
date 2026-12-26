import { useCallback, useEffect, useState } from "react";

export type AsyncStatus = "loading" | "success" | "error";

/** Carrega dados assíncronos a partir de uma chave serializada, com cancelamento e nova tentativa. */
export function useAsyncData<T>(loader: (signal: AbortSignal) => Promise<T>, key: string) {
  const [state, setState] = useState<{ status: AsyncStatus; data: T | null; error: string }>({
    status: "loading",
    data: null,
    error: "",
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setState((s) => ({ ...s, status: "loading", error: "" }));
      loader(controller.signal)
        .then((data) => {
          if (!controller.signal.aborted) setState({ status: "success", data, error: "" });
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted) return;
          setState({ status: "error", data: null, error: err instanceof Error ? err.message : "Erro inesperado." });
        });
    }, 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  return { ...state, retry };
}
