import React from 'react';
import { motion } from 'framer-motion';
import { Wifi } from 'lucide-react';
import { cn } from '../../utils';
import type { CardBrand } from '../../types';

interface CardVisualProps {
  number: string;       // formatted, e.g. "4242 4242 4242 4242"
  name: string;
  expiry: string;        // MM/AA
  cvv: string;
  brand: CardBrand | null;
  flipped: boolean;      // true while CVV field is focused
  className?: string;
}

const BRAND_STYLES: Record<Exclude<CardBrand, 'Otra'>, { bg: string; text: string }> = {
  Visa: { bg: 'from-[#1A3E8C] via-[#1E4FB8] to-[#3B6FE0]', text: 'text-white' },
  Mastercard: { bg: 'from-[#1F1B2E] via-[#2B2440] to-[#3D2F57]', text: 'text-white' },
  Amex: { bg: 'from-[#0E6E6E] via-[#128A8A] to-[#1AA8A8]', text: 'text-white' },
  Diners: { bg: 'from-[#3A3A3A] via-[#4A4A4A] to-[#5C5C5C]', text: 'text-white' },
  Discover: { bg: 'from-[#8A5A00] via-[#B8730A] to-[#FF9E1B]', text: 'text-white' },
  JCB: { bg: 'from-[#0A3D91] via-[#0D6E3E] to-[#B8202E]', text: 'text-white' },
};

const FALLBACK = { bg: 'from-[#4B5563] via-[#374151] to-[#1F2937]', text: 'text-white' };

const BrandMark: React.FC<{ brand: CardBrand | null }> = ({ brand }) => {
  if (brand === 'Visa') {
    return <span className="text-xl italic font-black tracking-tight">VISA</span>;
  }
  if (brand === 'Mastercard') {
    return (
      <span className="flex items-center -space-x-3">
        <span className="w-7 h-7 rounded-full bg-[#EB001B] opacity-90" />
        <span className="w-7 h-7 rounded-full bg-[#F79E1B] opacity-90 mix-blend-screen" />
      </span>
    );
  }
  if (brand === 'Amex') {
    return <span className="text-[11px] font-extrabold tracking-wide bg-white/15 px-2 py-1 rounded">AMERICAN EXPRESS</span>;
  }
  if (brand === 'Diners') {
    return <span className="text-sm font-extrabold tracking-wide">Diners Club</span>;
  }
  if (brand === 'Discover') {
    return <span className="text-base font-black italic tracking-tight">DISCOVER</span>;
  }
  if (brand === 'JCB') {
    return <span className="text-sm font-extrabold tracking-wide bg-white/15 px-2 py-1 rounded">JCB</span>;
  }
  return <span className="text-xs font-bold tracking-wide opacity-60">TARJETA</span>;
};

export const CardVisual: React.FC<CardVisualProps> = ({ number, name, expiry, cvv, brand, flipped, className }) => {
  const style = brand && brand !== 'Otra' ? BRAND_STYLES[brand] : FALLBACK;
  const displayNumber = number || '•••• •••• •••• ••••';
  const displayName = name || 'NOMBRE DEL TITULAR';
  const displayExpiry = expiry || 'MM/AA';

  return (
    <div className={cn('relative w-full aspect-[1.586/1] [perspective:1200px]', className)}>
      <motion.div
        className="relative w-full h-full [transform-style:preserve-3d]"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
      >
        {/* Front */}
        <div className={cn('absolute inset-0 rounded-2xl bg-gradient-to-br p-5 flex flex-col justify-between shadow-lg [backface-visibility:hidden]', style.bg, style.text)}>
          <div className="flex items-start justify-between">
            <div className="w-10 h-7 rounded-md bg-gradient-to-br from-yellow-200 to-yellow-400 opacity-90 grid grid-cols-3 grid-rows-2 gap-[1px] p-[3px]">
              {Array.from({ length: 6 }).map((_, i) => <span key={i} className="bg-yellow-600/40 rounded-[1px]" />)}
            </div>
            <Wifi size={20} className="rotate-90 opacity-80" />
          </div>
          <div>
            <p className="font-mono text-lg sm:text-xl tracking-[0.12em] mb-3 [font-variant-numeric:tabular-nums]">
              {displayNumber}
            </p>
            <div className="flex items-end justify-between">
              <div className="min-w-0">
                <p className="text-[9px] opacity-60 uppercase tracking-wide">Titular</p>
                <p className="text-xs font-semibold uppercase truncate max-w-[160px] tracking-wide">{displayName}</p>
              </div>
              <div className="text-right shrink-0 ml-2">
                <p className="text-[9px] opacity-60 uppercase tracking-wide">Vence</p>
                <p className="text-xs font-semibold font-mono">{displayExpiry}</p>
              </div>
              <div className="shrink-0 ml-3"><BrandMark brand={brand} /></div>
            </div>
          </div>
        </div>

        {/* Back */}
        <div className={cn('absolute inset-0 rounded-2xl bg-gradient-to-br p-0 shadow-lg [backface-visibility:hidden] [transform:rotateY(180deg)] overflow-hidden', style.bg, style.text)}>
          <div className="w-full h-9 bg-black/80 mt-5" />
          <div className="px-5 mt-4">
            <div className="bg-white/90 h-8 rounded flex items-center justify-end px-3">
              <span className="font-mono text-gray-800 text-sm tracking-widest">{cvv ? '•'.repeat(cvv.length) : '•••'}</span>
            </div>
            <p className="text-[9px] opacity-60 mt-2 leading-relaxed">
              Este código de seguridad protege tu tarjeta. Nunca lo compartas. Simulación con fines demostrativos — CleanSpot no almacena datos reales.
            </p>
          </div>
          <div className="absolute bottom-4 right-5"><BrandMark brand={brand} /></div>
        </div>
      </motion.div>
    </div>
  );
};

export default CardVisual;
