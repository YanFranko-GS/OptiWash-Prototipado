import { useState, useCallback } from 'react';
import { toast } from 'sonner';

interface UseApiCallOptions<T> {
  /** Tiempo mínimo de simulación en ms (default 600) */
  minMs?: number;
  /** Texto del toast mientras carga */
  loadingMsg?: string;
  /** Texto del toast al tener éxito */
  successMsg?: string;
  /** Texto del toast si falla */
  errorMsg?: string;
  /** Callback si tiene éxito */
  onSuccess?: (result: T) => void;
}

/**
 * Envuelve cualquier acción síncrona del store con:
 * - Un delay mínimo configurable (simula latencia de red)
 * - toast.promise que muestra "Guardando… / ✓ Guardado / ✗ Error"
 * - Estado `loading` para deshabilitar botones mientras corre
 *
 * Uso:
 *   const { run, loading } = useApiCall<void>();
 *   await run(() => updateUser(id, data), { loadingMsg: 'Guardando…', successMsg: 'Perfil actualizado' });
 */
export function useApiCall<T = void>() {
  const [loading, setLoading] = useState(false);

  const run = useCallback(
    async (
      action: () => T,
      opts: UseApiCallOptions<T> = {}
    ): Promise<T | undefined> => {
      const { minMs = 650, loadingMsg, successMsg, errorMsg, onSuccess } = opts;

      setLoading(true);

      const promise: Promise<T> = new Promise((resolve, reject) => {
        setTimeout(() => {
          try {
            const result = action();
            resolve(result);
          } catch (err) {
            reject(err);
          }
        }, minMs);
      });

      if (loadingMsg || successMsg) {
        await toast.promise(promise, {
          loading: loadingMsg ?? 'Procesando…',
          success: successMsg ?? 'Listo',
          error: errorMsg ?? 'Algo salió mal. Intenta de nuevo.',
        });
      }

      try {
        const result = await promise;
        onSuccess?.(result);
        return result;
      } catch {
        return undefined;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { run, loading };
}
