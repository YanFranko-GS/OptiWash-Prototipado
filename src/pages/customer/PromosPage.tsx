import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Gift, Copy, Share2, TrendingUp, Clock, Ticket, Star,
  CheckCircle2, History, Users, Zap, Tag, Droplets,
  Trophy, ArrowRight, Sparkles, ChevronRight, Crown,
  Flame, Timer, BadgePercent, ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ow } from '../../utils/ow';
import { useStore } from '../../stores/appStore';
import { formatCountdown, formatCurrency, cn, getMockNotifications, handleImgError, formatDateLabel } from '../../utils';
import { Badge, NotificationsDropdown, Modal, EmptyState, Button } from '../../components/ui';
import { usePageLoad } from '../../hooks/usePageLoad';
import { Skeleton } from '../../components/ui';

// ─── Datos de cupones ────────────────────────────────────────────────────────

import type { Coupon } from '../../types';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getDaysLeft(expiresAt: string): number {
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86400000));
}

function getUrgencyLevel(expiresAt: string): 'critical' | 'soon' | 'ok' {
  const days = getDaysLeft(expiresAt);
  if (days <= 1) return 'critical';
  if (days <= 3) return 'soon';
  return 'ok';
}

// ─── CouponCard ───────────────────────────────────────────────────────────────

const CouponCard: React.FC<{
  coupon: Coupon;
  alreadyUsed: boolean;
  copied: boolean;
  onCopy: () => void;
  onUseNow: () => void;
  index: number;
}> = ({ coupon, alreadyUsed, copied, onCopy, onUseNow, index }) => {
  const urgency = getUrgencyLevel(coupon.expiresAt);
  const daysLeft = getDaysLeft(coupon.expiresAt);
  const usesLeft = coupon.maxUses != null ? coupon.maxUses - coupon.usedBy.length : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.08, type: 'spring', stiffness: 220, damping: 20 }}
      className={cn('relative flex rounded-2xl overflow-hidden shadow-md', alreadyUsed && 'opacity-60')}>
      <div className={cn('bg-gradient-to-br flex flex-col items-center justify-center px-4 py-5 w-24 min-w-[80px] relative shrink-0', coupon.gradient)}>
        {coupon.badge && (
          <span className="absolute top-2 left-1/2 -translate-x-1/2 bg-white/25 text-white text-[8px] font-extrabold px-2 py-0.5 rounded-full tracking-wide whitespace-nowrap">
            {coupon.badge}
          </span>
        )}
        <p className="text-3xl font-black text-white leading-none mt-3">{coupon.title}</p>
        <p className="text-[9px] font-extrabold text-white/80 tracking-widest mt-0.5">{coupon.subtitle}</p>
        <div className="absolute right-0 top-0 bottom-0 flex flex-col items-center justify-around py-1.5">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="w-2.5 h-2.5 rounded-full bg-gray-50 -mr-1.5" />
          ))}
        </div>
      </div>
      <div className="flex-1 bg-white px-4 py-3 flex flex-col justify-between min-w-0">
        <div>
          <p className="font-bold text-gray-900 text-sm leading-tight">{coupon.description}</p>
          {coupon.minAmount > 0 && (
            <p className="text-[10px] text-gray-400 mt-0.5">Mín. {formatCurrency(coupon.minAmount)}</p>
          )}
          {coupon.applicableCategories.length > 0 && (
            <p className="text-[10px] text-blue-500 font-semibold mt-0.5">Solo: {coupon.applicableCategories.join(', ')}</p>
          )}
          <p className={cn('text-xs font-semibold mt-1.5 flex items-center gap-1',
            alreadyUsed ? 'text-gray-400' :
            urgency === 'critical' ? 'text-red-500' :
            urgency === 'soon' ? 'text-amber-500' : 'text-gray-400')}>
            <Clock size={10} />
            {alreadyUsed ? 'Ya utilizado' :
             urgency === 'critical' ? '¡Vence hoy!' :
             urgency === 'soon' ? `Vence en ${daysLeft} días` :
             `Válido ${daysLeft} días más`}
            {usesLeft != null && !alreadyUsed && (
              <span className="ml-1.5 text-gray-400">· {usesLeft} usos restantes</span>
            )}
          </p>
        </div>
        <div className="mt-2.5 space-y-2">
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-gray-50 rounded-lg px-2.5 py-1.5 border border-dashed border-gray-300">
              <p className="text-[9px] text-gray-400 font-semibold">CÓDIGO</p>
              <p className="font-mono font-extrabold text-gray-800 text-sm tracking-wider">{coupon.code}</p>
            </div>
            <motion.button whileTap={{ scale: 0.9 }} onClick={onCopy} disabled={alreadyUsed}
              className={cn('flex items-center justify-center w-9 h-9 rounded-xl transition-all shrink-0',
                alreadyUsed ? 'bg-gray-100 text-gray-300' :
                copied ? 'bg-green-500 text-white' : 'bg-gray-900 text-white hover:bg-gray-700')}>
              {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
            </motion.button>
          </div>
          {!alreadyUsed && (
            <motion.button whileTap={{ scale: 0.97 }} onClick={onUseNow}
              className="w-full flex items-center justify-center gap-1.5 py-2 bg-gradient-to-r from-[#1D4ED8] to-[#7C3AED] text-white text-xs font-extrabold rounded-xl hover:opacity-90 transition-opacity">
              <ShoppingBag size={12} /> Usar en mi próxima reserva
            </motion.button>
          )}
        </div>
      </div>
      {urgency === 'critical' && !alreadyUsed && (
        <motion.div animate={{ opacity: [0.5, 0, 0.5] }} transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 rounded-2xl border-2 border-red-400 pointer-events-none" />
      )}
    </motion.div>
  );
};

