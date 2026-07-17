import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings, Mail, Phone, CreditCard, Ticket, ChevronRight, MapPin,
  Star, Crown, Car, Plus, Trash2, LogOut, Save, User as UserIcon,
  ShieldCheck, Calendar, Edit3, Gift, Bell, HelpCircle, Droplets,
  TrendingUp, BadgeCheck, ArrowRight, Lock, Eye, EyeOff, Copy,
  CheckCircle, ChevronDown, ChevronUp, X, ExternalLink, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ow } from '../../utils/ow';
import { useStore } from '../../stores/appStore';
import { formatCurrency, cn, handleImgError, formatDateLabel } from '../../utils';
import { Badge, Modal, ConfirmModal, Input, Button, Card, RatingStars } from '../../components/ui';
import { useApiCall } from '../../hooks/useApiCall';
import { ProfileSkeleton } from '../../components/SkeletonScreens';
import { usePageLoad } from '../../hooks/usePageLoad';
import { CardForm, type CardFormValue } from '../../components/payments/CardForm';

// ─── Config ──────────────────────────────────────────────────────────────────

const MEMBERSHIP_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string; perks: string[] }> = {
  free: {
    label: 'Plan Free', color: 'text-gray-600', bg: 'bg-gray-100', icon: '○',
    perks: ['Reservas básicas', 'Hasta 2 reservas activas', 'Sin descuentos', 'Cancelación sin posibilidad de reembolso'],
  },
  pro: {
    label: 'Plan Pro', color: 'text-[#2563EB]', bg: 'bg-[#EFF6FF]', icon: '◆',
    perks: ['10% descuento en todos los servicios', 'Cancela hasta 1h antes sin penalización', 'Reservas ilimitadas', 'Acceso anticipado a ofertas flash'],
  },
  max: {
    label: 'Plan Max', color: 'text-purple-600', bg: 'bg-purple-50', icon: '★',
    perks: ['20% descuento en todos los servicios', 'Cancela hasta 15 min antes sin penalización', 'Prioridad máxima en reservas', 'Gestor de cuenta dedicado'],
  },
};

const FAQ_ITEMS = [
  { q: '¿Cómo cancelo una reserva?', a: 'Ve a "Mis Reservas", toca la reserva activa y pulsa "Cancelar". La política de penalización depende de tu plan.' },
  { q: '¿Qué pasa si llego tarde?', a: 'El negocio puede conservar tu turno hasta 15 minutos después de la hora pactada. Si llegas más tarde, la reserva puede ser anulada sin reembolso.' },
  { q: '¿Cómo funciona el pago con Yape/Plin?', a: 'Al confirmar tu reserva verás un código QR. Escanéalo desde tu app Yape o Plin y el pago se acredita instantáneamente.' },
  { q: '¿Cómo acumulo puntos de fidelidad?', a: 'Cada servicio completado suma 25 puntos. Al llegar a 500 puntos recibes un descuento de S/ 10 en tu próxima reserva.' },
  { q: '¿Puedo cambiar mi método de pago después de reservar?', a: 'No, el método de pago queda registrado al confirmar. Para cambiarlo deberías cancelar y volver a reservar.' },
  { q: '¿Cómo reporto un problema con un servicio?', a: 'Deja una reseña con calificación baja. También puedes contactar a soporte desde esta sección con el botón de ayuda.' },
];

// ─── Sub-secciones ────────────────────────────────────────────────────────────

type Section = 'main' | 'edit' | 'vehicles' | 'payments' | 'stats' | 'notifications' | 'security' | 'help' | 'reviews';

