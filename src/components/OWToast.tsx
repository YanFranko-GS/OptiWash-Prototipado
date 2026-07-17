import React from 'react';
import {
  CheckCircle2, XCircle, Info, AlertTriangle, Ticket,
  Calendar, Car, CreditCard, Star, Gift, Scan,
  Copy,
} from 'lucide-react';
import { cn } from '../utils';

export type ToastVariant =
  | 'success' | 'error' | 'info' | 'warning'
  | 'coupon' | 'reservation' | 'checkin' | 'payment'
  | 'review' | 'vehicle' | 'referral' | 'copy';

interface ToastPayload {
  title: string;
  description?: string;
  variant?: ToastVariant;
}

const VARIANT_CFG: Record<ToastVariant, {
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  accent: string;
  bg: string;
}> = {
  success:     { icon: CheckCircle2,  iconBg: 'bg-green-500/15',   iconColor: 'text-green-400',   accent: 'bg-green-500',   bg: 'bg-[#0D1117]' },
  error:       { icon: XCircle,       iconBg: 'bg-red-500/15',     iconColor: 'text-red-400',     accent: 'bg-red-500',     bg: 'bg-[#0D1117]' },
  info:        { icon: Info,          iconBg: 'bg-blue-500/15',    iconColor: 'text-blue-400',    accent: 'bg-blue-500',    bg: 'bg-[#0D1117]' },
  warning:     { icon: AlertTriangle, iconBg: 'bg-amber-500/15',   iconColor: 'text-amber-400',   accent: 'bg-amber-500',   bg: 'bg-[#0D1117]' },
  coupon:      { icon: Ticket,        iconBg: 'bg-violet-500/15',  iconColor: 'text-violet-400',  accent: 'bg-violet-500',  bg: 'bg-[#0D1117]' },
  reservation: { icon: Calendar,      iconBg: 'bg-[#2563EB]/15',   iconColor: 'text-[#60A5FA]',   accent: 'bg-[#2563EB]',   bg: 'bg-[#0D1117]' },
  checkin:     { icon: Scan,          iconBg: 'bg-emerald-500/15', iconColor: 'text-emerald-400', accent: 'bg-emerald-500', bg: 'bg-[#0D1117]' },
  payment:     { icon: CreditCard,    iconBg: 'bg-cyan-500/15',    iconColor: 'text-cyan-400',    accent: 'bg-cyan-500',    bg: 'bg-[#0D1117]' },
  review:      { icon: Star,          iconBg: 'bg-yellow-500/15',  iconColor: 'text-yellow-400',  accent: 'bg-yellow-500',  bg: 'bg-[#0D1117]' },
  vehicle:     { icon: Car,           iconBg: 'bg-sky-500/15',     iconColor: 'text-sky-400',     accent: 'bg-sky-500',     bg: 'bg-[#0D1117]' },
  referral:    { icon: Gift,          iconBg: 'bg-orange-500/15',  iconColor: 'text-orange-400',  accent: 'bg-orange-500',  bg: 'bg-[#0D1117]' },
  copy:        { icon: Copy,          iconBg: 'bg-slate-500/15',   iconColor: 'text-slate-400',   accent: 'bg-slate-500',   bg: 'bg-[#0D1117]' },
};

export const OWToast: React.FC<ToastPayload> = ({ title, description, variant = 'success' }) => {
  const cfg = VARIANT_CFG[variant];
  const Icon = cfg.icon;

  return (
    /*
     * BUG CORREGIDO: con `unstyled: true` en el Toaster, Sonner deja de aplicar su regla
     * `[data-sonner-toast][data-styled='true'] { width: var(--width) }` — ese atributo
     * data-styled nunca es 'true' en toasts unstyled/custom. Sin ese ancho, el <li>
     * contenedor queda con width:auto (position:absolute), así que un simple `w-full`
     * aquí no tiene nada estable contra qué resolver el 100% y el toast se deforma con
     * textos largos (como los mensajes de cupón). Por eso ahora fijamos el ancho aquí
     * mismo con un valor explícito, sin depender del CSS interno de Sonner.
     */
    <div
      style={{ width: 'min(360px, calc(100vw - 2rem))' }}
      className={cn(
        'flex items-center gap-2.5 mx-auto box-border',
        'rounded-2xl shadow-2xl shadow-black/50 border border-white/[0.08]',
        'pl-0 pr-3.5 py-3 overflow-hidden',
        cfg.bg,
      )}>
      {/* Accent bar — 3px, no shrinks */}
      <div className={cn('self-stretch w-[3px] rounded-full shrink-0 ml-3', cfg.accent)} />

      {/* Icon — 32×32, no shrinks */}
      <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center shrink-0', cfg.iconBg)}>
        <Icon size={15} className={cfg.iconColor} />
      </div>

      {/* Text — flex-1 + min-w-0 so it shrinks correctly */}
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm font-bold leading-snug truncate">{title}</p>
        {description && (
          <p className="text-white/55 text-[11px] mt-0.5 leading-relaxed line-clamp-2">{description}</p>
        )}
      </div>
    </div>
  );
};
