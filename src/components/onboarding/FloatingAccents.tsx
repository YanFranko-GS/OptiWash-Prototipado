import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, MapPin, CalendarCheck, Sparkles, ShieldCheck } from 'lucide-react';
import type { WashStage } from './CarWashScene';

interface FloatingAccentsProps {
  stage: WashStage;
}

/**
 * Pequeñas tarjetas flotantes tipo "chip de producto real" que aparecen alrededor
 * del auto según la etapa del onboarding — conectan la ilustración con features
 * reales de la app (rating, reserva confirmada, verificación) para que la escena
 * cuente la misma historia que el texto, no solo decore.
 */
export const FloatingAccents: React.FC<FloatingAccentsProps> = ({ stage }) => {
  return (
    <div className="pointer-events-none absolute inset-0">
      <AnimatePresence mode="wait">
        {stage === 0 && (
          <motion.div key="s0" className="absolute inset-0">
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 220, damping: 18 }}
              className="absolute left-[8%] top-[18%] flex items-center gap-1.5 bg-white/95 backdrop-blur rounded-full pl-1.5 pr-3 py-1.5 shadow-lg">
              <span className="w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center"><Star size={11} className="text-white fill-white" /></span>
              <span className="text-[11px] font-extrabold text-gray-800">4.9 · 150+ negocios</span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 220, damping: 16 }}
              className="absolute right-[12%] top-[8%]">
              <span className="relative flex items-center justify-center w-9 h-9 bg-white rounded-2xl rounded-bl-sm shadow-lg">
                <MapPin size={16} className="text-[#F97316] fill-[#F97316]/20" />
                <motion.span className="absolute inset-0 rounded-2xl border-2 border-white/70"
                  animate={{ scale: [1, 1.7], opacity: [0.7, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }} />
              </span>
            </motion.div>
          </motion.div>
        )}

        {stage === 1 && (
          <motion.div key="s1" className="absolute inset-0">
            <motion.div
              initial={{ opacity: 0, x: -10, scale: 0.9 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 220, damping: 18 }}
              className="absolute right-[6%] top-[14%] flex items-center gap-1.5 bg-white/95 backdrop-blur rounded-2xl pl-2 pr-3 py-2 shadow-lg">
              <span className="w-6 h-6 rounded-lg bg-green-500 flex items-center justify-center shrink-0"><CalendarCheck size={13} className="text-white" /></span>
              <span className="leading-tight">
                <span className="block text-[10px] font-bold text-green-600">Reservado</span>
                <span className="block text-[10px] text-gray-500">Hoy · 14:30</span>
              </span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
              transition={{ delay: 0.35, type: 'spring', stiffness: 220, damping: 16 }}
              className="absolute left-[10%] top-[20%] w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
              <ShieldCheck size={15} className="text-[#2563EB]" />
            </motion.div>
          </motion.div>
        )}

        {stage === 2 && (
          <motion.div key="s2" className="absolute inset-0">
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 220, damping: 18 }}
              className="absolute left-[9%] top-[12%] flex items-center gap-1.5 bg-gradient-to-r from-amber-300 to-amber-400 rounded-full pl-1.5 pr-3 py-1.5 shadow-lg">
              <span className="w-5 h-5 rounded-full bg-white/30 flex items-center justify-center"><Sparkles size={11} className="text-white" /></span>
              <span className="text-[11px] font-extrabold text-white">Brillante</span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 220, damping: 16 }}
              className="absolute right-[10%] top-[16%] flex items-center gap-1 bg-white/95 backdrop-blur rounded-full px-2.5 py-1.5 shadow-lg">
              {[0, 1, 2, 3, 4].map(i => <Star key={i} size={10} className="text-amber-400 fill-amber-400" />)}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FloatingAccents;
