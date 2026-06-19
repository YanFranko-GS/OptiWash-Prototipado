import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Check, X, Crown, Percent, Calendar, Zap, Shield, Award, ChevronRight, Star, Users, Droplets, ArrowRight, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useStore } from '../../stores/appStore';
import { Button, Modal, Input, NotificationsDropdown, Badge } from '../../components/ui';
import { cn, getMockNotifications } from '../../utils';

const PLAN_DATA = {
  free: {
    price: 0, priceYear: 0, color: 'text-gray-600', bg: 'bg-gray-50', border: 'border-gray-200',
    label: 'Free', badge: null,
    features: [
      { text: '10% de descuento en servicios', included: false },
      { text: 'Hasta 2 reservas activas al mes', included: false },
      { text: 'Cancelación sin restricciones', included: false },
      { text: 'Acceso anticipado a ofertas flash', included: false },
      { text: 'Insignia de membresía en perfil', included: false },
      { text: 'Reservas básicas', included: true },
      { text: 'Mapa de carwashes', included: true },
    ],
  },
  pro: {
    price: 19.90, priceYear: 203, color: 'text-[#2563EB]', bg: 'bg-[#EFF6FF]', border: 'border-[#BFDBFE]',
    label: 'Pro', badge: 'Recomendado',
    features: [
      { text: '10% de descuento en todos los servicios', included: true },
      { text: 'Reservas ilimitadas sin restricciones', included: true },
      { text: 'Cancelación hasta 1 hora antes', included: true },
      { text: 'Acceso anticipado a ofertas flash', included: true },
      { text: 'Insignia Pro en perfil', included: true },
      { text: 'Soporte prioritario', included: true },
      { text: 'Historial avanzado de servicios', included: true },
    ],
  },
  max: {
    price: 34.90, priceYear: 356, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200',
    label: 'Max', badge: 'Élite',
    features: [
      { text: '20% de descuento en todos los servicios', included: true },
      { text: 'Reservas ilimitadas con prioridad máxima', included: true },
      { text: 'Cancelación hasta 15 minutos antes', included: true },
      { text: 'Acceso anticipado + ofertas exclusivas', included: true },
      { text: 'Insignia Max + perfil destacado', included: true },
      { text: 'Gestor de cuenta dedicado', included: true },
      { text: 'Descuentos en socios fuera de la app', included: true },
    ],
  },
};

const TESTIMONIALS = [
  { name: 'Carlos M.', plan: 'Pro', text: 'Ahorro un promedio de S/18 al mes. El plan Pro se paga solo en 2 lavadas.', rating: 5 },
  { name: 'Valeria R.', plan: 'Pro', text: 'La cancelación flexible me salvó varias veces. Imprescindible.', rating: 5 },
  { name: 'Pedro S.', plan: 'Max', text: 'El 20% de descuento con el plan Max es increíble. Ya no voy a ningún otro carwash.', rating: 5 },
];

const FAQS = [
  { q: '¿Puedo cancelar mi suscripción en cualquier momento?', a: 'Sí, puedes cancelar cuando quieras. Mantendras los beneficios hasta el final del período pagado.' },
  { q: '¿El descuento aplica en todos los negocios?', a: 'Aplica en todos los negocios aprobados por CleanSpot. Más de 250 carwashes en Lima.' },
  { q: '¿Cómo funciona el pago anual?', a: 'Pagas por adelantado 12 meses y obtienes un 15% de descuento adicional sobre el precio mensual.' },
  { q: '¿Qué pasa si soy usuario Free y quiero cancelar?', a: 'Los usuarios Free pueden cancelar reservas pagando una penalización del 50% si es en menos de 2 horas.' },
];

