import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Check, Bell, Droplets, AlertTriangle, Info, CalendarCheck, MessageSquareText, Tag, FileBarChart, Building2, Zap, CreditCard } from 'lucide-react';
import { cn } from '../../utils';

// ─── Logo / brand mark ─────────────────────────────────────────────────────────
interface LogoProps { size?: 'sm' | 'md' | 'lg'; variant?: 'solid' | 'soft'; className?: string; }
export const Logo: React.FC<LogoProps> = ({ size = 'md', variant = 'solid', className }) => {
  const sizes = { sm: 'w-6 h-6 rounded-lg', md: 'w-8 h-8 rounded-xl', lg: 'w-16 h-16 rounded-3xl' };
  const iconSizes = { sm: 12, md: 16, lg: 32 };
  const variants = {
    solid: 'bg-[#2563EB] text-white shadow-sm',
    soft: 'bg-[#EFF6FF] text-[#2563EB]',
  };
  return (
    <div className={cn('flex items-center justify-center shrink-0', sizes[size], variants[variant], className)}>
      <Droplets size={iconSizes[size]} strokeWidth={2.25} />
    </div>
  );
};

// ─── Button ────────────────────────────────────────────────────────────────────
interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'orange' | 'outline' | 'ghost' | 'danger' | 'white';
  size?: 'sm' | 'md' | 'lg' | 'full';
  loading?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<BtnProps> = ({ variant = 'primary', size = 'md', loading, children, className, disabled, ...props }) => {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-sm',
    orange: 'bg-[#F97316] text-white hover:bg-[#EA6C0A] shadow-sm',
    outline: 'border-2 border-gray-200 text-gray-700 hover:bg-gray-50 bg-white',
    ghost: 'text-gray-600 hover:bg-gray-100',
    danger: 'bg-red-500 text-white hover:bg-red-600',
    white: 'bg-white text-gray-800 shadow hover:shadow-md',
  };
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-5 py-2.5 text-sm', lg: 'px-6 py-3.5 text-base', full: 'w-full px-6 py-3.5 text-base' };

  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={cn(base, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      {...(props as object)}
    >
      {loading && <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
      {children}
    </motion.button>
  );
};

// ─── Input ─────────────────────────────────────────────────────────────────────
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
}
export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ label, error, leftIcon, className, ...props }, ref) => (
  <div className="w-full">
    {label && <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>}
    <div className="relative">
      {leftIcon && <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#2563EB]">{leftIcon}</span>}
      <input ref={ref}
        className={cn('w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition-all',
          leftIcon ? 'pl-10' : '', error ? 'border-red-400' : '', className)}
        {...props}
      />
    </div>
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
));
Input.displayName = 'Input';

// ─── Textarea ──────────────────────────────────────────────────────────────────
interface TAProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> { label?: string; error?: string; }
export const Textarea = React.forwardRef<HTMLTextAreaElement, TAProps>(({ label, error, className, ...props }, ref) => (
  <div className="w-full">
    {label && <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>}
    <textarea ref={ref}
      className={cn('w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition-all resize-none',
        error ? 'border-red-400' : '', className)}
      {...props}
    />
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
));
Textarea.displayName = 'Textarea';

// ─── Modal ─────────────────────────────────────────────────────────────────────
interface ModalProps { isOpen: boolean; onClose: () => void; title?: string; children: React.ReactNode; size?: 'sm' | 'md' | 'lg'; }
export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md' }) => {
  const sizes = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl' };
  React.useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50" onClick={onClose} />
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={cn('relative bg-white rounded-2xl shadow-2xl w-full z-10 max-h-[90vh] overflow-y-auto', sizes[size])}>
            {title && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h2 className="text-base font-bold text-gray-900">{title}</h2>
                <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">
                  <X size={18} />
                </button>
              </div>
            )}
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// ─── RatingStars ───────────────────────────────────────────────────────────────
interface RatingProps { rating: number; size?: number; interactive?: boolean; onChange?: (r: number) => void; }
export const RatingStars: React.FC<RatingProps> = ({ rating, size = 16, interactive, onChange }) => {
  const [hover, setHover] = React.useState(0);
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = interactive ? (hover || rating) > i : rating > i;
        return (
          <Star key={i} size={size}
            className={cn(filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300', interactive && 'cursor-pointer')}
            onMouseEnter={() => interactive && setHover(i + 1)}
            onMouseLeave={() => interactive && setHover(0)}
            onClick={() => interactive && onChange?.(i + 1)}
          />
        );
      })}
    </div>
  );
};