const PromosPage: React.FC = () => {
  const navigate = useNavigate();
  const { getCurrentUser, flashOffers, getBusiness, getMyReservations, getActiveCoupons } = useStore();
  const user = getCurrentUser();
  const [, setTick] = useState(0);
  const [notifications, setNotifications] = useState(() => getMockNotifications('customer'));
  const [historyOpen, setHistoryOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [activeGroupKey, setActiveGroupKey] = useState<string | null>(null);
  const { loading } = usePageLoad(700);

  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!user) return null;

  const activeCoupons = getActiveCoupons();
  const usedCouponIds = new Set(
    activeCoupons
      .filter(c => c.usedBy.includes(user.id))
      .map(c => c.id)
  );

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code)
      .then(() => { setCopiedCode(code); ow.success(`Código "${code}" copiado`); setTimeout(() => setCopiedCode(null), 2500); })
      .catch(() => ow.info(`Tu código: ${code}`));
  };

  const handleUseNow = (coupon: Coupon) => {
    // Navigate to home and pre-populate coupon code via sessionStorage
    sessionStorage.setItem('pendingCoupon', coupon.code);
    ow.success(`Cupón "${coupon.code}" listo`, {
      variant: 'coupon',
      description: 'Elige tu servicio y aplícalo en el paso de pago',
    });
    navigate('/home');
  };

  const handleShare = () => {
    const text = `¡Úsate mi código ${user.referralCode} en OptiWash y ambos ganamos S/ 10 en tu primer lavado! 🚗✨`;
    if (navigator.share) {
      navigator.share({ title: 'OptiWash', text, url: 'https://optiwash.pe' }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(text).then(() => ow.success('Enlace copiado para compartir'));
    }
  };

  const handleReserve = (offer: typeof flashOffers[0]) => {
    const business = getBusiness(offer.businessId);
    if (!business) { ow.error('Negocio no disponible'); return; }
    ow.success(`¡${offer.discountPct}% OFF aplicado en ${business.name}!`);
    navigate(`/reserve/${business.id}`);
  };

  const completedRes = getMyReservations().filter(r => r.status === 'completed');
  const savedTotal   = completedRes.reduce((s, r) =>
    s + r.totalAmount * (user.membership === 'max' ? 0.20 : user.membership === 'pro' ? 0.10 : 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-4 pb-3 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-1.5">
          <Droplets size={18} className="text-[#2563EB]" />
          <span className="font-extrabold text-gray-900">CleanSpot</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setHistoryOpen(true)}
            className="flex items-center gap-1 text-xs font-semibold text-[#2563EB] bg-blue-50 px-2.5 py-1.5 rounded-full">
            <History size={12} /> Historial
          </button>
          <NotificationsDropdown notifications={notifications}
            onMarkAllRead={() => setNotifications(ns => ns.map(n => ({ ...n, read: true })))}
            onItemClick={id => setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n))} />
        </div>
      </div>

      {loading ? (
        <div className="px-4 pt-5 space-y-4">
          <Skeleton className="h-36 rounded-3xl" />
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      ) : (
        <div className="px-4 pt-4 space-y-6">

          {/* ── HERO ─────────────────────────────────────────────────────── */}
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0A1628] via-[#0F2555] to-[#1D4ED8] p-5 pt-6">
            {/* bg decoration */}
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '18px 18px' }} />
            <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-white/5" />
            <div className="absolute -bottom-10 -left-10 w-56 h-56 rounded-full bg-white/5" />

            <div className="relative z-10">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles size={14} className="text-yellow-400" />
                    <span className="text-yellow-400 text-xs font-extrabold tracking-wide uppercase">Promos & Premios</span>
                  </div>
                  <h1 className="text-2xl font-black text-white leading-tight">
                    Hola, {user.name.split(' ')[0]} 👋
                  </h1>
                  <p className="text-blue-200 text-sm mt-0.5">Tienes <span className="text-white font-extrabold">{activeCoupons.filter(c => !usedCouponIds.has(c.id)).length} cupones</span> disponibles</p>
                </div>
                <div className="bg-white/10 backdrop-blur rounded-2xl px-3 py-2.5 text-center">
                  <p className="text-yellow-400 text-xl font-extrabold">{user.membership === 'max' ? '20%' : user.membership === 'pro' ? '10%' : '0%'}</p>
                  <p className="text-[9px] text-white/70 font-bold uppercase tracking-wide">Descuento<br/>tu plan</p>
                </div>
              </div>

              {/* Stats row */}
              <div className="flex gap-2 mt-4">
                <div className="flex-1 bg-white/10 rounded-2xl px-3 py-2.5">
                  <p className="text-white text-base font-extrabold">{formatCurrency(savedTotal)}</p>
                  <p className="text-[10px] text-white/60 font-semibold">Ahorrado</p>
                </div>
                <div className="flex-1 bg-white/10 rounded-2xl px-3 py-2.5">
                  <p className="text-white text-base font-extrabold">{completedRes.length * 25}</p>
                  <p className="text-[10px] text-white/60 font-semibold">Puntos</p>
                </div>
                <div className="flex-1 bg-white/10 rounded-2xl px-3 py-2.5">
                  <p className="text-white text-base font-extrabold">{completedRes.length}</p>
                  <p className="text-[10px] text-white/60 font-semibold">Servicios</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── CUPONES ──────────────────────────────────────────────────── */}
          {(() => {
            // ─ Clasificar cupones por categoría / temporada ─────────────
            type CouponGroup = {
              key: string;
              label: string;
              icon: React.ElementType;
              color: string;
              bgColor: string;
              coupons: Coupon[];
            };

            const classifyCoupon = (c: Coupon): string => {
              const badge = (c.badge ?? '').toLowerCase();
              const cats  = c.applicableCategories.map(x => x.toLowerCase());

              // Temporada / estacional
              if (badge.includes('temporada') || badge.includes('verano')
                || badge.includes('invierno') || badge.includes('navidad')
                || badge.includes('fiestas'))
                return 'temporada';

              // Bienvenida / primer uso
              if (badge.includes('bienvenida') || badge.includes('nuevo')
                || c.code.toLowerCase().includes('newuser')
                || c.code.toLowerCase().includes('nuevo'))
                return 'bienvenida';

              // Referidos
              if (badge.includes('referido') || c.code.toLowerCase().includes('referido'))
                return 'referido';

              // Categorías de servicio
              if (cats.includes('lavado'))                     return 'lavado';
              if (cats.includes('detallado') || cats.includes('especial')) return 'detallado';

              return 'general';
            };

            const GROUP_META: Record<string, Omit<CouponGroup, 'coupons' | 'key'>> = {
              lavado:     { label: 'Lavado',              icon: Droplets, color: 'text-blue-600',   bgColor: 'bg-blue-50' },
              detallado:  { label: 'Detallado & Especial', icon: Star,     color: 'text-purple-600', bgColor: 'bg-purple-50' },
              temporada:  { label: 'Temporada',           icon: Sparkles, color: 'text-amber-600',  bgColor: 'bg-amber-50' },
              bienvenida: { label: 'Bienvenida',          icon: Gift,     color: 'text-rose-500',   bgColor: 'bg-rose-50' },
              referido:   { label: 'Referidos',           icon: Users,    color: 'text-violet-600', bgColor: 'bg-violet-50' },
              general:    { label: 'General',             icon: Tag,      color: 'text-gray-600',   bgColor: 'bg-gray-100' },
            };

            const ORDER = ['temporada', 'lavado', 'detallado', 'bienvenida', 'referido', 'general'];

            const grouped: CouponGroup[] = ORDER
              .map(key => {
                const meta = GROUP_META[key];
                const coupons = activeCoupons.filter(c => classifyCoupon(c) === key);
                return { key, ...meta, coupons };
              })
              .filter(g => g.coupons.length > 0);

            // Tab state is at component level (activeGroupKey, setActiveGroupKey)

            const visibleGroups = activeGroupKey
              ? grouped.filter(g => g.key === activeGroupKey)
              : grouped;

            const availableCount = activeCoupons.filter(c => !usedCouponIds.has(c.id)).length;

            return (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-extrabold text-gray-900 flex items-center gap-2">
                    <Ticket size={16} className="text-[#2563EB]" /> Tus Cupones
                  </h2>
                  <span className="text-xs text-gray-400">{availableCount} activos · {usedCouponIds.size} usados</span>
                </div>

                {/* Filter pills */}
                {grouped.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-3 -mx-4 px-4 scrollbar-hide">
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setActiveGroupKey(null)}
                      className={cn(
                        'flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border-2 whitespace-nowrap transition-all shrink-0',
                        activeGroupKey === null
                          ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-md'
                          : 'border-gray-200 text-gray-500 hover:border-gray-300 bg-white'
                      )}>
                      <Tag size={11} /> Todos ({activeCoupons.length})
                    </motion.button>
                    {grouped.map(g => {
                      const Icon = g.icon;
                      const isActive = activeGroupKey === g.key;
                      return (
                        <motion.button key={g.key}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setActiveGroupKey(isActive ? null : g.key)}
                          className={cn(
                            'flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border-2 whitespace-nowrap transition-all shrink-0',
                            isActive
                              ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-md'
                              : 'border-gray-200 text-gray-500 hover:border-gray-300 bg-white'
                          )}>
                          <Icon size={11} /> {g.label} ({g.coupons.length})
                        </motion.button>
                      );
                    })}
                  </div>
                )}

                {activeCoupons.length === 0 ? (
                  <div className="bg-white rounded-2xl p-6 text-center border border-gray-100">
                    <Tag size={28} className="text-gray-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-gray-500">No hay cupones disponibles en este momento</p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <AnimatePresence mode="popLayout">
                      {visibleGroups.map(group => {
                        const GroupIcon = group.icon;
                        return (
                          <motion.div key={group.key}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 25 }}>
                            {/* Section header */}
                            <div className={cn('flex items-center gap-2 mb-2.5 px-1')}>
                              <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', group.bgColor)}>
                                <GroupIcon size={13} className={group.color} />
                              </div>
                              <div>
                                <p className={cn('text-sm font-extrabold text-gray-800')}>{group.label}</p>
                                <p className="text-[10px] text-gray-400 font-medium">
                                  {group.coupons.length} cupón{group.coupons.length !== 1 ? 'es' : ''}
                                  {group.key === 'temporada' && ' · Oferta estacional'}
                                  {group.key === 'lavado' && ' · Servicios de lavado'}
                                  {group.key === 'detallado' && ' · Detallado & Premium'}
                                  {group.key === 'bienvenida' && ' · Para nuevos usuarios'}
                                  {group.key === 'referido' && ' · Por recomendar amigos'}
                                  {group.key === 'general' && ' · Aplica a todo'}
                                </p>
                              </div>
                            </div>

                            {/* Coupon cards */}
                            <div className="space-y-3">
                              {group.coupons.map((coupon, i) => (
                                <CouponCard key={coupon.id} coupon={coupon} index={i}
                                  alreadyUsed={usedCouponIds.has(coupon.id)}
                                  copied={copiedCode === coupon.code}
                                  onCopy={() => handleCopy(coupon.code)}
                                  onUseNow={() => handleUseNow(coupon)}
                                />
                              ))}
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            );
          })()}

          {/* ── OFERTAS FLASH ─────────────────────────────────────────────── */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-extrabold text-gray-900 flex items-center gap-2">
                <Flame size={16} className="text-orange-500" /> Ofertas Flash
              </h2>
              <span className="text-xs text-gray-400 flex items-center gap-1"><Tag size={11} /> Lima</span>
            </div>

            <div className="space-y-4">
              {flashOffers.map((offer, idx) => {
                const expired   = new Date(offer.expiresAt) < new Date();
                const countdown = formatCountdown(offer.expiresAt);
                const isUrgent  = !expired && (countdown.startsWith('0:') || countdown.startsWith('00:'));
                const savings   = offer.originalPrice - offer.finalPrice;

                const CARD_ACCENTS = [
                  { border: 'border-blue-200', badge: 'from-[#2563EB] to-[#7C3AED]', timer: 'bg-blue-50 text-blue-700' },
                  { border: 'border-green-200', badge: 'from-emerald-500 to-teal-500', timer: 'bg-green-50 text-green-700' },
                  { border: 'border-orange-200', badge: 'from-orange-500 to-rose-500', timer: 'bg-orange-50 text-orange-700' },
                  { border: 'border-purple-200', badge: 'from-purple-500 to-pink-500', timer: 'bg-purple-50 text-purple-700' },
                  { border: 'border-cyan-200', badge: 'from-cyan-500 to-blue-500', timer: 'bg-cyan-50 text-cyan-700' },
                ];
                const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length];

                return (
                  <motion.div key={offer.id}
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06, type: 'spring', stiffness: 200, damping: 22 }}
                    className={cn('bg-white rounded-2xl border-2 overflow-hidden shadow-sm', accent.border, expired && 'opacity-60')}>

                    {/* Photo header */}
                    <div className="relative h-36 overflow-hidden">
                      <img onError={handleImgError} src={offer.photo} alt={offer.serviceTitle}
                        className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                      {/* Discount badge */}
                      <div className={cn('absolute top-3 left-3 bg-gradient-to-br text-white rounded-2xl px-3 py-1.5', accent.badge)}>
                        <p className="text-2xl font-black leading-none">{offer.discountPct}%</p>
                        <p className="text-[9px] font-extrabold tracking-widest opacity-90">DESCUENTO</p>
                      </div>

                      {/* Best seller badge */}
                      {offer.isBestSeller && (
                        <div className="absolute top-3 right-3 bg-gradient-to-r from-amber-400 to-orange-400 text-white text-[9px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1">
                          <TrendingUp size={9} /> MÁS PEDIDO
                        </div>
                      )}

                      {/* Bottom overlay: business name + service */}
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <p className="text-[10px] text-white/70 font-bold uppercase tracking-wide">{offer.businessName}</p>
                        <p className="text-white font-extrabold text-sm leading-tight">{offer.serviceTitle}</p>
                      </div>
                    </div>

                    {/* Timer bar */}
                    <div className={cn('px-3 py-2 flex items-center justify-between', isUrgent ? 'bg-red-50' : accent.timer)}>
                      <div className="flex items-center gap-1.5">
                        <Timer size={12} className={isUrgent ? 'text-red-500' : ''} />
                        <span className={cn('text-xs font-bold', isUrgent ? 'text-red-600' : '')}>
                          {expired ? 'Oferta expirada' : `Termina en:`}
                        </span>
                        {!expired && (
                          <span className={cn('font-mono text-xs font-extrabold', isUrgent ? 'text-red-600 animate-pulse' : '')}>
                            {countdown}
                          </span>
                        )}
                      </div>
                      {!expired && (
                        <span className="text-[10px] font-bold text-gray-400">
                          ¡Ahorra {formatCurrency(savings)}!
                        </span>
                      )}
                    </div>

                    {/* Price + CTA */}
                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-black text-gray-900">{formatCurrency(offer.finalPrice)}</span>
                          <span className="text-sm text-gray-400 line-through">{formatCurrency(offer.originalPrice)}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          {/* Simulated avatars */}
                          <div className="flex -space-x-1.5">
                            {['bg-blue-400','bg-green-400','bg-purple-400'].map((c, i) => (
                              <div key={i} className={cn('w-5 h-5 rounded-full border-2 border-white', c)} />
                            ))}
                          </div>
                          <span className="text-[10px] text-gray-400 font-semibold">+12 reservas hoy</span>
                        </div>
                      </div>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleReserve(offer)}
                        disabled={expired}
                        className={cn('flex items-center gap-1.5 font-extrabold text-sm px-5 py-3 rounded-2xl transition-all shrink-0',
                          expired
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : `bg-gradient-to-r ${accent.badge} text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-transform`)}>
                        {expired ? 'Expiró' : <><Zap size={14} /> Reservar</>}
                      </motion.button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* ── REFERIDOS ────────────────────────────────────────────────── */}
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="rounded-3xl overflow-hidden border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50">

            {/* Header */}
            <div className="bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-white/25 rounded-2xl flex items-center justify-center shrink-0">
                <Gift size={20} className="text-white" />
              </div>
              <div>
                <p className="font-extrabold text-white text-base">Recomienda y Gana</p>
                <p className="text-yellow-100 text-xs">S/ 10 por cada amigo que reserve</p>
              </div>
              <Trophy size={28} className="text-yellow-200 ml-auto shrink-0" />
            </div>

            <div className="px-5 py-4 space-y-4">
              {/* Steps */}
              <div className="flex items-stretch gap-0">
                {[
                  { icon: Share2, label: 'Comparte', desc: 'Envía tu código a un amigo' },
                  { icon: Users, label: 'Se registra', desc: 'Tu amigo crea su cuenta' },
                  { icon: Trophy, label: 'Ambos ganan', desc: 'S/ 10 de crédito para cada uno' },
                ].map((step, i, arr) => (
                  <React.Fragment key={i}>
                    <div className="flex-1 flex flex-col items-center text-center gap-1.5">
                      <div className="w-9 h-9 bg-amber-100 rounded-2xl flex items-center justify-center">
                        <step.icon size={15} className="text-amber-600" />
                      </div>
                      <p className="text-[11px] font-extrabold text-gray-800">{step.label}</p>
                      <p className="text-[10px] text-gray-400 leading-tight">{step.desc}</p>
                    </div>
                    {i < arr.length - 1 && (
                      <div className="flex items-center mt-4 px-1">
                        <ChevronRight size={14} className="text-amber-300" />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Code box */}
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-white rounded-2xl border-2 border-dashed border-amber-300 px-4 py-3">
                  <p className="text-[10px] text-amber-600 font-extrabold uppercase tracking-wider mb-0.5">Tu código personal</p>
                  <p className="font-mono font-extrabold text-xl text-gray-900 tracking-[0.2em]">{user.referralCode}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <motion.button whileTap={{ scale: 0.9 }} onClick={() => handleCopy(user.referralCode)}
                    className={cn('w-11 h-11 rounded-2xl flex items-center justify-center transition-all',
                      copiedCode === user.referralCode ? 'bg-green-500' : 'bg-amber-500 hover:bg-amber-600')}>
                    {copiedCode === user.referralCode
                      ? <CheckCircle2 size={16} className="text-white" />
                      : <Copy size={16} className="text-white" />}
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.9 }} onClick={handleShare}
                    className="w-11 h-11 bg-orange-500 hover:bg-orange-600 rounded-2xl flex items-center justify-center transition-all">
                    <Share2 size={16} className="text-white" />
                  </motion.button>
                </div>
              </div>

              <Button variant="primary" size="full" className="rounded-2xl gap-2 bg-gradient-to-r from-amber-500 to-orange-500 border-0 hover:from-amber-600 hover:to-orange-600"
                onClick={handleShare}>
                <Share2 size={15} /> Compartir con un amigo
              </Button>
            </div>
          </motion.div>

          {/* ── UPGRADE CTA ─────────────────────────────────────────────── */}
          {user.membership === 'free' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
              className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0F1F5C] to-[#2563EB] p-5">
              <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/5" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <Crown size={16} className="text-yellow-400" />
                  <span className="text-yellow-400 text-xs font-extrabold">PLAN PRO</span>
                </div>
                <p className="font-extrabold text-white text-lg leading-tight">Accede a más<br/>descuentos exclusivos</p>
                <div className="mt-3 space-y-1.5 mb-4">
                  {['10% OFF en todos los servicios','Acceso anticipado a ofertas flash','Cancela hasta 1h antes sin penalización'].map((perk, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-blue-100">
                      <CheckCircle2 size={12} className="text-green-400 shrink-0" /> {perk}
                    </div>
                  ))}
                </div>
                <Button className="bg-white text-[#2563EB] hover:bg-blue-50 rounded-2xl gap-2 font-extrabold border-0"
                  onClick={() => navigate('/plans')}>
                  Ver Plan Pro <ArrowRight size={14} />
                </Button>
              </div>
            </motion.div>
          )}

          {/* Disclaimer */}
          <div className="bg-white rounded-2xl p-3.5 border border-gray-100 flex items-start gap-2.5">
            <BadgePercent size={14} className="text-gray-400 mt-0.5 shrink-0" />
            <p className="text-xs text-gray-400 leading-relaxed">
              Promociones sujetas a disponibilidad por sucursal. Cupones de referidos no acumulables con ofertas flash. Precios incluyen IGV. CleanSpot se reserva el derecho de modificar o cancelar promociones sin previo aviso.
            </p>
          </div>
        </div>
      )}

      {/* ── HISTORY MODAL ─────────────────────────────────────────────────── */}
      <Modal isOpen={historyOpen} onClose={() => setHistoryOpen(false)} title="Historial de promociones" size="sm">
        <div className="p-5">
          {completedRes.length === 0 ? (
            <EmptyState icon={<History size={28} className="text-gray-300" />}
              title="Sin historial" desc="Aún no has completado servicios con descuento." />
          ) : (
            <div className="space-y-2.5">
              {completedRes.map(res => {
                const biz = getBusiness(res.businessId);
                const discount = res.totalAmount * (user.membership === 'max' ? 0.20 : user.membership === 'pro' ? 0.10 : 0);
                return (
                  <div key={res.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-8 h-8 bg-green-100 rounded-xl flex items-center justify-center shrink-0">
                      <CheckCircle2 size={14} className="text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">{biz?.name}</p>
                      <p className="text-xs text-gray-400">{formatDateLabel(res.date)}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-extrabold text-gray-800">{formatCurrency(res.totalAmount)}</p>
                      {discount > 0 && (
                        <p className="text-[10px] text-green-600 font-bold">-{formatCurrency(discount)} ahorrado</p>
                      )}
                    </div>
                  </div>
                );
              })}
              <div className="pt-2 border-t border-gray-100 flex justify-between items-center">
                <p className="text-xs font-bold text-gray-500">Total ahorrado con tu plan</p>
                <p className="text-base font-extrabold text-green-600">{formatCurrency(savedTotal)}</p>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default PromosPage;
