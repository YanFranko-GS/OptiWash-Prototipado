import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../utils';

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
  className?: string;
}

/**
 * Switch sol/luna para alternar tema claro/oscuro de un dashboard específico.
 * Es puramente visual — el estado real (businessTheme / adminTheme) vive en el store
 * y se pasa por props, así cada dashboard mantiene su propio tema sin interferir
 * con el otro.
 */
export const ThemeToggle: React.FC<ThemeToggleProps> = ({ isDark, onToggle, className }) => {
  return (
    <button
      onClick={onToggle}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={isDark ? 'Modo claro' : 'Modo oscuro'}
      className={cn(
        'relative w-[52px] h-7 rounded-full flex items-center px-1 transition-colors shrink-0',
        isDark ? 'bg-[#1E293B] border border-white/10' : 'bg-gray-100 border border-gray-200',
        className,
      )}
    >
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className={cn(
          'w-5 h-5 rounded-full flex items-center justify-center shadow-sm',
          isDark ? 'bg-[#2563EB] ml-auto' : 'bg-white',
        )}
      >
        {isDark
          ? <Moon size={11} className="text-white" strokeWidth={2.5} />
          : <Sun size={11} className="text-amber-500" strokeWidth={2.5} />}
      </motion.div>
    </button>
  );
};

export default ThemeToggle;
