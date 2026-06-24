import { useState, useEffect } from 'react';

/**
 * Devuelve { loading: true } durante `ms` milisegundos tras el primer render,
 * luego { loading: false }. Simula la latencia de carga inicial de una página
 * con datos reales de backend.
 *
 * Uso:
 *   const { loading } = usePageLoad(700);
 *   if (loading) return <SkeletonPage />;
 */
export function usePageLoad(ms = 700): { loading: boolean } {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return { loading };
}
