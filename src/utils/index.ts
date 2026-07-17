import type React from 'react';
import type { WeeklySchedule, CardBrand } from '../types';

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function calcDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)} km`;
}

export function formatCurrency(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export function isBusinessOpen(schedule: WeeklySchedule[]): boolean {
  const now = new Date();
  const dayName = DAY_NAMES[now.getDay()];
  const slot = schedule.find(s => s.day === dayName);
  if (!slot || slot.closed) return false;
  const cur = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  return cur >= slot.open && cur <= slot.close;
}

export function getCloseTime(schedule: WeeklySchedule[]): string {
  const now = new Date();
  const dayName = DAY_NAMES[now.getDay()];
  const slot = schedule.find(s => s.day === dayName);
  return slot && !slot.closed ? slot.close : '';
}

export function generateTimeSlots(open: string, close: string, duration: number): string[] {
  const slots: string[] = [];
  const [oh, om] = open.split(':').map(Number);
  const [ch, cm] = close.split(':').map(Number);
  let cur = oh * 60 + om;
  const end = ch * 60 + cm - duration;
  while (cur <= end) {
    slots.push(`${String(Math.floor(cur / 60)).padStart(2,'0')}:${String(cur % 60).padStart(2,'0')}`);
    cur += 30;
  }
  return slots;
}

export function formatCountdown(expiresAt: string): string {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return '00:00:00';
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

export function downloadCSV(data: Record<string, unknown>[], filename: string) {
  if (!data.length) return;
  const headers = Object.keys(data[0]);
  const rows = data.map(row => headers.map(h => JSON.stringify(row[h] ?? '')).join(','));
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `${filename}.csv`; a.click();
  URL.revokeObjectURL(url);
}

import type { NotificationItem } from '../types';

export function getMockNotifications(role: 'customer' | 'business' | 'admin'): NotificationItem[] {
  if (role === 'business') {
    return [
      { id: 'n1', title: 'Nueva reserva confirmada', message: 'Maria Lopez reservo Lavado Completo para hoy a las 11:00.', time: 'Hace 5 min', read: false, icon: 'reservation' },
      { id: 'n2', title: 'Nueva reseña recibida', message: 'Un cliente dejo una reseña de 5 estrellas. Respondele para mejorar tu reputacion.', time: 'Hace 2 horas', read: false, icon: 'review' },
      { id: 'n3', title: 'Promocion por vencer', message: 'Tu promo "Combo Lavado + Cera" vence en 12 dias.', time: 'Hace 1 dia', read: true, icon: 'promo' },
      { id: 'n4', title: 'Resumen semanal disponible', message: 'Tu reporte de la ultima semana ya esta listo en Analytics.', time: 'Hace 2 dias', read: true, icon: 'report' },
    ];
  }
  if (role === 'admin') {
    return [
      { id: 'n1', title: 'Nuevo negocio pendiente', message: 'EcoWash Express Surco espera aprobacion.', time: 'Hace 10 min', read: false, icon: 'business' },
      { id: 'n2', title: 'Reseña reportada', message: 'Un negocio reporto un comentario para revision.', time: 'Hace 1 hora', read: false, icon: 'report' },
      { id: 'n3', title: 'Pico de reservas detectado', message: 'Las reservas completadas subieron 8.2% esta semana.', time: 'Hace 1 dia', read: true, icon: 'report' },
    ];
  }
  return [
    { id: 'n1', title: 'Tu reserva esta confirmada', message: 'Flash Wash Miraflores te espera hoy a las 14:30.', time: 'Hace 30 min', read: false, icon: 'reservation' },
    { id: 'n2', title: 'Oferta flash disponible', message: '35% OFF en Lavado Premium + Encerado por tiempo limitado.', time: 'Hace 2 horas', read: false, icon: 'flash' },
    { id: 'n3', title: 'Bienvenido a CleanSpot', message: 'Explora los carwash mejor calificados cerca de ti.', time: 'Hace 1 dia', read: true, icon: 'business' },
  ];
}

/** Da formato "+51 987 654 321" a un celular peruano de 9 dígitos. */
export function formatPeruPhone(digits: string): string {
  const d = digits.replace(/\D/g, '').slice(0, 9);
  if (d.length < 9) return digits;
  return `+51 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
}

// ─── Fechas: formato amigable en español ────────────────────────────────────

/** "Hoy, 21 jun" / "Mañana, 22 jun" / "vie, 25 jun" — fecha amigable en español para mostrar al usuario. */
export function formatDateLabel(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  if (dateStr === today) return `Hoy, ${d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })}`;
  if (dateStr === tomorrow) return `Mañana, ${d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })}`;
  return d.toLocaleDateString('es-PE', { weekday: 'short', day: '2-digit', month: 'short' });
}

