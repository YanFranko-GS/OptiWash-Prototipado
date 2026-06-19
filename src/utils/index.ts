import type { WeeklySchedule } from '../types';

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