// ─── Component ────────────────────────────────────────────────────────────────

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { getCurrentUser, getMyReservations, getBusiness, updateUser, logout,
    addVehicle, removeVehicle, addPaymentMethod, removePaymentMethod } = useStore();
  const allReviews = useStore(s => s.reviews);
  const user = getCurrentUser();
  const allRes = getMyReservations();
  const completed = allRes.filter(r => r.status === 'completed').sort((a, b) => b.date.localeCompare(a.date));
  const myReviews = allReviews.filter(r => r.customerId === user?.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const [section, setSection] = useState<Section>('main');
  const [logoutOpen, setLogoutOpen] = useState(false);

  // Edit profile state
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');

  // Vehicles
  const [newVehicle, setNewVehicle] = useState({ plate: '', brand: '', model: '' });

  // Payments
  const [newCard, setNewCard] = useState<CardFormValue>({ number: '', name: '', expiry: '', cvv: '', brand: null, last4: '', valid: false });
  const [cardFormKey, setCardFormKey] = useState(0);

  // Security
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass]         = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass]         = useState(false);

  // Notifications toggles
  const [notifReservas, setNotifReservas]   = useState(true);
  const [notifOfertas, setNotifOfertas]     = useState(true);
  const [notifRecordatorio, setNotifRecordatorio] = useState(true);
  const [notifEmail, setNotifEmail]         = useState(false);

  // Help FAQ
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Async hooks
  const { run: runSave, loading: saving }       = useApiCall<void>();
  const { run: runPassSave, loading: savingPass } = useApiCall<void>();
  const { loading: pageLoading }                 = usePageLoad(750);

  if (!user) return null;
  if (pageLoading) return <ProfileSkeleton />;

  const vehicles      = user.vehicles ?? [];
  const paymentMethods = user.paymentMethods ?? [];
  const memCfg        = MEMBERSHIP_CONFIG[user.membership];
  const loyaltyPts    = completed.length * 25;
  const nextReward    = Math.ceil(Math.max(loyaltyPts + 1, 1) / 500) * 500;
  const totalSpent    = completed.reduce((s, r) => s + r.totalAmount, 0);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleSave = () => {
    if (!name.trim()) { ow.error('El nombre no puede estar vacío'); return; }
    runSave(
      () => { updateUser(user.id, { name: name.trim(), phone: phone.trim() }); setSection('main'); },
      { loadingMsg: 'Guardando perfil…', successMsg: 'Perfil actualizado', minMs: 700 }
    );
  };

  const handleAddVehicle = () => {
    const plate = newVehicle.plate.trim().toUpperCase();
    if (!plate || !newVehicle.brand || !newVehicle.model) { ow.error('Completa todos los campos del vehículo'); return; }
    if (!/^[A-Z0-9]{3}-\d{3}$/.test(plate) && !/^[A-Z0-9]{6}$/.test(plate)) {
      ow.error('Formato de placa inválido (ej: ABC-123)'); return;
    }
    addVehicle(user.id, { ...newVehicle, plate });
    ow.success('Vehículo registrado', { variant: 'vehicle', description: 'Se mostrará en tu próxima reserva' });
    setNewVehicle({ plate: '', brand: '', model: '' });
  };

  const handleAddCard = () => {
    if (!newCard.valid || !newCard.brand) { ow.error('Completa correctamente los datos de la tarjeta'); return; }
    addPaymentMethod(user.id, { brand: newCard.brand, last4: newCard.last4, expiry: newCard.expiry, holderName: newCard.name });
    ow.success('Tarjeta guardada', { variant: 'payment', description: 'Disponible para tus próximas reservas' });
    setNewCard({ number: '', name: '', expiry: '', cvv: '', brand: null, last4: '', valid: false });
    setCardFormKey(k => k + 1);
  };

  const handleChangePassword = () => {
    if (!currentPass) { ow.error('Ingresa tu contraseña actual'); return; }
    if (currentPass !== user.password) { ow.error('Contraseña actual incorrecta'); return; }
    if (newPass.length < 6) { ow.error('La nueva contraseña debe tener al menos 6 caracteres'); return; }
    if (newPass !== confirmPass) { ow.error('Las contraseñas no coinciden'); return; }
    runPassSave(
      () => { updateUser(user.id, { password: newPass }); setCurrentPass(''); setNewPass(''); setConfirmPass(''); },
      { loadingMsg: 'Actualizando contraseña…', successMsg: '¡Contraseña actualizada correctamente!', minMs: 900 }
    );
  };

  const handleCopyReferral = () => {
    navigator.clipboard?.writeText(user.referralCode)
      .then(() => ow.success(`Código ${user.referralCode} copiado`))
      .catch(() => ow.info(`Tu código: ${user.referralCode}`));
  };

  const saveNotifications = () => {
    runSave(
      () => {},
      { loadingMsg: 'Guardando preferencias…', successMsg: 'Preferencias de notificación guardadas', minMs: 600 }
    );
  };

  // ── Back header shared component ──────────────────────────────────────────
  const BackHeader: React.FC<{ title: string; right?: React.ReactNode }> = ({ title, right }) => (
    <div className="bg-white px-4 pt-5 pb-4 border-b border-gray-100 flex items-center gap-3 sticky top-0 z-10">
      <button onClick={() => setSection('main')} className="p-1.5 rounded-lg hover:bg-gray-100">
        <ChevronRight size={20} className="text-gray-600 rotate-180" />
      </button>
      <h1 className="font-extrabold text-gray-900 flex-1">{title}</h1>
      {right}
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION: edit
  // ─────────────────────────────────────────────────────────────────────────
  if (section === 'edit') return (
    <div className="min-h-screen bg-gray-50">
      <BackHeader title="Editar perfil" />
      <div className="px-4 py-5 space-y-4">
        <div className="flex justify-center mb-2">
          <div className="relative">
            <div className="w-22 h-22 w-20 h-20 bg-[#2563EB]/10 rounded-full flex items-center justify-center text-3xl font-extrabold text-[#2563EB]">
              {(name || user.name).charAt(0)}
            </div>
            <div className="absolute bottom-0 right-0 w-7 h-7 bg-[#2563EB] rounded-full flex items-center justify-center border-2 border-white">
              <Edit3 size={12} className="text-white" />
            </div>
          </div>
        </div>
        <Input label="Nombre completo" value={name} onChange={e => setName(e.target.value)}
          leftIcon={<UserIcon size={15} />} placeholder="Tu nombre completo" />
        <Input label="Teléfono (opcional)" value={phone}
          onChange={e => setPhone(e.target.value.replace(/[^\d+ ]/g, ''))}
          leftIcon={<Phone size={15} />} placeholder="+51 987 654 321" inputMode="tel" />
        <div className="bg-gray-50 rounded-2xl p-3 flex items-start gap-2">
          <Mail size={14} className="text-gray-400 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-gray-700">{user.email}</p>
            <p className="text-xs text-gray-400">El correo electrónico no se puede modificar.</p>
          </div>
        </div>
        <Button variant="primary" size="full" onClick={handleSave} loading={saving} disabled={saving} className="rounded-full gap-1.5">
          <Save size={15} /> Guardar cambios
        </Button>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION: vehicles
  // ─────────────────────────────────────────────────────────────────────────
  if (section === 'vehicles') return (
    <div className="min-h-screen bg-gray-50">
      <BackHeader title="Mis Vehículos" right={<Badge color="blue">{vehicles.length}</Badge>} />
      <div className="px-4 py-4 space-y-3">
        {vehicles.length === 0 && (
          <div className="bg-white rounded-2xl p-6 text-center border border-gray-100">
            <Car size={36} className="text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-600">Sin vehículos registrados</p>
            <p className="text-xs text-gray-400 mt-1">Registra tu auto para que el carwash lo identifique al llegar.</p>
          </div>
        )}
        {vehicles.map(v => (
          <Card key={v.id} className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-[#EFF6FF] rounded-xl flex items-center justify-center shrink-0">
              <Car size={18} className="text-[#2563EB]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-gray-900">{v.brand} {v.model}</p>
              <p className="text-xs text-gray-400 font-mono mt-0.5">
                <span className="bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded font-bold tracking-wider">{v.plate}</span>
              </p>
            </div>
            <button onClick={() => { removeVehicle(user.id, v.id); ow.success('Vehículo eliminado', { variant: 'vehicle' }); }}
              className="p-2 text-gray-400 hover:text-red-500 rounded-xl hover:bg-red-50 transition-colors">
              <Trash2 size={15} />
            </button>
          </Card>
        ))}
        <Card className="p-4 border-2 border-dashed border-gray-200">
          <p className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-1.5">
            <Plus size={14} className="text-[#2563EB]" /> Agregar vehículo
          </p>
          <div className="space-y-3">
            <Input label="Placa" placeholder="Ej. ABC-123" value={newVehicle.plate}
              onChange={e => setNewVehicle(v => ({ ...v, plate: e.target.value.toUpperCase() }))}
              maxLength={7} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Marca" placeholder="Toyota" value={newVehicle.brand}
                onChange={e => setNewVehicle(v => ({ ...v, brand: e.target.value }))} />
              <Input label="Modelo" placeholder="Corolla" value={newVehicle.model}
                onChange={e => setNewVehicle(v => ({ ...v, model: e.target.value }))} />
            </div>
          </div>
          <Button variant="primary" size="full" onClick={handleAddVehicle} className="rounded-full gap-1.5 mt-4">
            <Plus size={14} /> Registrar vehículo
          </Button>
          <p className="text-[11px] text-gray-400 text-center mt-2">El carwash podrá identificar tu auto cuando llegues al check-in.</p>
        </Card>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION: payments
  // ─────────────────────────────────────────────────────────────────────────
  if (section === 'payments') return (
    <div className="min-h-screen bg-gray-50">
      <BackHeader title="Métodos de pago" right={<Badge color="blue">{paymentMethods.length}</Badge>} />
      <div className="px-4 py-4 space-y-3">
        {paymentMethods.length === 0 && (
          <div className="bg-white rounded-2xl p-6 text-center border border-gray-100">
            <CreditCard size={36} className="text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-600">Sin tarjetas guardadas</p>
            <p className="text-xs text-gray-400 mt-1">Guarda una tarjeta para pagar reservas más rápido.</p>
          </div>
        )}
        {paymentMethods.map(pm => (
          <Card key={pm.id} className="p-4 flex items-center gap-3">
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-[10px] font-extrabold text-white shrink-0',
              pm.brand === 'Visa' ? 'bg-[#1A3E8C]' :
              pm.brand === 'Mastercard' ? 'bg-[#1F1B2E]' :
              pm.brand === 'Amex' ? 'bg-[#0E6E6E]' :
              pm.brand === 'Diners' ? 'bg-[#3A3A3A]' :
              pm.brand === 'Discover' ? 'bg-[#B8730A]' :
              pm.brand === 'JCB' ? 'bg-[#0D6E3E]' : 'bg-gray-400')}>
              {pm.brand === 'Visa' ? 'VISA' :
               pm.brand === 'Mastercard' ? 'MC' :
               pm.brand === 'Amex' ? 'AMEX' :
               pm.brand === 'Diners' ? 'DC' :
               pm.brand === 'Discover' ? 'DISC' :
               pm.brand === 'JCB' ? 'JCB' : 'TARJ'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-bold text-gray-900">{pm.brand} •••• {pm.last4}</p>
                {pm.isDefault && <Badge color="blue" className="text-[9px]">Principal</Badge>}
              </div>
              <p className="text-xs text-gray-400 truncate">{pm.holderName ? `${pm.holderName} · ` : ''}Vence {pm.expiry}</p>
            </div>
            <button onClick={() => { removePaymentMethod(user.id, pm.id); ow.success('Tarjeta eliminada'); }}
              className="p-2 text-gray-400 hover:text-red-500 rounded-xl hover:bg-red-50 transition-colors">
              <Trash2 size={15} />
            </button>
          </Card>
        ))}
        <Card className="p-4 border-2 border-dashed border-gray-200">
          <p className="text-sm font-bold text-gray-800 mb-3">Agregar tarjeta</p>
          <CardForm key={cardFormKey} onChange={setNewCard} />
          <Button variant="primary" size="full" onClick={handleAddCard} className="rounded-full gap-1.5 mt-4" disabled={!newCard.valid}>
            <Plus size={14} /> Guardar tarjeta
          </Button>
        </Card>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION: reviews (mis reseñas)
  // ─────────────────────────────────────────────────────────────────────────
  if (section === 'reviews') return (
    <div className="min-h-screen bg-gray-50">
      <BackHeader title="Mis Reseñas" right={<Badge color="blue">{myReviews.length}</Badge>} />
      <div className="px-4 py-4 space-y-3">
        {myReviews.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-gray-100">
            <Star size={36} className="text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-600">Aún no has dejado reseñas</p>
            <p className="text-xs text-gray-400 mt-1">Después de completar un servicio, puedes dejar tu opinión.</p>
            <Button size="sm" className="rounded-full mt-4" onClick={() => navigate('/my-reservations')}>
              Ver mis reservas
            </Button>
          </div>
        ) : myReviews.map(review => {
          const biz = getBusiness(review.businessId);
          return (
            <Card key={review.id} className="p-4">
              <div className="flex items-start gap-3">
                <img onError={handleImgError} src={biz?.photos[0]} alt=""
                  className="w-10 h-10 rounded-xl object-cover bg-gray-100 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 text-sm truncate">{biz?.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <RatingStars rating={review.rating} size={12} />
                    <span className="text-xs text-gray-400">{formatDateLabel(review.createdAt)}</span>
                  </div>
                </div>
                <Badge color={review.sentiment === 'Positivo' ? 'green' : review.sentiment === 'Neutral' ? 'gray' : 'red'} className="text-[9px] shrink-0">
                  {review.sentiment}
                </Badge>
              </div>
              <p className="text-sm text-gray-600 mt-2.5 leading-relaxed">{review.comment}</p>
              {review.recommend && (
                <p className="text-xs text-green-600 font-semibold mt-2 flex items-center gap-1">
                  <CheckCircle size={11} /> Recomendarías este negocio
                </p>
              )}
              {review.response && (
                <div className="mt-2.5 bg-gray-50 rounded-xl p-2.5 border-l-2 border-[#2563EB]">
                  <p className="text-[10px] font-bold text-[#2563EB] mb-1">Respuesta del negocio</p>
                  <p className="text-xs text-gray-600">{review.response}</p>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION: stats
  // ─────────────────────────────────────────────────────────────────────────
  if (section === 'stats') {
    const categoryCount: Record<string, number> = {};
    completed.forEach(r => {
      const biz = getBusiness(r.businessId);
      const svc = biz?.services.find(s => s.id === r.serviceId);
      const cat = svc?.category || 'Otros';
      categoryCount[cat] = (categoryCount[cat] || 0) + 1;
    });
    const topCategory  = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0];
    const avgTicket    = completed.length ? totalSpent / completed.length : 0;
    const memberSince  = new Date(user.createdAt).toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });

    return (
      <div className="min-h-screen bg-gray-50">
        <BackHeader title="Estadísticas de uso" />
        <div className="px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Servicios completados', value: completed.length, color: 'text-[#2563EB]', bg: 'bg-[#EFF6FF]' },
              { label: 'Total invertido', value: formatCurrency(totalSpent), color: 'text-green-600', bg: 'bg-green-50' },
              { label: 'Ticket promedio', value: formatCurrency(avgTicket), color: 'text-purple-600', bg: 'bg-purple-50' },
              { label: 'Puntos de fidelidad', value: loyaltyPts, color: 'text-amber-600', bg: 'bg-amber-50' },
            ].map(kpi => (
              <Card key={kpi.label} className="p-4">
                <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center mb-2', kpi.bg)}>
                  <Zap size={14} className={kpi.color} />
                </div>
                <p className={cn('text-xl font-extrabold', kpi.color)}>{kpi.value}</p>
                <p className="text-xs text-gray-400 mt-0.5 leading-tight">{kpi.label}</p>
              </Card>
            ))}
          </div>

          <Card className="p-4 space-y-3">
            <p className="font-bold text-gray-900">Tu perfil de uso</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                <span className="text-gray-500">Cliente desde</span>
                <span className="font-semibold text-gray-800 capitalize">{memberSince}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                <span className="text-gray-500">Plan actual</span>
                <span className={cn('font-extrabold', memCfg.color)}>{memCfg.label}</span>
              </div>
              {topCategory && (
                <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                  <span className="text-gray-500">Servicio favorito</span>
                  <span className="font-semibold text-gray-800">{topCategory[0]} ({topCategory[1]} veces)</span>
                </div>
              )}
              <div className="flex justify-between items-center py-1.5 border-b border-gray-50">
                <span className="text-gray-500">Reseñas escritas</span>
                <span className="font-semibold text-gray-800">{myReviews.length}</span>
              </div>
              <div className="flex justify-between items-center py-1.5">
                <span className="text-gray-500">Vehículos registrados</span>
                <span className="font-semibold text-gray-800">{vehicles.length}</span>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <p className="font-bold text-gray-900 mb-3">Puntos de fidelidad</p>
            <div className="flex items-end justify-between mb-2">
              <span className="text-3xl font-extrabold text-amber-500">{loyaltyPts}</span>
              <span className="text-xs text-gray-400">Meta: {nextReward} pts</span>
            </div>
            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all"
                style={{ width: `${Math.min((loyaltyPts / nextReward) * 100, 100)}%` }} />
            </div>
            <p className="text-xs text-gray-400 mt-2">
              {nextReward - loyaltyPts} puntos para tu próximo premio de S/ 10.
              Ganas 25 pts por cada servicio completado.
            </p>
          </Card>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION: notifications
  // ─────────────────────────────────────────────────────────────────────────
  if (section === 'notifications') return (
    <div className="min-h-screen bg-gray-50">
      <BackHeader title="Notificaciones" />
      <div className="px-4 py-4 space-y-3">
        <Card className="divide-y divide-gray-50">
          <p className="px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Push · En la app</p>
          {[
            { label: 'Confirmaciones de reserva', sub: 'Recibe aviso cuando tu reserva es confirmada', value: notifReservas, set: setNotifReservas },
            { label: 'Recordatorios', sub: '30 min antes de tu cita', value: notifRecordatorio, set: setNotifRecordatorio },
            { label: 'Ofertas y promociones', sub: 'Flash sales, cupones y descuentos', value: notifOfertas, set: setNotifOfertas },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-3 px-4 py-3.5">
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{item.sub}</p>
              </div>
              <button onClick={() => item.set(v => !v)}
                className={cn('w-11 h-6 rounded-full transition-colors relative shrink-0',
                  item.value ? 'bg-[#2563EB]' : 'bg-gray-200')}>
                <span className={cn('absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all',
                  item.value ? 'left-[22px]' : 'left-0.5')} />
              </button>
            </div>
          ))}
        </Card>
        <Card className="divide-y divide-gray-50">
          <p className="px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Por correo</p>
          <div className="flex items-center gap-3 px-4 py-3.5">
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">Resumen semanal por email</p>
              <p className="text-xs text-gray-400 mt-0.5">{user.email}</p>
            </div>
            <button onClick={() => setNotifEmail(v => !v)}
              className={cn('w-11 h-6 rounded-full transition-colors relative shrink-0',
                notifEmail ? 'bg-[#2563EB]' : 'bg-gray-200')}>
              <span className={cn('absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all',
                notifEmail ? 'left-[22px]' : 'left-0.5')} />
            </button>
          </div>
        </Card>
        <Button variant="primary" size="full" className="rounded-full" onClick={saveNotifications} loading={saving} disabled={saving}>
          Guardar preferencias
        </Button>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION: security
  // ─────────────────────────────────────────────────────────────────────────
  if (section === 'security') return (
    <div className="min-h-screen bg-gray-50">
      <BackHeader title="Privacidad y seguridad" />
      <div className="px-4 py-4 space-y-4">
        <Card className="p-4 space-y-4">
          <p className="font-bold text-gray-900">Cambiar contraseña</p>
          <div className="relative">
            <Input label="Contraseña actual" type={showCurrentPass ? 'text' : 'password'}
              value={currentPass} onChange={e => setCurrentPass(e.target.value)}
              leftIcon={<Lock size={14} />} placeholder="Tu contraseña actual" />
            <button type="button" onClick={() => setShowCurrentPass(v => !v)}
              className="absolute right-3 top-9 text-gray-400 hover:text-gray-600">
              {showCurrentPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <div className="relative">
            <Input label="Nueva contraseña" type={showNewPass ? 'text' : 'password'}
              value={newPass} onChange={e => setNewPass(e.target.value)}
              leftIcon={<Lock size={14} />} placeholder="Mínimo 6 caracteres" />
            <button type="button" onClick={() => setShowNewPass(v => !v)}
              className="absolute right-3 top-9 text-gray-400 hover:text-gray-600">
              {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <Input label="Confirmar nueva contraseña" type="password"
            value={confirmPass} onChange={e => setConfirmPass(e.target.value)}
            leftIcon={<Lock size={14} />} placeholder="Repite la nueva contraseña" />
          {newPass.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs">
              <div className={cn('w-1/3 h-1 rounded-full', newPass.length >= 6 ? 'bg-green-400' : 'bg-gray-200')} />
              <div className={cn('w-1/3 h-1 rounded-full', newPass.length >= 8 ? 'bg-green-400' : 'bg-gray-200')} />
              <div className={cn('w-1/3 h-1 rounded-full', /[^a-zA-Z0-9]/.test(newPass) && newPass.length >= 8 ? 'bg-green-400' : 'bg-gray-200')} />
              <span className="text-gray-400 ml-1">
                {newPass.length < 6 ? 'Débil' : newPass.length < 8 ? 'Media' : 'Fuerte'}
              </span>
            </div>
          )}
          <Button variant="primary" size="full" onClick={handleChangePassword}
            loading={savingPass} disabled={savingPass} className="rounded-full gap-1.5">
            <Lock size={14} /> Actualizar contraseña
          </Button>
        </Card>

        <Card className="p-4 space-y-3">
          <p className="font-bold text-gray-900">Cuenta</p>
          <div className="flex items-center gap-3 py-1">
            <Mail size={16} className="text-gray-400 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">{user.email}</p>
              <p className="text-xs text-gray-400">Correo verificado</p>
            </div>
            <CheckCircle size={16} className="text-green-500" />
          </div>
          <div className="flex items-center gap-3 py-1">
            <ShieldCheck size={16} className="text-gray-400 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">Sesión activa</p>
              <p className="text-xs text-gray-400">Dispositivo actual</p>
            </div>
            <button onClick={() => setLogoutOpen(true)}
              className="text-xs font-bold text-red-500 px-3 py-1.5 border border-red-200 rounded-lg hover:bg-red-50">
              Cerrar
            </button>
          </div>
        </Card>
      </div>
      <ConfirmModal
        isOpen={logoutOpen} onClose={() => setLogoutOpen(false)} onConfirm={() => { logout(); navigate('/login'); }}
        title="Cerrar sesión" message="¿Seguro que deseas cerrar tu sesión en OptiWash?"
        confirmLabel="Cerrar sesión" cancelLabel="Cancelar" danger icon={<LogOut size={24} />}
      />
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION: help
  // ─────────────────────────────────────────────────────────────────────────
  if (section === 'help') return (
    <div className="min-h-screen bg-gray-50">
      <BackHeader title="Centro de ayuda" />
      <div className="px-4 py-4 space-y-3">
        <Card className="p-4 bg-gradient-to-br from-[#1D4ED8] to-[#2563EB] text-white">
          <HelpCircle size={24} className="mb-2 opacity-80" />
          <p className="font-extrabold">¿En qué podemos ayudarte?</p>
          <p className="text-xs text-blue-200 mt-1">Encuentra respuestas a las preguntas más frecuentes.</p>
        </Card>

        <Card className="divide-y divide-gray-50 overflow-hidden">
          <p className="px-4 py-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Preguntas frecuentes</p>
          {FAQ_ITEMS.map((item, i) => (
            <div key={i}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-gray-50">
                <span className="text-sm font-semibold text-gray-800 pr-4">{item.q}</span>
                {openFaq === i ? <ChevronUp size={16} className="text-gray-400 shrink-0" /> : <ChevronDown size={16} className="text-gray-400 shrink-0" />}
              </button>
              <AnimatePresence>
                {openFaq === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <p className="px-4 pb-4 text-sm text-gray-500 leading-relaxed">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </Card>

        <Card className="p-4 space-y-3">
          <p className="font-bold text-gray-900">¿No encontraste lo que buscabas?</p>
          <p className="text-sm text-gray-500">Nuestro equipo de soporte está disponible de lunes a sábado de 9 a.m. a 7 p.m.</p>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 rounded-xl gap-1.5 text-sm"
              onClick={() => ow.info('Abriendo WhatsApp de soporte…')}>
              <Phone size={14} /> WhatsApp
            </Button>
            <Button variant="outline" className="flex-1 rounded-xl gap-1.5 text-sm"
              onClick={() => ow.info('Abriendo correo de soporte…')}>
              <Mail size={14} /> Email
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // MAIN VIEW
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header con avatar */}
      <div className="bg-gradient-to-br from-[#0F1F5C] via-[#1D4ED8] to-[#2563EB] px-4 pt-10 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
        <div className="relative z-10 flex flex-col items-center gap-2">
          <div className="relative">
            <div className="w-20 h-20 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-3xl font-extrabold text-white border-2 border-white/30">
              {user.name.charAt(0)}
            </div>
            <button onClick={() => setSection('edit')}
              className="absolute bottom-0 right-0 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-md">
              <Edit3 size={12} className="text-[#2563EB]" />
            </button>
          </div>
          <div className="text-center">
            <h1 className="text-lg font-extrabold text-white">{user.name}</h1>
            {user.phone && <p className="text-blue-200 text-xs flex items-center justify-center gap-1 mt-0.5"><Phone size={10} />{user.phone}</p>}
            <p className="text-blue-200 text-xs flex items-center justify-center gap-1"><Mail size={10} />{user.email}</p>
          </div>
          <div className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold mt-1', memCfg.bg, memCfg.color)}>
            <Crown size={11} /> {memCfg.label}
          </div>
        </div>
      </div>

      <div className="px-4 -mt-12 space-y-3 relative z-10">
        {/* Puntos + stats strip */}
        <Card className="p-3 grid grid-cols-3 divide-x divide-gray-100">
          <div className="text-center px-1.5">
            <p className="text-lg font-extrabold text-[#2563EB] tabular-nums">{completed.length}</p>
            <p className="text-[10px] text-gray-400 mt-0.5 whitespace-nowrap">Servicios</p>
          </div>
          <div className="text-center px-1.5">
            <p className="text-lg font-extrabold text-amber-500 tabular-nums">{loyaltyPts}</p>
            <p className="text-[10px] text-gray-400 mt-0.5 whitespace-nowrap">Puntos</p>
          </div>
          <div className="text-center px-1.5 min-w-0">
            <p className="text-[13px] font-extrabold text-green-600 tabular-nums truncate">{formatCurrency(totalSpent)}</p>
            <p className="text-[10px] text-gray-400 mt-0.5 whitespace-nowrap">Gastado</p>
          </div>
        </Card>

        {/* Plan */}
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', memCfg.bg)}>
              <Crown size={18} className={memCfg.color} />
            </div>
            <div className="flex-1 min-w-0">
              <p className={cn('font-extrabold', memCfg.color)}>{memCfg.label}</p>
              <p className="text-xs text-gray-500 truncate">{memCfg.perks[0]}</p>
            </div>
            {user.membership === 'max'
              ? <BadgeCheck size={20} className="text-purple-500 shrink-0" />
              : <Button size="sm" variant="primary" onClick={() => navigate('/plans')} className="rounded-full text-xs shrink-0">
                  Mejorar <ArrowRight size={11} />
                </Button>}
          </div>
          {user.membership !== 'free' && (
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {memCfg.perks.map((perk, i) => (
                <div key={i} className="flex items-start gap-1.5 text-xs text-gray-600">
                  <ShieldCheck size={10} className="text-green-500 shrink-0 mt-0.5" /> {perk}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Código de referido */}
        <Card className="p-4 flex items-center gap-3 bg-gradient-to-r from-amber-50 to-orange-50 border-amber-100">
          <div className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
            <Gift size={16} className="text-amber-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500 font-semibold">Tu código de referido</p>
            <p className="font-extrabold text-gray-900 tracking-widest font-mono">{user.referralCode}</p>
            <p className="text-[10px] text-gray-400">Compártelo y ambos ganan S/ 10 en su próximo servicio</p>
          </div>
          <button onClick={handleCopyReferral}
            className="w-9 h-9 bg-amber-100 rounded-xl flex items-center justify-center hover:bg-amber-200 transition-colors shrink-0">
            <Copy size={15} className="text-amber-600" />
          </button>
        </Card>

        {/* Mi cuenta */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <p className="px-4 pt-3 pb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Mi cuenta</p>
          {[
            { icon: Car, label: 'Mis Vehículos', sub: `${vehicles.length} registrado${vehicles.length !== 1 ? 's' : ''}`, action: () => setSection('vehicles'), badge: vehicles.length > 0 ? String(vehicles.length) : undefined },
            { icon: CreditCard, label: 'Métodos de pago', sub: `${paymentMethods.length} tarjeta${paymentMethods.length !== 1 ? 's' : ''}`, action: () => setSection('payments'), badge: paymentMethods.length > 0 ? String(paymentMethods.length) : undefined },
            { icon: Ticket, label: 'Cupones y Promociones', sub: 'Ver ofertas disponibles', action: () => navigate('/promos') },
            { icon: Crown, label: 'Plan y membresía', sub: memCfg.label, action: () => navigate('/plans') },
          ].map(item => (
            <button key={item.label} onClick={item.action} className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 border-t border-gray-50 transition-colors">
              <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                <item.icon size={16} className="text-gray-500" />
              </div>
              <div className="flex-1 text-left min-w-0">
                <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                <p className="text-xs text-gray-400 truncate">{item.sub}</p>
              </div>
              {item.badge && <Badge color="blue" className="mr-1">{item.badge}</Badge>}
              <ChevronRight size={15} className="text-gray-300 shrink-0" />
            </button>
          ))}
        </div>

        {/* Actividad */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <p className="px-4 pt-3 pb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Actividad</p>
          {[
            { icon: Calendar, label: 'Mis reservas', sub: `${allRes.length} en total`, action: () => navigate('/my-reservations') },
            { icon: Star, label: 'Mis reseñas', sub: `${myReviews.length} publicada${myReviews.length !== 1 ? 's' : ''}`, action: () => setSection('reviews'), badge: myReviews.length > 0 ? String(myReviews.length) : undefined },
            { icon: TrendingUp, label: 'Estadísticas de uso', sub: `${completed.length} servicios · ${formatCurrency(totalSpent)}`, action: () => setSection('stats') },
          ].map(item => (
            <button key={item.label} onClick={item.action} className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 border-t border-gray-50 transition-colors">
              <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                <item.icon size={16} className="text-gray-500" />
              </div>
              <div className="flex-1 text-left min-w-0">
                <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                <p className="text-xs text-gray-400 truncate">{(item as any).sub}</p>
              </div>
              {(item as any).badge && <Badge color="blue" className="mr-1">{(item as any).badge}</Badge>}
              <ChevronRight size={15} className="text-gray-300 shrink-0" />
            </button>
          ))}
        </div>

        {/* Preferencias */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <p className="px-4 pt-3 pb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Preferencias</p>
          {[
            { icon: Bell,        label: 'Notificaciones',       sub: 'Reservas, ofertas y recordatorios', action: () => setSection('notifications') },
            { icon: ShieldCheck, label: 'Privacidad y seguridad', sub: 'Contraseña y permisos',          action: () => setSection('security') },
            { icon: HelpCircle,  label: 'Centro de ayuda',       sub: 'Preguntas frecuentes y soporte',  action: () => setSection('help') },
          ].map(item => (
            <button key={item.label} onClick={item.action} className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 border-t border-gray-50 transition-colors">
              <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                <item.icon size={16} className="text-gray-500" />
              </div>
              <div className="flex-1 text-left min-w-0">
                <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                <p className="text-xs text-gray-400 truncate">{item.sub}</p>
              </div>
              <ChevronRight size={15} className="text-gray-300 shrink-0" />
            </button>
          ))}
        </div>

        {/* Historial reciente */}
        {completed.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-gray-900">Historial reciente</h3>
              <button onClick={() => navigate('/my-reservations')} className="text-xs text-[#2563EB] font-semibold">Ver todos</button>
            </div>
            <div className="space-y-2.5">
              {completed.slice(0, 3).map(res => {
                const biz = getBusiness(res.businessId);
                const svc = biz?.services.find(s => s.id === res.serviceId);
                return (
                  <div key={res.id} onClick={() => navigate(`/carwash/${res.businessId}`)}
                    className="bg-white rounded-2xl p-3.5 flex items-center gap-3 border border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors">
                    <img onError={handleImgError} src={biz?.photos[0]} alt=""
                      className="w-10 h-10 rounded-xl object-cover bg-gray-100 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">{biz?.name}</p>
                      <p className="text-xs text-gray-400 truncate">{svc?.name}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-extrabold text-[#2563EB]">{formatCurrency(res.totalAmount)}</p>
                      <p className="text-xs text-gray-400">{formatDateLabel(res.date)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Logout */}
        <button onClick={() => setLogoutOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-3.5 border-2 border-red-200 text-red-500 rounded-2xl font-bold hover:bg-red-50 transition-colors">
          <LogOut size={16} /> Cerrar sesión
        </button>

        {/* Footer */}
        <div className="text-center py-3 text-xs text-gray-400 space-y-1">
          <div className="flex items-center justify-center gap-1.5">
            <Droplets size={12} className="text-[#2563EB]" />
            <span className="font-bold text-gray-500">OptiWash</span>
          </div>
          <p>© 2026 CleanSpot Lima · Todos los derechos reservados.</p>
          <div className="flex justify-center gap-4 text-gray-300">
            <button onClick={() => setSection('help')} className="hover:text-gray-500">Ayuda</button>
            <span>·</span>
            <button onClick={() => setSection('security')} className="hover:text-gray-500">Privacidad</button>
            <span>·</span>
            <span>v2.0.0</span>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={logoutOpen} onClose={() => setLogoutOpen(false)} onConfirm={() => { logout(); navigate('/login'); }}
        title="Cerrar sesión" message="¿Seguro que deseas cerrar tu sesión en OptiWash?"
        confirmLabel="Cerrar sesión" cancelLabel="Cancelar" danger icon={<LogOut size={24} />}
      />
    </div>
  );
};

export default ProfilePage;
