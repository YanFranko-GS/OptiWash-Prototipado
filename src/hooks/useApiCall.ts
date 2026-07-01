import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { ow } from '../utils/ow';
import { playSound } from '../utils/sound';

interface UseApiCallOptions<T> {
  minMs?: number;
  loadingMsg?: string;
  successMsg?: string;
  errorMsg?: string;
  onSuccess?: (result: T) => void;
}

export function useApiCall<T = void>() {
  const [loading, setLoading] = useState(false);

  const run = useCallback(
    async (action: () => T, opts: UseApiCallOptions<T> = {}): Promise<T | undefined> => {
      const { minMs = 650, loadingMsg, successMsg, errorMsg, onSuccess } = opts;
      setLoading(true);

      const promise: Promise<T> = new Promise((resolve, reject) => {
        setTimeout(() => {
          try { resolve(action()); }
          catch (err) { reject(err); }
        }, minMs);
      });

      let loadingId: string | number | undefined;
      if (loadingMsg) loadingId = toast.loading(loadingMsg);

      try {
        const result = await promise;
        if (loadingId != null) toast.dismiss(loadingId);
        if (successMsg) { ow.success(successMsg, { silent: true }); playSound('success').catch(() => {}); }
        onSuccess?.(result);
        return result;
      } catch {
        if (loadingId != null) toast.dismiss(loadingId);
        if (errorMsg || successMsg) { ow.error(errorMsg ?? 'Algo salió mal. Intenta de nuevo.', { silent: true }); playSound('error').catch(() => {}); }
        return undefined;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { run, loading };
}