// ─── Badge ─────────────────────────────────────────────────────────────────────
interface BadgeProps { children: React.ReactNode; color?: 'blue' | 'green' | 'orange' | 'red' | 'gray' | 'purple'; className?: string; }
export const Badge: React.FC<BadgeProps> = ({ children, color = 'gray', className }) => {
  const colors = {
    blue: 'bg-blue-100 text-blue-700', green: 'bg-green-100 text-green-700',
    orange: 'bg-orange-100 text-orange-600', red: 'bg-red-100 text-red-600',
    gray: 'bg-gray-100 text-gray-600', purple: 'bg-purple-100 text-purple-700',
  };
  return <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold', colors[color], className)}>{children}</span>;
};

// ─── Toggle ────────────────────────────────────────────────────────────────────
export const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label?: string }> = ({ checked, onChange, label }) => (
  <label className="flex items-center gap-2 cursor-pointer">
    <div onClick={() => onChange(!checked)} className={cn('w-10 h-5.5 rounded-full transition-colors relative', checked ? 'bg-[#2563EB]' : 'bg-gray-300')}
      style={{ height: '22px' }}>
      <div className={cn('absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform', checked ? 'translate-x-5' : 'translate-x-0.5')} />
    </div>
    {label && <span className="text-sm text-gray-700">{label}</span>}
  </label>
);

// ─── Skeleton ──────────────────────────────────────────────────────────────────
export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('animate-pulse bg-gray-200 rounded-lg', className)} />
);

// ─── Stepper ───────────────────────────────────────────────────────────────────
export const Stepper: React.FC<{ steps: string[]; current: number }> = ({ steps, current }) => (
  <div className="flex items-center justify-center gap-0 mb-6">
    {steps.map((label, i) => (
      <React.Fragment key={i}>
        <div className="flex flex-col items-center">
          <div className={cn('w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2',
            i < current ? 'bg-[#2563EB] border-[#2563EB] text-white' :
            i === current ? 'bg-[#2563EB] border-[#2563EB] text-white' :
            'bg-white border-gray-300 text-gray-400')}>
            {i < current ? <Check size={14} /> : i + 1}
          </div>
          <span className={cn('text-[10px] mt-1 font-medium', i === current ? 'text-[#2563EB]' : 'text-gray-400')}>{label}</span>
        </div>
        {i < steps.length - 1 && (
          <div className={cn('w-12 h-0.5 mb-4', i < current ? 'bg-[#2563EB]' : 'bg-gray-200')} />
        )}
      </React.Fragment>
    ))}
  </div>
);

// ─── Tabs (pill style like PDF page 8) ────────────────────────────────────────
export const PillTabs: React.FC<{ tabs: string[]; active: string; onChange: (t: string) => void }> = ({ tabs, active, onChange }) => (
  <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
    {tabs.map(t => (
      <button key={t} onClick={() => onChange(t)}
        className={cn('flex-1 py-2 px-4 rounded-lg text-sm font-semibold transition-all',
          active === t ? 'bg-white text-[#2563EB] shadow-sm' : 'text-gray-500 hover:text-gray-700')}>
        {t}
      </button>
    ))}
  </div>
);