const PlansPage: React.FC = () => {
  const navigate = useNavigate();
  const { getCurrentUser, upgradeMembership } = useStore();
  const user = getCurrentUser();
  const [billing, setBilling] = useState<'mensual' | 'anual'>('mensual');
  const [payOpen, setPayOpen] = useState(false);
  const [targetPlan, setTargetPlan] = useState<'pro' | 'max'>('pro');
  const [card, setCard] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [notifications, setNotifications] = useState(() => getMockNotifications('customer'));

  if (!user) return null;

  const handleSubscribe = () => {
    if (card.replace(/\s/g, '').length < 16) { toast.error('Número de tarjeta inválido'); return; }
    upgradeMembership(user.id, targetPlan);
    toast.success(`¡Bienvenido al Plan ${PLAN_DATA[targetPlan].label}! 🎉`);
    setPayOpen(false);
    navigate('/profile');
  };

  const openPayment = (plan: 'pro' | 'max') => {
    if (user.membership === plan) { toast.info('Ya tienes este plan activo'); return; }
    setTargetPlan(plan);
    setPayOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-4 pb-3 flex items-center justify-between sticky top-0 z-20">
        <button onClick={() => navigate(-1)} className="p-1.5 -ml-1.5 rounded-lg hover:bg-gray-100">
          <ChevronLeft size={20} className="text-gray-600" />
        </button>
        <div className="flex items-center gap-1.5">
          <Droplets size={18} className="text-[#2563EB]" />
          <span className="font-extrabold text-gray-900">CleanSpot</span>
        </div>
        <div className="flex items-center gap-2">
          <NotificationsDropdown notifications={notifications}
            onMarkAllRead={() => setNotifications(ns => ns.map(n => ({ ...n, read: true })))}
            onItemClick={(id) => setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n))} />
          <div className="w-7 h-7 bg-[#2563EB]/10 rounded-full flex items-center justify-center text-xs font-bold text-[#2563EB]">
            {user.name.charAt(0)}
          </div>
        </div>
      </div>

      {/* Hero */}
      <div className="px-4 pt-6 text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-[#2563EB] to-[#7C3AED] rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200">
          <Crown size={30} className="text-white" />
        </div>
        <h1 className="text-2xl font-extrabold text-gray-900">Elige tu plan</h1>
        <p className="text-sm text-gray-500 mt-1.5 max-w-xs mx-auto">
          Invierte en tu auto. Con Pro recuperas el costo en la primera lavada premium.
        </p>

        {/* Current plan badge */}
        <div className="inline-flex items-center gap-1.5 mt-3 bg-gray-100 rounded-full px-3 py-1.5">
          <span className="text-xs text-gray-500">Plan actual:</span>
          <span className={cn('text-xs font-bold', PLAN_DATA[user.membership].color)}>
            {PLAN_DATA[user.membership].label}
          </span>
          {user.membership !== 'free' && <Check size={11} className="text-green-500" />}
        </div>
      </div>

      {/* Billing toggle */}
      <div className="px-4 mt-5">
        <div className="bg-white rounded-2xl p-1.5 flex shadow-sm border border-gray-100">
          <button onClick={() => setBilling('mensual')}
            className={cn('flex-1 py-2.5 rounded-xl text-sm font-bold transition-all', billing === 'mensual' ? 'bg-[#2563EB] text-white shadow-sm' : 'text-gray-500')}>
            Mensual
          </button>
          <button onClick={() => setBilling('anual')} className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-all relative">
            <span className={billing === 'anual' ? 'text-white' : 'text-gray-500'}>Anual</span>
            {billing === 'anual' && <div className="absolute inset-0 bg-[#2563EB] rounded-xl -z-10" />}
            <span className="absolute -top-2 -right-1 bg-green-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">-15%</span>
          </button>
        </div>
      </div>

      {/* Plan cards */}
      <div className="px-4 mt-5 space-y-4">
        {(['free','pro','max'] as const).map((planKey, idx) => {
          const plan    = PLAN_DATA[planKey];
          const isCurrent = user.membership === planKey;
          const price   = billing === 'anual' ? (plan.priceYear / 12) : plan.price;

          return (
            <motion.div key={planKey} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.08 }}
              className={cn('bg-white rounded-2xl border-2 p-5 relative', plan.border, isCurrent ? 'ring-2 ring-[#2563EB]' : '')}>
              {plan.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#2563EB] text-white text-xs font-bold px-4 py-1 rounded-full shadow-sm">
                  {plan.badge}
                </span>
              )}
              {isCurrent && (
                <span className="absolute -top-3 right-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                  Tu plan
                </span>
              )}

              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className={cn('text-lg font-extrabold flex items-center gap-1.5', plan.color)}>
                    {planKey === 'free' ? <Droplets size={16} /> : planKey === 'pro' ? <Award size={16} /> : <Crown size={16} />}
                    Plan {plan.label}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {planKey === 'free' ? 'Perfecto para empezar' : planKey === 'pro' ? 'Para conductores frecuentes' : 'Para el mejor cuidado'}
                  </p>
                </div>
                <div className="text-right">
                  {plan.price > 0 ? (
                    <>
                      <p className={cn('text-2xl font-extrabold', plan.color)}>
                        S/{price.toFixed(2)}
                        <span className="text-sm font-medium text-gray-400">/mes</span>
                      </p>
                      {billing === 'anual' && (
                        <p className="text-xs text-green-600 font-semibold">S/{plan.priceYear}/año</p>
                      )}
                    </>
                  ) : (
                    <p className="text-2xl font-extrabold text-gray-400">Gratis</p>
                  )}
                </div>
              </div>

              <div className="space-y-2 mb-4">
                {plan.features.map((f, i) => (
                  <div key={i} className="flex items-start gap-2">
                    {f.included
                      ? <Check size={14} className="text-green-500 mt-0.5 shrink-0" />
                      : <X size={14} className="text-red-400 mt-0.5 shrink-0" />}
                    <span className={cn('text-sm', f.included ? 'text-gray-700' : 'text-gray-400')}>{f.text}</span>
                  </div>
                ))}
              </div>

              {planKey !== 'free' ? (
                isCurrent ? (
                  <div className="w-full py-3 bg-green-50 rounded-xl text-center text-green-600 text-sm font-bold flex items-center justify-center gap-1.5">
                    <Check size={15} /> Plan activo
                  </div>
                ) : (
                  <button onClick={() => openPayment(planKey)}
                    className={cn('w-full py-3 rounded-xl text-sm font-bold text-white transition-all',
                      planKey === 'pro' ? 'bg-[#2563EB] hover:bg-[#1D4ED8]' : 'bg-purple-600 hover:bg-purple-700')}>
                    {user.membership === 'free' ? 'Suscribirme ahora' : 'Cambiar a ' + plan.label} →
                  </button>
                )
              ) : (
                <div className="w-full py-2.5 border border-gray-200 rounded-xl text-center text-gray-400 text-sm">
                  {isCurrent ? 'Plan actual' : 'Plan básico'}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Trust indicators */}
      <div className="px-4 mt-6">
        <div className="bg-white rounded-2xl p-4 flex items-center gap-3 border border-gray-100">
          <Shield size={20} className="text-green-500 shrink-0" />
          <div>
            <p className="text-sm font-bold text-gray-800">Pago 100% seguro</p>
            <p className="text-xs text-gray-400">Procesado por Niubiz · Tus datos están protegidos</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 mt-3">
          {[
            { icon: Users, label: '+12,000', sub: 'miembros Pro' },
            { icon: Star, label: '4.9/5', sub: 'calificación' },
            { icon: Zap, label: '24h', sub: 'activación' },
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-2xl p-3 text-center border border-gray-100">
              <item.icon size={16} className="text-[#2563EB] mx-auto mb-1" />
              <p className="text-base font-extrabold text-gray-900">{item.label}</p>
              <p className="text-[10px] text-gray-400">{item.sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Testimonials */}
      <div className="px-4 mt-6">
        <h2 className="font-extrabold text-gray-900 mb-3">Lo que dicen nuestros miembros</h2>
        <div className="space-y-3">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-[#2563EB]/10 rounded-full flex items-center justify-center text-xs font-bold text-[#2563EB]">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">{t.name}</p>
                  <Badge color="blue" className="text-[9px]">Plan {t.plan}</Badge>
                </div>
                <div className="ml-auto flex">
                  {Array.from({ length: t.rating }).map((_, j) => <Star key={j} size={11} className="text-yellow-400 fill-yellow-400" />)}
                </div>
              </div>
              <p className="text-sm text-gray-600 italic">"{t.text}"</p>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="px-4 mt-6">
        <h2 className="font-extrabold text-gray-900 mb-3">Preguntas frecuentes</h2>
        <div className="space-y-2">
          {FAQS.map((faq, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-4 py-3.5 text-left">
                <span className="text-sm font-semibold text-gray-800 flex-1 pr-2">{faq.q}</span>
                <ChevronRight size={15} className={cn('text-gray-400 transition-transform shrink-0', openFaq === i && 'rotate-90')} />
              </button>
              {openFaq === i && (
                <div className="px-4 pb-4 text-sm text-gray-500 border-t border-gray-50 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-6 mt-4 text-xs text-gray-400">
        <p>© 2026 CleanSpot Lima · Todos los derechos reservados.</p>
        <div className="flex justify-center gap-4 mt-1.5"><span>Privacidad</span><span>Términos</span><span>Ayuda</span></div>
      </div>

      {/* Payment modal */}
      <Modal isOpen={payOpen} onClose={() => setPayOpen(false)} title={`Suscribirse a Plan ${PLAN_DATA[targetPlan].label}`} size="sm">
        <div className="p-6 space-y-4">
          <div className={cn('rounded-2xl p-3 flex items-center gap-3', PLAN_DATA[targetPlan].bg)}>
            <Crown size={18} className={PLAN_DATA[targetPlan].color} />
            <div>
              <p className={cn('font-bold text-sm', PLAN_DATA[targetPlan].color)}>Plan {PLAN_DATA[targetPlan].label}</p>
              <p className="text-xs text-gray-500">S/{billing === 'mensual' ? PLAN_DATA[targetPlan].price.toFixed(2) + '/mes' : (PLAN_DATA[targetPlan].priceYear / 12).toFixed(2) + '/mes (anual)'}</p>
            </div>
          </div>
          <Input label="Número de tarjeta" placeholder="0000 0000 0000 0000" value={card}
            onChange={e => setCard(e.target.value.replace(/[^\d]/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim())} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Vencimiento" placeholder="MM/AA" />
            <Input label="CVV" placeholder="123" />
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Lock size={11} />
            <span>Pago simulado · Procesado por Niubiz · Sin cargo real</span>
          </div>
          <Button variant="primary" size="full" onClick={handleSubscribe} className="rounded-full">
            Confirmar suscripción
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default PlansPage;
