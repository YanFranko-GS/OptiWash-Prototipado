import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gift, Copy, Share2, TrendingUp, Clock, Ticket, Star, CheckCircle2, ChevronRight, History, Users, Zap, Tag, CalendarCheck, Droplets, Trophy, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useStore } from '../../stores/appStore';
import { formatCountdown, formatCurrency, cn, getMockNotifications } from '../../utils';
import { Badge, NotificationsDropdown, Modal, EmptyState, Card, Button } from '../../components/ui';

const ACTIVE_COUPONS = [
  { code: 'CLEAN20', title: '20% OFF', desc: 'En cualquier lavado exterior', daysLeft: 2, color: 'from-[#2563EB] to-[#7C3AED]' },
  { code: 'PROWEEK', title: 'S/ 15.00', desc: 'Descuento directo en siguiente visita', daysLeft: 5, color: 'from-emerald-500 to-teal-600' },
  { code: 'NEWUSER', title: '1er lavado', desc: 'Lavado básico gratis (hasta S/25)', daysLeft: 30, color: 'from-orange-500 to-pink-500' },
];

const HOW_IT_WORKS = [
  { icon: Gift, title: 'Comparte tu código', desc: 'Envíalo a amigos que no usen CleanSpot aún.' },
  { icon: Users, title: 'Ellos se registran', desc: 'Tu amigo crea una cuenta con tu código de referido.' },
  { icon: Trophy, title: 'Tú ganas S/10', desc: 'El crédito se aplica en tu siguiente reserva.' },
];

