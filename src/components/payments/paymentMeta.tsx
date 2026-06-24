import React from 'react';
import { Banknote, CreditCard } from 'lucide-react';
import type { PaymentMethod } from '../../types';
import { cn } from '../../utils';

export const PAYMENT_META: Record<PaymentMethod, { label: string; shortLabel: string; desc: string; color: string; soft: string }> = {
  cash: { label: 'Efectivo', shortLabel: 'Efectivo', desc: 'Pago en mano al momento del servicio', color: 'text-green-600', soft: 'bg-green-50' },
  card: { label: 'Tarjeta de crédito/débito', shortLabel: 'Tarjeta', desc: 'Visa, Mastercard, American Express', color: 'text-[#2563EB]', soft: 'bg-blue-50' },
  yape: { label: 'Yape', shortLabel: 'Yape', desc: 'Paga al instante escaneando un código QR', color: 'text-[#6D1FB0]', soft: 'bg-[#F4ECFC]' },
  plin: { label: 'Plin', shortLabel: 'Plin', desc: 'Paga al instante escaneando un código QR', color: 'text-[#0A8F9E]', soft: 'bg-[#E6FBF8]' },
};

export const PaymentMethodIcon: React.FC<{ method: PaymentMethod; size?: number; className?: string }> = ({ method, size = 16, className }) => {
  if (method === 'cash') return <Banknote size={size} className={className} />;
  if (method === 'card') return <CreditCard size={size} className={className} />;
  if (method === 'yape') return (
    <span className={cn('inline-flex items-center justify-center rounded-md bg-[#6D1FB0] text-white font-extrabold', className)}
      style={{ width: size, height: size, fontSize: size * 0.55 }}>Y</span>
  );
  return (
    <span className={cn('inline-flex items-center justify-center rounded-md bg-[#0A8F9E] text-white font-extrabold', className)}
      style={{ width: size, height: size, fontSize: size * 0.55 }}>P</span>
  );
};

export const PAYMENT_OPTIONS_ORDER: PaymentMethod[] = ['cash', 'card', 'yape', 'plin'];
