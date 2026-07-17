/**
 * Utilidad para generar URLs válidas para códigos QR.
 *
 * Los escáneres de QR (cámara del teléfono, Google Lens, etc.) solo abren
 * automáticamente el navegador si el valor del QR comienza con `http://` o
 * `https://`. Si contiene texto plano, el escáner solo muestra "Copiar texto".
 *
 * Esta utilidad construye URLs absolutas que apuntan a la app (sea localhost
 * o producción en Vercel) con los datos codificados como query params, y una
 * ruta `/qr` que los procesa y redirige internamente.
 */

/**
 * Retorna la URL base de la aplicación (sin slash final).
 * Funciona tanto en localhost como en Vercel / producción.
 */
export function getAppBaseUrl(): string {
  return window.location.origin;
}

/**
 * Genera una URL de check-in que, al escanearla, abre la app directamente.
 * Ejemplo: https://optiwash.vercel.app/qr?type=checkin&id=r1&date=2026-07-17&time=14:30
 */
export function buildCheckinQrUrl(reservationId: string, date: string, time: string): string {
  const base = getAppBaseUrl();
  const params = new URLSearchParams({
    type: 'checkin',
    id: reservationId,
    date,
    time,
  });
  return `${base}/qr?${params.toString()}`;
}

/**
 * Genera una URL de pago wallet (Yape/Plin) para el QR.
 * Ejemplo: https://optiwash.vercel.app/qr?type=payment&method=yape&phone=987654321&amount=45.00&ref=1-1721234567
 */
export function buildWalletQrUrl(
  method: 'yape' | 'plin',
  businessPhone: string,
  amount: number,
  ref: string,
): string {
  const base = getAppBaseUrl();
  const params = new URLSearchParams({
    type: 'payment',
    method,
    phone: businessPhone.replace(/\D/g, ''),
    amount: amount.toFixed(2),
    ref,
  });
  return `${base}/qr?${params.toString()}`;
}

/**
 * Genera una URL directa a un carwash (para compartir o imprimir).
 * Ejemplo: https://optiwash.vercel.app/qr?type=business&id=b1
 */
export function buildBusinessQrUrl(businessId: string): string {
  const base = getAppBaseUrl();
  const params = new URLSearchParams({
    type: 'business',
    id: businessId,
  });
  return `${base}/qr?${params.toString()}`;
}
