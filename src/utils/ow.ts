/**
 * `ow` — wrapper de notificaciones de OptiWash.
 *
 * Reemplaza directamente a `toast` de sonner con la misma API:
 *   ow.success('Texto', { description: '...', variant: 'reservation' })
 *   ow.error('Error')
 *   ow.promise(fn, { loading: '...', success: '...', error: '...' })
 *
 * Añade automáticamente:
 *  • Sonido sintetizado por tipo
 *  • Componente visual personalizado con el diseño OptiWash
 *  • Detección inteligente de `variant` según el contenido del título
 */

import React from 'react';
import { toast } from 'sonner';
import { OWToast, type ToastVariant } from '../components/OWToast';
import { playSound } from './sound';

interface OWOptions {
  description?: string;
  variant?: ToastVariant;
  duration?: number;
  /** Si es false no reproduce sonido (útil en promise) */
  silent?: boolean;
}

// Detecta la variante apropiada a partir del título si no se especifica
function autoVariant(title: string, fallback: ToastVariant): ToastVariant {
  const t = title.toLowerCase();
  if (t.includes('cupon') || t.includes('cupón') || t.includes('descuento') || t.includes('ahorra')) return 'coupon';
  if (t.includes('reserva') && (t.includes('confirm') || t.includes('lista'))) return 'reservation';
  if (t.includes('check-in') || t.includes('checkin')) return 'checkin';
  if (t.includes('pago') || t.includes('tarjeta') || t.includes('yape') || t.includes('plin')) return 'payment';
  if (t.includes('reseña') || t.includes('calificaci')) return 'review';
  if (t.includes('vehículo') || t.includes('auto') || t.includes('placa')) return 'vehicle';
  if (t.includes('referido') || t.includes('código') && t.includes('copiado')) return 'referral';
  if (t.includes('copiado') || t.includes('portapapeles')) return 'copy';
  return fallback;
}

const DURATION = 3800;

function show(
  title: string,
  { description, variant, duration, silent }: OWOptions,
  soundType: Parameters<typeof playSound>[0],
  finalVariant: ToastVariant,
) {
  if (!silent) playSound(soundType).catch(() => {});
  const resolvedVariant = variant ?? autoVariant(title, finalVariant);
  return toast.custom(
    () => React.createElement(OWToast, { title, description, variant: resolvedVariant }),
    { duration: duration ?? DURATION }
  );
}

export const ow = {
  success(title: string, opts: OWOptions = {}) {
    return show(title, opts, 'success', 'success');
  },
  error(title: string, opts: OWOptions = {}) {
    return show(title, opts, 'error', 'error');
  },
  info(title: string, opts: OWOptions = {}) {
    return show(title, opts, 'info', 'info');
  },
  warning(title: string, opts: OWOptions = {}) {
    return show(title, opts, 'warning', 'warning');
  },
  coupon(title: string, opts: OWOptions = {}) {
    return show(title, opts, 'coupon', 'coupon');
  },
  reservation(title: string, opts: OWOptions = {}) {
    return show(title, opts, 'success', 'reservation');
  },
  checkin(title: string, opts: OWOptions = {}) {
    return show(title, opts, 'success', 'checkin');
  },
  payment(title: string, opts: OWOptions = {}) {
    return show(title, opts, 'success', 'payment');
  },

  /** Compatible con toast.promise: el loading usa toast normal, success/error usan ow  */
  async promise<T>(
    fn: Promise<T> | (() => Promise<T>),
    messages: { loading: string; success: string; error?: string },
  ): Promise<T> {
    const promise = typeof fn === 'function' ? fn() : fn;
    const id = toast.loading(messages.loading);
    try {
      const result = await promise;
      toast.dismiss(id);
      ow.success(messages.success, { silent: true });
      playSound('success').catch(() => {});
      return result;
    } catch (err) {
      toast.dismiss(id);
      ow.error(messages.error ?? 'Algo salió mal. Intenta de nuevo.', { silent: true });
      playSound('error').catch(() => {});
      throw err;
    }
  },

  dismiss: toast.dismiss.bind(toast),
  loading: toast.loading.bind(toast),
};
