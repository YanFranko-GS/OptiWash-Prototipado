import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils';

export type WashStage = 0 | 1 | 2;

const BODY_COLOR: Record<WashStage, string> = { 0: '#94A3B8', 1: '#2563EB', 2: '#0EA5E9' };
const WINDOW_COLOR: Record<WashStage, string> = { 0: '#CBD5E1', 1: '#BFDBFE', 2: '#E0F2FE' };

const BUBBLES = [
  { x: '8%', size: 10, duration: 5.5, delay: 0 },
  { x: '22%', size: 6, duration: 4.2, delay: 0.6 },
  { x: '78%', size: 8, duration: 5, delay: 1.1 },
  { x: '90%', size: 5, duration: 4.6, delay: 0.3 },
  { x: '50%', size: 7, duration: 6, delay: 1.6 },
  { x: '65%', size: 5, duration: 4, delay: 2 },
];

function Star({ x, y, s = 1, opacity = 0.9 }: { x: number; y: number; s?: number; opacity?: number }) {
  return (
    <path
      transform={`translate(${x},${y}) scale(${s})`}
      d="M0,-8 L1.8,-2 L8,0 L1.8,2 L0,8 L-1.8,2 L-8,0 L-1.8,-2 Z"
      fill="#E0F2FE"
      opacity={opacity}
    />
  );
}

interface CarWashSceneProps {
  stage: WashStage;
  className?: string;
}

/**
 * Una sola silueta de auto que se mantiene montada entre slides: su color y
 * decoraciones (mugre → espuma → brillo) transicionan suavemente, visualizando
 * literalmente "tu auto pasando por el lavado" a medida que avanza el onboarding.
 */
export const CarWashScene: React.FC<CarWashSceneProps> = ({ stage, className }) => {
  return (
    <div className={cn('relative w-72 h-48', className)}>
      {BUBBLES.map((b, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-white/40"
          style={{ left: b.x, bottom: 14, width: b.size, height: b.size }}
          animate={{ y: [0, -130], opacity: [0, 0.9, 0] }}
          transition={{ duration: b.duration, repeat: Infinity, delay: b.delay, ease: 'easeOut' }}
        />
      ))}

      <svg viewBox="0 0 320 200" className="absolute inset-0 w-full h-full overflow-visible">
        <defs>
          <clipPath id="carBodyClip">
            <path d="M55,150 C55,135 65,122 80,118 L95,118 C100,95 118,75 145,72 L185,72 C208,75 222,92 228,118 L242,118 C258,120 268,134 268,150 L268,156 L55,156 Z" />
          </clipPath>
        </defs>
        <ellipse cx="160" cy="179" rx="102" ry="8" fill="#0B1B3A" opacity="0.18" />

        <circle cx="95" cy="151" r="20" fill="#1E293B" />
        <circle cx="95" cy="151" r="7.5" fill="#64748B" />
        <circle cx="228" cy="151" r="20" fill="#1E293B" />
        <circle cx="228" cy="151" r="7.5" fill="#64748B" />

        <path
          d="M55,150 C55,135 65,122 80,118 L95,118 C100,95 118,75 145,72 L185,72 C208,75 222,92 228,118 L242,118 C258,120 268,134 268,150 L268,156 L55,156 Z"
          fill={BODY_COLOR[stage]}
          className="transition-colors duration-700 ease-out"
        />
        <path
          d="M100,116 C104,98 118,82 140,78 L182,78 C202,82 215,96 220,116 Z"
          fill={WINDOW_COLOR[stage]}
          className="transition-colors duration-700 ease-out"
        />
        <line x1="160" y1="78" x2="160" y2="116" stroke={BODY_COLOR[stage]} strokeWidth="3" className="transition-colors duration-700 ease-out" />
        <rect x="56" y="134" width="9" height="6" rx="2" fill="#FEF3C7" />

        {/* Polvo — etapa 0 */}
        <g className={cn('transition-opacity duration-700', stage === 0 ? 'opacity-100' : 'opacity-0')}>
          <ellipse cx="100" cy="135" rx="4" ry="2.4" fill="#57534E" opacity="0.45" />
          <ellipse cx="150" cy="129" rx="3.4" ry="2" fill="#57534E" opacity="0.4" />
          <ellipse cx="200" cy="140" rx="3" ry="2" fill="#57534E" opacity="0.4" />
          <ellipse cx="241" cy="134" rx="3" ry="2" fill="#57534E" opacity="0.4" />
        </g>

        {/* Espuma y velocidad — etapa 1 */}
        <g className={cn('transition-opacity duration-700', stage === 1 ? 'opacity-100' : 'opacity-0')}>
          <circle cx="90" cy="150" r="6" fill="white" opacity="0.85" />
          <circle cx="106" cy="157" r="4" fill="white" opacity="0.7" />
          <circle cx="231" cy="150" r="5" fill="white" opacity="0.8" />
          <circle cx="246" cy="157" r="3.5" fill="white" opacity="0.7" />
          <rect x="16" y="100" width="20" height="3" rx="1.5" fill="white" opacity="0.45" />
          <rect x="10" y="116" width="16" height="3" rx="1.5" fill="white" opacity="0.35" />
        </g>

        {/* Brillo y chispas — etapa 2 */}
        <g className={cn('transition-opacity duration-700', stage === 2 ? 'opacity-100' : 'opacity-0')}>
          <Star x={66} y={92} s={0.9} />
          <Star x={253} y={98} s={0.65} opacity={0.8} />
          <Star x={150} y={58} s={0.75} opacity={0.85} />
          <g clipPath="url(#carBodyClip)">
            <motion.rect
              x="95" y="78" width="14" height="42" fill="white" opacity="0.35"
              transform="skewX(-18)"
              animate={{ x: [70, 250] }}
              transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 1.6, ease: 'easeInOut' }}
            />
          </g>
        </g>
      </svg>
    </div>
  );
};

export default CarWashScene;