// ─── Bottom Nav (mobile, PDF page 8) ──────────────────────────────────────────
export const EmptyState: React.FC<{ icon: React.ReactNode; title: string; desc: string; action?: React.ReactNode }> = ({ icon, title, desc, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center px-4">
    <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 mb-4">{icon}</div>
    <h3 className="font-bold text-gray-800 mb-1">{title}</h3>
    <p className="text-sm text-gray-500 max-w-xs mb-4">{desc}</p>
    {action}
  </div>
);

// ─── Card ──────────────────────────────────────────────────────────────────────
export const Card: React.FC<{ children: React.ReactNode; className?: string; hover?: boolean; onClick?: () => void }> = ({ children, className, hover, onClick }) => (
  <motion.div
    whileHover={hover ? { y: -2, boxShadow: '0 8px 24px rgba(0,0,0,0.1)' } : undefined}
    onClick={onClick}
    className={cn('bg-white rounded-2xl shadow-sm border border-gray-100', onClick && 'cursor-pointer', className)}>
    {children}
  </motion.div>
);

// ─── Select ────────────────────────────────────────────────────────────────────
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> { label?: string; error?: string; options: { value: string; label: string }[]; }
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(({ label, error, options, className, ...props }, ref) => (
  <div className="w-full">
    {label && <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>}
    <select ref={ref}
      className={cn('w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30', error ? 'border-red-400' : '', className)}
      {...(props as object)}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
));
Select.displayName = 'Select';

// ─── ConfirmModal ──────────────────────────────────────────────────────────────
interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  icon?: React.ReactNode;
}
export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', danger, icon
}) => (
  <Modal isOpen={isOpen} onClose={onClose} size="sm">
    <div className="p-6 text-center">
      <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3',
        danger ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-[#2563EB]')}>
        {icon || (danger ? <AlertTriangle size={24} /> : <Info size={24} />)}
      </div>
      <h3 className="font-extrabold text-gray-900 text-lg mb-1">{title}</h3>
      <p className="text-sm text-gray-500 mb-5">{message}</p>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onClose} className="flex-1 rounded-full">{cancelLabel}</Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} className="flex-1 rounded-full">{confirmLabel}</Button>
      </div>
    </div>
  </Modal>
);

// ─── NotificationsDropdown ──────────────────────────────────────────────────────
import type { NotificationItem, NotificationIconType } from '../../types';

const NOTIFICATION_ICONS: Record<NotificationIconType, { icon: React.ElementType; bg: string; color: string }> = {
  reservation: { icon: CalendarCheck, bg: 'bg-blue-50', color: 'text-[#2563EB]' },
  review: { icon: Star, bg: 'bg-yellow-50', color: 'text-yellow-500' },
  promo: { icon: Tag, bg: 'bg-orange-50', color: 'text-orange-500' },
  report: { icon: FileBarChart, bg: 'bg-purple-50', color: 'text-purple-500' },
  business: { icon: Building2, bg: 'bg-blue-50', color: 'text-[#2563EB]' },
  flash: { icon: Zap, bg: 'bg-green-50', color: 'text-green-500' },
  payment: { icon: CreditCard, bg: 'bg-blue-50', color: 'text-[#2563EB]' },
};

interface NotificationsDropdownProps {
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onItemClick?: (id: string) => void;
}
export const NotificationsDropdown: React.FC<NotificationsDropdownProps> = ({ notifications, onMarkAllRead, onItemClick }) => {
  const [open, setOpen] = React.useState(false);
  const unread = notifications.filter(n => !n.read).length;
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(o => !o)} className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 relative">
        <Bell size={18} />
        {unread > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.97 }}
            className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <p className="font-bold text-gray-900 text-sm">Notificaciones</p>
              {unread > 0 && (
                <button onClick={onMarkAllRead} className="text-xs text-blue-600 font-semibold">Marcar todo leído</button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
              {notifications.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-6">Sin notificaciones</p>
              ) : (
                notifications.map(n => {
                  const cfg = NOTIFICATION_ICONS[n.icon || 'reservation'];
                  const ItemIcon = cfg.icon;
                  return (
                    <button key={n.id} onClick={() => onItemClick?.(n.id)}
                      className={cn('w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-gray-50 transition-colors', !n.read && 'bg-blue-50/40')}>
                      <span className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', cfg.bg, cfg.color)}><ItemIcon size={16} /></span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-800">{n.title}</p>
                        <p className="text-xs text-gray-500 line-clamp-2">{n.message}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{n.time}</p>
                      </div>
                      {!n.read && <span className="w-2 h-2 bg-blue-600 rounded-full mt-1.5 shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