/** "21 de junio de 2026" — fecha larga en español, para comprobantes y documentos formales. */
export function formatLongDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** "Hace 3 días" / "Hace 2 semanas" / "Hace 4 meses" — tiempo relativo en español a partir de una fecha real. */
export function formatRelativeTime(dateStr: string): string {
  const then = new Date(dateStr.length <= 10 ? `${dateStr}T00:00:00` : dateStr).getTime();
  const diffMs = Date.now() - then;
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Justo ahora';
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} hora${hours === 1 ? '' : 's'}`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `Hace ${days} día${days === 1 ? '' : 's'}`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `Hace ${weeks} semana${weeks === 1 ? '' : 's'}`;
  const months = Math.floor(days / 30);
  if (months < 12) return `Hace ${months} mes${months === 1 ? '' : 'es'}`;
  const years = Math.floor(days / 365);
  return `Hace ${years} año${years === 1 ? '' : 's'}`;
}

// ─── Imágenes: fallback elegante si una foto no carga ──────────────────────

/** Placeholder neutro (auto + gota) para cuando una foto de negocio/promo falla al cargar. */
export const IMAGE_FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'>" +
    "<rect width='200' height='200' fill='#EEF2F7'/>" +
    "<g fill='#C7D2E0'>" +
    "<rect x='44' y='108' width='112' height='34' rx='10'/>" +
    "<path d='M58 108c4-20 16-32 32-32h20c16 0 28 12 32 32z'/>" +
    "<circle cx='72' cy='142' r='12' fill='#9FB0C7'/>" +
    "<circle cx='128' cy='142' r='12' fill='#9FB0C7'/>" +
    "<path d='M100 56c-8 8-8 18 0 26 8-8 8-18 0-26z' fill='#9FB0C7'/>" +
    "</g></svg>"
  );

/** Handler reusable: onError={handleImgError} reemplaza una imagen rota por el placeholder, una sola vez. */
export function handleImgError(e: React.SyntheticEvent<HTMLImageElement>): void {
  const img = e.currentTarget;
  img.onerror = null;
  img.src = IMAGE_FALLBACK;
}

/** Detecta la marca de tarjeta a partir de los primeros dígitos (rangos BIN reales). */
/**
 * Detecta la marca de tarjeta a partir de los primeros dígitos (rangos BIN reales).
 * Devuelve null solo si el campo está vacío o el prefijo no coincide con ninguna
 * red conocida — el formulario decide cómo tratar ese caso (ver CardForm).
 */
export function detectCardBrand(rawNumber: string): CardBrand | null {
  const n = rawNumber.replace(/\D/g, '');
  if (!n) return null;
  if (/^4/.test(n)) return 'Visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(n)) return 'Mastercard';
  if (/^3[47]/.test(n)) return 'Amex';
  if (/^3(0[0-5]|[68])/.test(n)) return 'Diners';
  if (/^(6011|65|64[4-9]|622(1(2[6-9]|[3-9]\d)|[2-8]\d{2}|9([0-1]\d|2[0-5])))/.test(n)) return 'Discover';
  if (/^(2131|1800|35(2[89]|[3-8]\d))/.test(n)) return 'JCB';
  return null;
}

/** Formatea el número de tarjeta en grupos (4-4-4-4, o 4-6-5 para Amex) mientras se escribe. */
export function formatCardNumber(value: string): string {
  const brand = detectCardBrand(value);
  const digits = value.replace(/\D/g, '').slice(0, brand === 'Amex' ? 15 : 16);
  if (brand === 'Amex') {
    return digits.replace(/^(\d{0,4})(\d{0,6})(\d{0,5}).*/, (_m, a, b, c) => [a, b, c].filter(Boolean).join(' '));
  }
  return (digits.match(/.{1,4}/g) || []).join(' ');
}

/** Algoritmo de Luhn — validación estándar de la industria para números de tarjeta. */
export function luhnCheck(rawNumber: string): boolean {
  const digits = rawNumber.replace(/\D/g, '');
  if (digits.length < 13) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = parseInt(digits[i], 10);
    if (alt) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    alt = !alt;
  }
  return sum % 10 === 0;
}

/** Inserta automáticamente el "/" en MM/AA mientras el usuario escribe. */
export function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

/** Valida formato MM/AA, mes 01-12, y que no esté vencida (fin de mes incluido). */
export function isExpiryValid(expiry: string): boolean {
  const m = expiry.match(/^(\d{2})\/(\d{2})$/);
  if (!m) return false;
  const month = parseInt(m[1], 10);
  const year = 2000 + parseInt(m[2], 10);
  if (month < 1 || month > 12) return false;
  const expiresEnd = new Date(year, month, 0, 23, 59, 59);
  return expiresEnd.getTime() >= Date.now();
}

export function cvvLength(brand: CardBrand | null): number {
  return brand === 'Amex' ? 4 : 3;
}

// ─── Pagos: códigos y referencias ──────────────────────────────────────────

/** Número de operación estilo Yape/Plin (9 dígitos), como el que muestran sus comprobantes reales. */
export function generateOperationCode(): string {
  return String(Math.floor(100000000 + Math.random() * 900000000));
}

/** Código de presentación para pagos en efectivo, para mostrar en caja al llegar al local. */
export function generatePickupCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `CS-${code}`;
}

/** Enmascara un número de celular peruano para mostrar la cuenta Yape/Plin del negocio: 987 *** 321. */
export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '').slice(-9);
  if (digits.length < 9) return phone;
  return `${digits.slice(0, 3)} *** ${digits.slice(6)}`;
}