const PromosPage: React.FC = () => {
  const navigate = useNavigate();
  const { getCurrentUser, flashOffers, getBusiness, getMyReservations } = useStore();
  const user = getCurrentUser();
  const [, setTick] = useState(0);
  const [notifications, setNotifications] = useState(() => getMockNotifications('customer'));
  const [historyOpen, setHistoryOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!user) return null;

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    toast.success(`Código "${code}" copiado`);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleReserve = (offer: typeof flashOffers[0]) => {
    const business = getBusiness(offer.businessId);
    if (!business) { toast.error('Negocio no disponible'); return; }
    toast.success(`Aplicando ${offer.discountPct}% OFF en ${business.name}`);
    navigate(`/reserve/${business.id}`);
  };

  const completedRes = getMyReservations().filter(r => r.status === 'completed');
  const savedTotal   = completedRes.reduce((s, r) => s + r.totalAmount * (user.membership === 'max' ? 0.20 : user.membership === 'pro' ? 0.10 : 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-4 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Droplets size={18} className="text-[#2563EB]" />
          <span className="font-extrabold text-gray-900">CleanSpot</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setHistoryOpen(true)} className="flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
            <History size={13} /> Historial
          </button>
          <NotificationsDropdown notifications={notifications}
            onMarkAllRead={() => setNotifications(ns => ns.map(n => ({ ...n, read: true })))}
            onItemClick={(id) => setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n))} />
          <div className="w-7 h-7 bg-[#2563EB]/10 rounded-full flex items-center justify-center text-xs font-bold text-[#2563EB]">
            {user.name.charAt(0)}
          </div>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-6">
        {/* Page title */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
              <Gift size={20} className="text-[#2563EB]" /> Promos & Premios
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">Descuentos, referidos y ofertas exclusivas</p>
          </div>
        </div>

        {/* Savings banner */}
        {savedTotal > 0 && (
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-4 text-white flex items-center gap-3">
            <Trophy size={24} className="shrink-0" />
            <div>
              <p className="font-extrabold">¡Has ahorrado {formatCurrency(savedTotal)}!</p>
              <p className="text-xs opacity-80">Gracias a tu plan {user.membership.toUpperCase()} y descuentos acumulados.</p>
            </div>
          </div>
        )}

        {/* Active coupons */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-extrabold text-gray-900 flex items-center gap-2"><Ticket size={16} className="text-[#2563EB]" /> Tus Cupones Activos</h2>
            <Badge color="green">{ACTIVE_COUPONS.length} disponibles</Badge>
          </div>
          <div className="space-y-3">
            {ACTIVE_COUPONS.map((coupon, i) => (
              <motion.div key={coupon.code} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}
                className={cn('bg-gradient-to-r rounded-2xl p-4 text-white relative overflow-hidden', coupon.color)}>
                {/* Decorative circles */}
                <div className="absolute -right-6 top-1/2 -translate-y-1/2 w-24 h-24 bg-white/10 rounded-full" />
                <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-14 h-14 bg-white/10 rounded-full" />
                <div className="flex items-start justify-between relative z-10">
                  <div>
                    <Badge className="bg-white/20 text-white border-0 mb-1.5 text-[10px]">{coupon.code}</Badge>
                    <p className="text-2xl font-extrabold">{coupon.title}</p>
                    <p className="text-xs opacity-80 mt-0.5">{coupon.desc}</p>
                    <p className="text-xs opacity-70 mt-2 flex items-center gap-1">
                      <Clock size={10} /> Vence en {coupon.daysLeft} día{coupon.daysLeft !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <button onClick={() => handleCopy(coupon.code)}
                    className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center hover:bg-white/30 shrink-0">
                    {copiedCode === coupon.code ? <CheckCircle2 size={15} /> : <Copy size={15} />}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Referral section */}
        <div className="bg-[#EFF6FF] rounded-2xl p-4 border border-[#BFDBFE]">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
              <Gift size={18} className="text-[#2563EB]" />
            </div>
            <div>
              <h2 className="font-extrabold text-gray-900">Recomienda y Gana</h2>
              <p className="text-xs text-gray-500">Gana S/10 por cada amigo que se una</p>
            </div>
          </div>

          {/* How it works */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={i} className="bg-white rounded-xl p-2.5 text-center">
                <div className="w-8 h-8 bg-[#EFF6FF] rounded-lg flex items-center justify-center mx-auto mb-1.5">
                  <step.icon size={14} className="text-[#2563EB]" />
                </div>
                <p className="text-[10px] font-bold text-gray-800 leading-tight">{step.title}</p>
                <p className="text-[10px] text-gray-400 mt-0.5 leading-tight hidden sm:block">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border-2 border-dashed border-[#BFDBFE] p-3 flex items-center justify-between mb-3">
            <div>
              <p className="text-[10px] text-gray-400 font-semibold uppercase">Tu código personal</p>
              <p className="text-xl font-extrabold text-[#2563EB] tracking-widest">{user.referralCode}</p>
            </div>
            <button onClick={() => handleCopy(user.referralCode)}
              className="flex items-center gap-1.5 bg-[#2563EB] text-white text-xs font-bold px-3 py-2 rounded-xl">
              {copiedCode === user.referralCode ? <CheckCircle2 size={12} /> : <Copy size={12} />} Copiar
            </button>
          </div>

          <button onClick={() => { handleCopy(user.referralCode); toast.success('¡Enlace listo para compartir!'); }}
            className="w-full bg-[#2563EB] text-white rounded-full py-3 font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#1D4ED8]">
            <Share2 size={15} /> Compartir código
          </button>
        </div>

        {/* Flash offers */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-extrabold text-gray-900 flex items-center gap-2">
              <Zap size={16} className="text-orange-500" /> Ofertas Flash
            </h2>
            <span className="text-xs text-gray-400 flex items-center gap-1"><Tag size={11} /> Lima, Perú</span>
          </div>

          <div className="space-y-3">
            {flashOffers.map((offer, idx) => {
              const expired = new Date(offer.expiresAt) < new Date();
              const urgency  = !expired && formatCountdown(offer.expiresAt).startsWith('0');
              const borderColors = ['border-red-100', 'border-green-100', 'border-orange-100'];
              const bgColors     = ['bg-red-50/50', 'bg-green-50/50', 'bg-orange-50/50'];

              return (
                <motion.div key={offer.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.07 }}
                  className={cn('rounded-2xl border-2 overflow-hidden bg-white', borderColors[idx % borderColors.length])}>
                  {/* Timer header */}
                  <div className={cn('px-3 py-2 flex items-center justify-between', bgColors[idx % bgColors.length])}>
                    <span className={cn('text-xs font-bold flex items-center gap-1.5', urgency ? 'text-red-600 animate-pulse' : 'text-gray-500')}>
                      <Clock size={12} /> Vence en: <span className="font-mono">{expired ? '00:00:00' : formatCountdown(offer.expiresAt)}</span>
                    </span>
                    {offer.isBestSeller && (
                      <span className="bg-red-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <TrendingUp size={9} /> MÁS VENDIDO
                      </span>
                    )}
                  </div>

                  <div className="p-3 flex items-center gap-3">
                    <img src={offer.photo} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] text-gray-400 font-bold uppercase">{offer.businessName}</p>
                      <p className="font-bold text-gray-900 text-sm leading-tight">{offer.serviceTitle}</p>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="text-lg font-extrabold text-[#2563EB]">{offer.discountPct}% OFF</span>
                        <span className="text-xs text-gray-400 line-through">S/{offer.originalPrice.toFixed(2)}</span>
                      </div>
                      <p className="text-sm font-extrabold text-gray-800">S/ {offer.finalPrice.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="px-3 pb-3 flex items-center justify-between">
                    <div className="flex items-center -space-x-1.5">
                      {[1,2,3].map(i => (
                        <div key={i} className="w-5 h-5 rounded-full bg-gray-300 border-2 border-white" />
                      ))}
                      <span className="text-xs text-gray-400 ml-2">+12 hoy</span>
                    </div>
                    <button onClick={() => handleReserve(offer)} disabled={expired}
                      className={cn('flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-full transition-colors',
                        expired ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]')}>
                      {expired ? 'Expirado' : <><Zap size={11} /> Reservar</>}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="bg-gray-100 rounded-2xl p-3 text-xs text-gray-500 flex items-start gap-2">
          <Star size={12} className="text-gray-400 mt-0.5 shrink-0" />
          <p>Las promociones están sujetas a disponibilidad por sucursal. Los cupones de referidos no son acumulables con ofertas flash. Los precios incluyen IGV.</p>
        </div>

        {/* Upgrade CTA */}
        {user.membership === 'free' && (
          <div className="bg-gradient-to-r from-[#1E3A8A] to-[#2563EB] rounded-2xl p-4 text-white">
            <div className="flex items-center gap-2 mb-2">
              <Tag size={18} className="text-yellow-300" />
              <p className="font-extrabold">Accede a ofertas exclusivas Pro</p>
            </div>
            <p className="text-xs opacity-80">Con el plan Pro obtienes acceso anticipado a todas las ofertas flash, además de 10% de descuento permanente.</p>
            <button onClick={() => navigate('/plans')}
              className="mt-3 bg-white text-[#2563EB] text-xs font-extrabold px-4 py-2 rounded-full flex items-center gap-1.5">
              Ver Plan Pro <ArrowRight size={12} />
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="text-center py-3 text-xs text-gray-400">
          <p>© 2026 CleanSpot Lima · Todos los derechos reservados.</p>
          <div className="flex justify-center gap-4 mt-1.5"><span>Privacidad</span><span>Términos</span><span>Ayuda</span></div>
        </div>
      </div>

      {/* History modal */}
      <Modal isOpen={historyOpen} onClose={() => setHistoryOpen(false)} title="Historial de promociones" size="sm">
        <div className="p-6">
          {completedRes.length === 0 ? (
            <EmptyState icon={<History size={24} />} title="Sin historial" desc="Aún no has completado servicios." />
          ) : (
            <div className="space-y-2">
              {completedRes.map(res => {
                const biz = getBusiness(res.businessId);
                return (
                  <div key={res.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <CheckCircle2 size={16} className="text-green-500 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">{biz?.name}</p>
                      <p className="text-xs text-gray-400">{new Date(res.date).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                    </div>
                    <Badge color="green">{formatCurrency(res.totalAmount)}</Badge>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default PromosPage;
