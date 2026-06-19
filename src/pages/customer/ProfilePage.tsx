import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings, Mail, Phone, CreditCard, Ticket, ChevronRight, MapPin,
  Star, Crown, Car, Plus, Trash2, LogOut, Save, User as UserIcon,
  ShieldCheck, Calendar, Edit3, Gift, Bell, HelpCircle, Droplets,
  TrendingUp, Bookmark, ArrowRight, BadgeCheck, Lock
} from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../stores/appStore';
import { formatCurrency, cn } from '../../utils';
import { Badge, Modal, ConfirmModal, Input, Button, Select, RatingStars, Card } from '../../components/ui';
import type { SavedPaymentMethod } from '../../types';

const MEMBERSHIP_CONFIG: Record<string, { label: string; color: string; bg: string; perks: string[] }> = {
  free: {
    label: 'Plan Free', color: 'text-gray-600', bg: 'bg-gray-100',
    perks: ['Reservas básicas','Hasta 2 reservas activas','Sin descuentos'],
  },
  pro: {
    label: 'Plan Pro', color: 'text-[#2563EB]', bg: 'bg-[#EFF6FF]',
    perks: ['10% descuento en todos los servicios','Cancelación hasta 1h antes','Reservas ilimitadas','Acceso anticipado a ofertas flash'],
  },
  max: {
    label: 'Plan Max', color: 'text-purple-600', bg: 'bg-purple-50',
    perks: ['20% descuento en todos los servicios','Cancelación hasta 15 min antes','Prioridad máxima en reservas','Gestor de cuenta dedicado'],
  },
};

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { getCurrentUser, getMyReservations, getBusiness, updateUser, logout,
    addVehicle, removeVehicle, addPaymentMethod, removePaymentMethod } = useStore();
  const user = getCurrentUser();
  const allRes = getMyReservations();
  const completed = allRes.filter(r => r.status === 'completed').sort((a,b) => b.date.localeCompare(a.date));

  const [section, setSection] = useState<'main' | 'edit' | 'vehicles' | 'payments' | 'settings'>('main');
  const [logoutOpen, setLogoutOpen] = useState(false);

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');

  const [newVehicle, setNewVehicle] = useState({ plate: '', brand: '', model: '' });
  const [newCard, setNewCard] = useState<{ brand: SavedPaymentMethod['brand']; last4: string; expiry: string }>({ brand: 'Visa', last4: '', expiry: '' });

  if (!user) return null;

  const vehicles = user.vehicles ?? [];
  const paymentMethods = user.paymentMethods ?? [];
  const memCfg = MEMBERSHIP_CONFIG[user.membership];

  // Loyalty points — simulated
  const loyaltyPts = completed.length * 25;
  const nextReward  = Math.ceil(loyaltyPts / 500) * 500;

  const handleSave = () => {
    if (!name.trim()) { toast.error('El nombre no puede estar vacío'); return; }
    updateUser(user.id, { name: name.trim(), phone: phone.trim() });
    toast.success('Perfil actualizado');
    setSection('main');
  };

  const handleAddVehicle = () => {
    if (!newVehicle.plate || !newVehicle.brand || !newVehicle.model) { toast.error('Completa todos los campos'); return; }
    addVehicle(user.id, newVehicle);
    toast.success('Vehículo agregado');
    setNewVehicle({ plate: '', brand: '', model: '' });
  };

  const handleAddCard = () => {
    if (!/^\d{4}$/.test(newCard.last4)) { toast.error('Ingresa los últimos 4 dígitos'); return; }
    if (!/^\d{2}\/\d{2}$/.test(newCard.expiry)) { toast.error('Formato: MM/AA'); return; }
    addPaymentMethod(user.id, newCard);
    toast.success('Tarjeta agregada');
    setNewCard({ brand: 'Visa', last4: '', expiry: '' });
  };

  if (section === 'edit') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white px-4 pt-5 pb-4 border-b border-gray-100 flex items-center gap-3">
          <button onClick={() => setSection('main')} className="p-1.5 rounded-lg hover:bg-gray-100">
            <ChevronRight size={20} className="text-gray-600 rotate-180" />
          </button>
          <h1 className="font-extrabold text-gray-900">Editar perfil</h1>
        </div>
        <div className="px-4 py-5 space-y-4">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-[#2563EB]/10 rounded-full flex items-center justify-center text-3xl font-bold text-[#2563EB] relative">
              {user.name.charAt(0)}
              <button className="absolute bottom-0 right-0 w-7 h-7 bg-[#2563EB] rounded-full flex items-center justify-center border-2 border-white">
                <Edit3 size={12} className="text-white" />
              </button>
            </div>
          </div>
          <Input label="Nombre completo" value={name} onChange={e => setName(e.target.value)} leftIcon={<UserIcon size={15} />} />
          <Input label="Teléfono" value={phone} onChange={e => setPhone(e.target.value)} leftIcon={<Phone size={15} />} placeholder="+51 999 999 999" />
          <div className="bg-gray-50 rounded-2xl p-3">
            <p className="text-xs text-gray-500 flex items-center gap-1.5"><Mail size={12} /> {user.email}</p>
            <p className="text-xs text-gray-400 mt-1">El email no se puede cambiar.</p>
          </div>
          <Button variant="primary" size="full" onClick={handleSave} className="rounded-full gap-1.5">
            <Save size={15} /> Guardar cambios
          </Button>
        </div>
      </div>
    );
  }

  if (section === 'vehicles') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white px-4 pt-5 pb-4 border-b border-gray-100 flex items-center gap-3">
          <button onClick={() => setSection('main')} className="p-1.5 rounded-lg hover:bg-gray-100">
            <ChevronRight size={20} className="text-gray-600 rotate-180" />
          </button>
          <h1 className="font-extrabold text-gray-900">Mis Vehículos</h1>
          <Badge color="blue" className="ml-auto">{vehicles.length}</Badge>
        </div>
        <div className="px-4 py-4 space-y-3">
          {vehicles.map(v => (
            <Card key={v.id} className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-[#EFF6FF] rounded-xl flex items-center justify-center">
                <Car size={18} className="text-[#2563EB]" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-gray-900">{v.brand} {v.model}</p>
                <p className="text-xs text-gray-400 mt-0.5">Placa: <span className="font-bold text-gray-600">{v.plate}</span></p>
              </div>
              <button onClick={() => { removeVehicle(user.id, v.id); toast.success('Vehículo eliminado'); }}
                className="p-2 text-gray-400 hover:text-red-500 rounded-xl hover:bg-red-50">
                <Trash2 size={15} />
              </button>
            </Card>
          ))}
          {vehicles.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-8">Agrega tu vehículo para agilizar las reservas.</p>
          )}

          <Card className="p-4 border-2 border-dashed border-gray-200">
            <p className="text-sm font-bold text-gray-800 mb-3">Agregar vehículo</p>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <Input placeholder="Marca (Toyota)" value={newVehicle.brand} onChange={e => setNewVehicle(v => ({ ...v, brand: e.target.value }))} />
              <Input placeholder="Modelo (Yaris)" value={newVehicle.model} onChange={e => setNewVehicle(v => ({ ...v, model: e.target.value }))} />
            </div>
            <Input placeholder="Placa (ABC-123)" value={newVehicle.plate} onChange={e => setNewVehicle(v => ({ ...v, plate: e.target.value.toUpperCase() }))} className="mb-3" />
            <Button variant="primary" size="full" onClick={handleAddVehicle} className="rounded-full gap-1.5">
              <Plus size={14} /> Agregar vehículo
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  if (section === 'payments') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white px-4 pt-5 pb-4 border-b border-gray-100 flex items-center gap-3">
          <button onClick={() => setSection('main')} className="p-1.5 rounded-lg hover:bg-gray-100">
            <ChevronRight size={20} className="text-gray-600 rotate-180" />
          </button>
          <h1 className="font-extrabold text-gray-900">Métodos de pago</h1>
        </div>
        <div className="px-4 py-4 space-y-3">
          {paymentMethods.map(pm => (
            <Card key={pm.id} className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                <CreditCard size={18} className="text-[#2563EB]" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-gray-900">{pm.brand} •••• {pm.last4}</p>
                <p className="text-xs text-gray-400">Vence {pm.expiry}</p>
              </div>
              <button onClick={() => { removePaymentMethod(user.id, pm.id); toast.success('Tarjeta eliminada'); }}
                className="p-2 text-gray-400 hover:text-red-500 rounded-xl hover:bg-red-50">
                <Trash2 size={15} />
              </button>
            </Card>
          ))}
          {paymentMethods.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-4">Sin métodos de pago guardados.</p>
          )}

          <Card className="p-4 border-2 border-dashed border-gray-200">
            <p className="text-sm font-bold text-gray-800 mb-3">Agregar tarjeta (simulación)</p>
            <Select label="Marca" value={newCard.brand}
              onChange={e => setNewCard(c => ({ ...c, brand: e.target.value as SavedPaymentMethod['brand'] }))}
              options={[{value:'Visa',label:'Visa'},{value:'Mastercard',label:'Mastercard'},{value:'Amex',label:'Amex'}]}
              className="mb-3" />
            <div className="grid grid-cols-2 gap-3 mb-3">
              <Input placeholder="Últimos 4 dígitos" maxLength={4} value={newCard.last4}
                onChange={e => setNewCard(c => ({ ...c, last4: e.target.value.replace(/\D/g,'').slice(0,4) }))} />
              <Input placeholder="MM/AA" maxLength={5} value={newCard.expiry}
                onChange={e => setNewCard(c => ({ ...c, expiry: e.target.value }))} />
            </div>
            <p className="text-xs text-gray-400 mb-3 flex items-center gap-1"><Lock size={11} /> Datos encriptados. Simulación educativa.</p>
            <Button variant="primary" size="full" onClick={handleAddCard} className="rounded-full gap-1.5">
              <Plus size={14} /> Agregar tarjeta
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  // ─── MAIN VIEW ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <div className="bg-gradient-to-b from-[#1E3A8A] to-[#2563EB] px-4 pt-10 pb-16">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-white text-2xl font-extrabold border-2 border-white/30">
              {user.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-white text-lg font-extrabold">{user.name}</h1>
              <p className="text-blue-100 text-xs flex items-center gap-1"><Mail size={10} /> {user.email}</p>
              {user.phone && <p className="text-blue-100 text-xs flex items-center gap-1"><Phone size={10} /> {user.phone}</p>}
              <div className={cn('inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full text-xs font-bold', memCfg.bg, memCfg.color)}>
                <Crown size={10} /> {memCfg.label}
              </div>
            </div>
          </div>
          <button onClick={() => setSection('edit')} className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
            <Edit3 size={15} className="text-white" />
          </button>
        </div>
      </div>

      {/* Loyalty card floating */}
      <div className="px-4 -mt-8">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Gift size={16} className="text-[#2563EB]" />
              <span className="text-sm font-bold text-gray-800">Puntos CleanSpot</span>
            </div>
            <Badge color="blue">{loyaltyPts} pts</Badge>
          </div>
          <div className="bg-gray-100 rounded-full h-2 mb-1.5">
            <div className="bg-gradient-to-r from-[#2563EB] to-[#7C3AED] h-2 rounded-full transition-all"
              style={{ width: `${Math.min((loyaltyPts % 500) / 500 * 100, 100)}%` }} />
          </div>
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>{loyaltyPts % 500} / 500 pts para próxima recompensa</span>
            <span className="text-[#2563EB] font-semibold">{nextReward} pts = S/10 off</span>
          </div>
          <div className="mt-2.5 flex gap-2">
            <div className="flex-1 bg-gray-50 rounded-xl p-2 text-center">
              <p className="text-base font-extrabold text-gray-900">{completed.length}</p>
              <p className="text-[10px] text-gray-400">Servicios</p>
            </div>
            <div className="flex-1 bg-gray-50 rounded-xl p-2 text-center">
              <p className="text-base font-extrabold text-gray-900">{formatCurrency(completed.reduce((s,r) => s+r.totalAmount, 0))}</p>
              <p className="text-[10px] text-gray-400">Gastado</p>
            </div>
            <div className="flex-1 bg-gray-50 rounded-xl p-2 text-center">
              <p className="text-base font-extrabold text-gray-900">{user.referralCode}</p>
              <p className="text-[10px] text-gray-400">Mi código</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-4">
        {/* Membership card */}
        <Card className={cn('p-4 border', memCfg.bg)}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                <Crown size={18} className={memCfg.color} />
              </div>
              <div>
                <p className={cn('font-extrabold', memCfg.color)}>{memCfg.label}</p>
                <p className="text-xs text-gray-500">{memCfg.perks[0]}</p>
              </div>
            </div>
            {user.membership !== 'max' && (
              <Button size="sm" variant="primary" onClick={() => navigate('/plans')} className="rounded-full text-xs">
                Mejorar <ArrowRight size={11} />
              </Button>
            )}
            {user.membership === 'max' && (
              <BadgeCheck size={20} className="text-purple-500" />
            )}
          </div>
          {user.membership !== 'free' && (
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {memCfg.perks.map((perk, i) => (
                <div key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
                  <ShieldCheck size={10} className="text-green-500 shrink-0" /> {perk}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Navigation sections */}
        <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 overflow-hidden">
          <p className="px-4 pt-3 pb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Mi cuenta</p>
          {[
            { icon: Car, label: 'Mis Vehículos', sub: `${vehicles.length} registrado${vehicles.length !== 1 ? 's' : ''}`, action: () => setSection('vehicles'), badge: vehicles.length > 0 ? String(vehicles.length) : undefined },
            { icon: CreditCard, label: 'Métodos de pago', sub: `${paymentMethods.length} tarjeta${paymentMethods.length !== 1 ? 's' : ''}`, action: () => setSection('payments'), badge: paymentMethods.length > 0 ? String(paymentMethods.length) : undefined },
            { icon: Ticket, label: 'Cupones y Promociones', sub: '2 cupones disponibles', action: () => navigate('/promos'), badge: '2' },
            { icon: Crown, label: 'Plan y membresía', sub: memCfg.label, action: () => navigate('/plans') },
          ].map(item => (
            <button key={item.label} onClick={item.action} className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors">
              <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                <item.icon size={16} className="text-gray-500" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                <p className="text-xs text-gray-400">{item.sub}</p>
              </div>
              {item.badge && <Badge color="blue" className="mr-1">{item.badge}</Badge>}
              <ChevronRight size={15} className="text-gray-300" />
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 overflow-hidden">
          <p className="px-4 pt-3 pb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Actividad</p>
          {[
            { icon: Calendar, label: 'Mis reservas', sub: `${allRes.length} en total`, action: () => navigate('/my-reservations') },
            { icon: Star, label: 'Mis reseñas', sub: `${completed.length} reseñas escritas`, action: () => navigate('/my-reservations') },
            { icon: Gift, label: 'Programa de referidos', sub: `Código: ${user.referralCode}`, action: () => navigate('/promos') },
            { icon: TrendingUp, label: 'Estadísticas de uso', sub: `${formatCurrency(completed.reduce((s,r) => s+r.totalAmount, 0))} en servicios`, action: () => {} },
          ].map(item => (
            <button key={item.label} onClick={item.action} className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors">
              <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                <item.icon size={16} className="text-gray-500" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                <p className="text-xs text-gray-400">{item.sub}</p>
              </div>
              <ChevronRight size={15} className="text-gray-300" />
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 overflow-hidden">
          <p className="px-4 pt-3 pb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Preferencias</p>
          {[
            { icon: Bell, label: 'Notificaciones', sub: 'Reservas, ofertas y actualizaciones', action: () => toast.info('Configuración de notificaciones próximamente') },
            { icon: ShieldCheck, label: 'Privacidad y seguridad', sub: 'Contraseña, permisos', action: () => toast.info('Seguridad próximamente') },
            { icon: HelpCircle, label: 'Centro de ayuda', sub: 'Preguntas frecuentes y soporte', action: () => toast.info('Redirigiendo a soporte...') },
          ].map(item => (
            <button key={item.label} onClick={item.action} className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors">
              <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                <item.icon size={16} className="text-gray-500" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                <p className="text-xs text-gray-400">{item.sub}</p>
              </div>
              <ChevronRight size={15} className="text-gray-300" />
            </button>
          ))}
        </div>

        {/* Recent services */}
        {completed.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-gray-900">Historial reciente</h3>
              <button onClick={() => navigate('/my-reservations')} className="text-xs text-[#2563EB] font-semibold">Ver todos</button>
            </div>
            <div className="space-y-2.5">
              {completed.slice(0,3).map(res => {
                const biz = getBusiness(res.businessId);
                const svc = biz?.services.find(s => s.id === res.serviceId);
                return (
                  <div key={res.id} className="bg-white rounded-2xl p-3.5 flex items-center gap-3 border border-gray-100">
                    <img src={biz?.photos[0]} alt="" className="w-10 h-10 rounded-xl object-cover bg-gray-100 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">{biz?.name}</p>
                      <p className="text-xs text-gray-400 truncate">{svc?.name}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-extrabold text-[#2563EB]">{formatCurrency(res.totalAmount)}</p>
                      <p className="text-xs text-gray-400">{new Date(res.date).toLocaleDateString('es-PE',{day:'2-digit',month:'short'})}</p>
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
          <p>© 2026 CleanSpot Lima · Todos los derechos reservados.</p>
          <div className="flex justify-center gap-4"><span>Privacidad</span><span>Términos</span><span>Ayuda</span></div>
          <p>Versión 2.0.0 · {user.id}</p>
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
