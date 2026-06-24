import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { WashStage } from './CarWashScene';

const GLOW: Record<WashStage, string> = {
  0: 'radial-gradient(circle at 50% 35%, rgba(148,163,184,0.35), transparent 60%)',
  1: 'radial-gradient(circle at 50% 35%, rgba(56,189,248,0.45), transparent 60%)',
  2: 'radial-gradient(circle at 50% 30%, rgba(251,191,36,0.40), transparent 60%)',
};

/**
 * Fondo en capas: textura de puntos fija + halo de color que cambia por etapa
 * (gris polvo → celeste energía → dorado brillo) + blobs suaves que flotan,
 * dando profundidad "premium" sin competir con el auto, que es el protagonista.
 */
export const OnboardingBackdrop: React.FC<{ stage: WashStage }> = ({ stage }) => {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '18px 18px' }} />

      <AnimatePresence mode="wait">
        <motion.div key={stage} className="absolute inset-0"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}
          style={{ backgroundImage: GLOW[stage] }} />
      </AnimatePresence>

      <motion.div className="absolute w-40 h-40 rounded-full bg-white/10 blur-3xl"
        style={{ left: '-10%', top: '8%' }}
        animate={{ x: [0, 18, 0], y: [0, 12, 0] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div className="absolute w-52 h-52 rounded-full bg-white/10 blur-3xl"
        style={{ right: '-12%', bottom: '4%' }}
        animate={{ x: [0, -14, 0], y: [0, -10, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} />
    </div>
  );
};

export default OnboardingBackdrop;
