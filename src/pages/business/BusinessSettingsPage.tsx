import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Eye, Save, Building2, Clock, Camera, CreditCard, ChevronRight, CheckCircle, AlertCircle, Crown, Zap, Check, Droplets, MapPin, Phone, Mail, Shield, Star, Upload } from 'lucide-react';
import { useStore } from '../../stores/appStore';
import { Button, Input, Modal, Card, Badge, Toggle } from '../../components/ui';
import { cn } from '../../utils';
import type { MembershipPlan } from '../../types';

const TABS = ['Perfil Público', 'Operaciones', 'Fotos y Media', 'Plan y Facturación'] as const;
type Tab = typeof TABS[number];

const PLAN_DATA = [
  {
    id: 'free' as MembershipPlan, name: 'Free', price: 'S/ 0', commission: '15%',
    features: ['Perfil básico en el mapa','Hasta 3 servicios','Calendario básico','Soporte por email'],
    color: 'text-gray-600', bg: 'bg-gray-50', border: 'border-gray-200',
  },
  {
    id: 'pro' as MembershipPlan, name: 'Pro', price: 'S/ 49/mes', commission: '8%',
    features: ['Perfil destacado en mapa','Servicios ilimitados','Métricas avanzadas','Gestión de promociones','Soporte prioritario'],
    color: 'text-[#2563EB]', bg: 'bg-[#EFF6FF]', border: 'border-[#BFDBFE]',
  },
  {
    id: 'max' as MembershipPlan, name: 'Max', price: 'S/ 99/mes', commission: '3%',
    features: ['Posicionamiento TOP 1','API de integración','Reportes PDF mensuales','Marketing automatizado','Gestor de cuenta dedicado'],
    color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200',
  },
];

const BusinessSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { getMyBusiness, updateBusiness, upgradeBusinessMembership } = useStore();
  const business = getMyBusiness();
  const [tab, setTab] = useState<Tab>('Perfil Público');
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [targetPlan, setTargetPlan] = useState<MembershipPlan>('pro');
  const [saved, setSaved] = useState(false);

  const [name,     setName]     = useState(business?.name     || '');
  const [ruc,      setRuc]      = useState(business?.ruc      || '');
  const [address,  setAddress]  = useState(business?.address  || '');
  const [district, setDistrict] = useState(business?.district || '');
  const [phone,    setPhone]    = useState(business?.phone    || '');
  const [email,    setEmail]    = useState(business?.email    || '');
  const [desc,     setDesc]     = useState(business?.description || '');

  if (!business) return null;

  const handleSave = () => {
    if (!name.trim()) { toast.error('El nombre comercial es requerido'); return; }
    updateBusiness(business.id, { name: name.trim(), ruc, address, district, phone, email, description: desc });
    setSaved(true);
    toast.success('Cambios guardados correctamente');
    setTimeout(() => setSaved(false), 3000);
  };

  const handleUpgrade = () => {
    upgradeBusinessMembership(business.id, targetPlan);
    toast.success(`Plan ${targetPlan.toUpperCase()} activado. ¡Bienvenido!`);
    setUpgradeOpen(false);
  };

  const completeness = (() => {
    let score = 0;
    if (name) score += 20;
    if (ruc) score += 20;
    if (address) score += 20;
    if (phone) score += 20;
    if (business.photos.length >= 3) score += 20;
    return score;
  })();

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Configuración del Negocio</h1>
          <p className="text-sm text-gray-500 mt-1">Gestiona la información pública, horarios y suscripción de tu carwash.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="rounded-xl gap-1.5" onClick={() => navigate(`/carwash/${business.id}`)}>
            <Eye size={14} /> Ver como cliente
          </Button>
          <Button variant="primary" onClick={handleSave} className="rounded-xl gap-1.5">
            {saved ? <CheckCircle size={14} /> : <Save size={14} />}
            {saved ? 'Guardado' : 'Guardar Cambios'}
          </Button>
        </div>
      </div>

      {/* Profile completeness */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Star size={15} className="text-yellow-500" />
            <span className="text-sm font-bold text-gray-800">Completitud del perfil</span>
          </div>
          <span className={cn('text-sm font-extrabold', completeness === 100 ? 'text-green-600' : completeness >= 60 ? 'text-yellow-600' : 'text-red-500')}>
            {completeness}%
          </span>
        </div>
        <div className="bg-gray-100 rounded-full h-2 mb-2">
          <div className={cn('h-2 rounded-full transition-all', completeness === 100 ? 'bg-green-500' : completeness >= 60 ? 'bg-yellow-500' : 'bg-red-400')}
            style={{ width: `${completeness}%` }} />
        </div>
        {completeness < 100 && (
          <p className="text-xs text-gray-500">
            {completeness < 40 ? 'Completa más datos para aparecer en el mapa.' : completeness < 80 ? 'Buen progreso, agrega fotos para mejorar tu visibilidad.' : 'Casi listo. Agrega las fotos faltantes.'}
          </p>
        )}
      </Card>

      {/* Tabs */}
      <div className="flex bg-gray-100 rounded-2xl p-1 gap-1 overflow-x-auto">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={cn('flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap',
              tab === t ? 'bg-white text-[#2563EB] shadow-sm' : 'text-gray-500 hover:text-gray-700')}>
            {t}
          </button>
        ))}
      </div>

      {/* ── TAB: Perfil Público ─────────────────────────────────────────────── */}
      {tab === 'Perfil Público' && (
        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-[#EFF6FF] rounded-xl flex items-center justify-center">
                <Building2 size={18} className="text-[#2563EB]" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Información Básica</h3>
                <p className="text-xs text-gray-400">Detalles legales y de contacto visibles para clientes</p>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <Input label="Nombre Comercial" value={name} onChange={e => setName(e.target.value)} leftIcon={<Building2 size={14} />} />
              <Input label="RUC (Registro Único de Contribuyente)" value={ruc} onChange={e => setRuc(e.target.value)} leftIcon={<Shield size={14} />} />
              <Input label="Dirección Exacta" value={address} onChange={e => setAddress(e.target.value)} leftIcon={<MapPin size={14} />} />
              <Input label="Distrito" value={district} onChange={e => setDistrict(e.target.value)} leftIcon={<MapPin size={14} />} placeholder="Ej. Miraflores" />
              <Input label="Teléfono de Reservas" value={phone} onChange={e => setPhone(e.target.value)} leftIcon={<Phone size={14} />} placeholder="+51 987 654 321" />
              <Input label="Correo Electrónico Público" value={email} onChange={e => setEmail(e.target.value)} leftIcon={<Mail size={14} />} />
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Descripción del negocio</label>
              <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={3} placeholder="Cuéntales a tus clientes qué hace especial a tu carwash..."
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 resize-none" />
              <p className="text-xs text-gray-400 mt-1">{desc.length}/300 caracteres</p>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <CreditCard size={16} className="text-[#2563EB]" /> Métodos de pago aceptados
            </h3>
            <div className="space-y-3">
              {[
                { id: 'cash', label: 'Efectivo', icon: '💵', desc: 'Pago en mano al momento del servicio' },
                { id: 'card', label: 'Tarjeta', icon: '💳', desc: 'Visa, Mastercard, American Express' },
                { id: 'app', label: 'Saldo App', icon: '📱', desc: 'Pago a través de la app CleanSpot' },
              ].map(pm => {
                const included = business.acceptedPayments.includes(pm.id as 'cash' | 'card' | 'app');
                return (
                  <div key={pm.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <span className="text-lg">{pm.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-800">{pm.label}</p>
                      <p className="text-xs text-gray-400">{pm.desc}</p>
                    </div>
                    <Toggle checked={included} onChange={v => {
                      const current = [...business.acceptedPayments];
                      if (v) { if (!current.includes(pm.id as 'cash'|'card'|'app')) current.push(pm.id as 'cash'|'card'|'app'); }
                      else { current.splice(current.indexOf(pm.id as 'cash'|'card'|'app'), 1); }
                      updateBusiness(business.id, { acceptedPayments: current });
                    }} />
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* ── TAB: Operaciones ────────────────────────────────────────────────── */}
      {tab === 'Operaciones' && (
        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="font-bold text-gray-900 mb-1 flex items-center gap-2">
              <Clock size={16} className="text-[#2563EB]" /> Horario de Atención
            </h3>
            <p className="text-xs text-gray-400 mb-4">Configura los horarios de apertura y cierre de cada día</p>
            <div className="space-y-2.5">
              {business.schedule.map((slot, i) => {
                const isToday = new Date().toLocaleDateString('es-PE', { weekday: 'long' }).toLowerCase() === slot.day.toLowerCase();
                return (
                  <div key={i} className={cn('flex items-center gap-3 p-3 rounded-xl border', isToday ? 'bg-[#EFF6FF] border-[#BFDBFE]' : 'bg-gray-50 border-gray-100')}>
                    <div className="w-24 shrink-0">
                      <p className={cn('text-sm font-semibold', isToday ? 'text-[#2563EB]' : 'text-gray-700')}>{slot.day}</p>
                      {isToday && <span className="text-[10px] text-[#2563EB] font-semibold">Hoy</span>}
                    </div>
                    <Toggle checked={!slot.closed} onChange={v => {
                      const sched = [...business.schedule];
                      sched[i] = { ...sched[i], closed: !v };
                      updateBusiness(business.id, { schedule: sched });
                    }} label={slot.closed ? 'Cerrado' : 'Abierto'} />
                    {!slot.closed && (
                      <div className="flex items-center gap-2 ml-auto">
                        <input type="time" defaultValue={slot.open}
                          onBlur={e => { const s = [...business.schedule]; s[i] = { ...s[i], open: e.target.value }; updateBusiness(business.id, { schedule: s }); }}
                          className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-mono" />
                        <span className="text-gray-400 text-xs">–</span>
                        <input type="time" defaultValue={slot.close}
                          onBlur={e => { const s = [...business.schedule]; s[i] = { ...s[i], close: e.target.value }; updateBusiness(business.id, { schedule: s }); }}
                          className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-mono" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <AlertCircle size={16} className="text-orange-500" /> Política de Cancelación
            </h3>
            <textarea defaultValue={business.cancellationPolicy} rows={3}
              onBlur={e => updateBusiness(business.id, { cancellationPolicy: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 resize-none" />
            <div className="mt-3 space-y-2">
              {[
                'Penalización del 50% si cancela en menos de 2 horas.',
                'Cancelación gratuita hasta 1 hora antes del servicio.',
                'Sin reembolsos por cancelaciones el mismo día.',
              ].map((template, i) => (
                <button key={i} onClick={() => updateBusiness(business.id, { cancellationPolicy: template })}
                  className="w-full text-left text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2 hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors">
                  "{template}"
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <Shield size={16} className="text-green-500" /> Verificación y calidad
            </h3>
            <div className="space-y-3">
              {[
                { label: 'Negocio registrado', status: true },
                { label: 'Documentación RUC verificada', status: !!business.ruc },
                { label: 'Al menos 3 fotos subidas', status: business.photos.length >= 3 },
                { label: 'Perfil verificado por CleanSpot', status: business.isVerified },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  {item.status
                    ? <CheckCircle size={16} className="text-green-500 shrink-0" />
                    : <AlertCircle size={16} className="text-yellow-500 shrink-0" />}
                  <span className={cn('text-sm', item.status ? 'text-gray-700' : 'text-yellow-700')}>{item.label}</span>
                  {!item.status && <Badge color="orange" className="ml-auto text-[9px]">Pendiente</Badge>}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ── TAB: Fotos y Media ──────────────────────────────────────────────── */}
      {tab === 'Fotos y Media' && (
        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-gray-900 flex items-center gap-2"><Camera size={16} className="text-[#2563EB]" /> Galería de Fotos</h3>
                <p className="text-xs text-gray-400 mt-0.5">Mínimo 3 fotos recomendadas para mayor visibilidad</p>
              </div>
              <Badge color={business.photos.length >= 3 ? 'green' : 'orange'}>{business.photos.length} / 3+</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {business.photos.map((p, i) => (
                <div key={i} className={cn('relative rounded-2xl overflow-hidden', i === 0 ? 'col-span-2' : '')}>
                  <img src={p} alt="" className={cn('w-full object-cover', i === 0 ? 'h-48' : 'h-28')} />
                  <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 hover:opacity-100">
                    <button className="bg-white/90 text-gray-700 text-xs font-bold px-3 py-1.5 rounded-full">Cambiar</button>
                  </div>
                  {i === 0 && <span className="absolute top-2 left-2 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Portada</span>}
                </div>
              ))}
              <button onClick={() => toast.info('Subida de fotos simulada (funcionalidad real requiere backend)')}
                className="h-28 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center gap-2 text-gray-400 hover:border-[#2563EB] hover:text-[#2563EB] transition-colors">
                <Upload size={18} />
                <span className="text-xs font-semibold">Subir foto</span>
              </button>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-bold text-gray-900 mb-3">Consejos para mejores fotos</h3>
            <div className="space-y-2.5">
              {[
                { tip: 'Fachada del local bien iluminada y limpia', ok: true },
                { tip: 'Foto del área de lavado en acción', ok: business.photos.length >= 2 },
                { tip: 'Resultado antes/después de un servicio', ok: business.photos.length >= 3 },
                { tip: 'Foto del equipo de trabajo', ok: false },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  {item.ok ? <CheckCircle size={14} className="text-green-500 shrink-0" /> : <div className="w-3.5 h-3.5 border-2 border-gray-300 rounded-full shrink-0" />}
                  <span className="text-sm text-gray-600">{item.tip}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ── TAB: Plan y Facturación ─────────────────────────────────────────── */}
      {tab === 'Plan y Facturación' && (
        <div className="space-y-5">
          {/* Current plan */}
          <Card className={cn('p-5 border-2', PLAN_DATA.find(p => p.id === business.membership)?.border || 'border-gray-200')}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center', PLAN_DATA.find(p => p.id === business.membership)?.bg)}>
                  <Crown size={22} className={PLAN_DATA.find(p => p.id === business.membership)?.color} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold uppercase">Plan activo</p>
                  <p className={cn('text-xl font-extrabold', PLAN_DATA.find(p => p.id === business.membership)?.color)}>
                    {business.membership.toUpperCase()}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400">Comisión</p>
                <p className="text-2xl font-extrabold text-gray-900">
                  {PLAN_DATA.find(p => p.id === business.membership)?.commission}
                </p>
                <p className="text-xs text-gray-400">por reserva</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(PLAN_DATA.find(p => p.id === business.membership)?.features || []).map((f, i) => (
                <div key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
                  <Check size={11} className="text-green-500 shrink-0" /> {f}
                </div>
              ))}
            </div>
          </Card>

          {/* Plan comparison */}
          <div>
            <h3 className="font-bold text-gray-900 mb-3">Comparar planes</h3>
            <div className="space-y-3">
              {PLAN_DATA.filter(p => p.id !== business.membership).map(plan => (
                <div key={plan.id} className={cn('bg-white rounded-2xl border-2 p-4', plan.border)}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Crown size={16} className={plan.color} />
                      <h4 className={cn('font-bold', plan.color)}>Plan {plan.name}</h4>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-gray-900">{plan.price}</p>
                      <p className="text-xs text-gray-400">Comisión: {plan.commission}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1 mb-3">
                    {plan.features.slice(0,4).map((f, i) => (
                      <div key={i} className="flex items-center gap-1 text-xs text-gray-500">
                        <Check size={10} className="text-green-500 shrink-0" /> {f}
                      </div>
                    ))}
                  </div>
                  <button onClick={() => { setTargetPlan(plan.id); setUpgradeOpen(true); }}
                    className={cn('w-full py-2.5 rounded-xl text-sm font-bold transition-colors text-white',
                      plan.id === 'pro' ? 'bg-[#2563EB] hover:bg-[#1D4ED8]' : 'bg-purple-600 hover:bg-purple-700')}>
                    Cambiar a Plan {plan.name}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Billing info */}
          <Card className="p-5">
            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <CreditCard size={16} className="text-[#2563EB]" /> Información de facturación
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-2 border-b border-gray-50">
                <span className="text-gray-500">Fecha próximo cobro</span>
                <span className="font-semibold text-gray-800">
                  {business.membership === 'free' ? 'N/A' : new Date(Date.now() + 30*86400000).toLocaleDateString('es-PE', {day:'2-digit',month:'short',year:'numeric'})}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-50">
                <span className="text-gray-500">Método de pago</span>
                <span className="font-semibold text-gray-800">{business.membership === 'free' ? 'Sin cargo' : 'Tarjeta •••• 4242'}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-500">Miembro desde</span>
                <span className="font-semibold text-gray-800">{new Date(business.createdAt).toLocaleDateString('es-PE', {day:'2-digit',month:'short',year:'numeric'})}</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Upgrade modal */}
      <Modal isOpen={upgradeOpen} onClose={() => setUpgradeOpen(false)} title={`Cambiar a Plan ${targetPlan.toUpperCase()}`} size="sm">
        <div className="p-6 space-y-4">
          <div className={cn('rounded-2xl p-4', PLAN_DATA.find(p => p.id === targetPlan)?.bg)}>
            <p className={cn('font-extrabold text-lg', PLAN_DATA.find(p => p.id === targetPlan)?.color)}>Plan {targetPlan.toUpperCase()}</p>
            <p className="text-sm text-gray-600">Comisión reducida al {PLAN_DATA.find(p => p.id === targetPlan)?.commission} por reserva</p>
            <div className="mt-2 space-y-1">
              {PLAN_DATA.find(p => p.id === targetPlan)?.features.map((f, i) => (
                <div key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
                  <Check size={11} className="text-green-500" /> {f}
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-gray-400">Este cambio se activará inmediatamente. Simulación sin cargo real.</p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setUpgradeOpen(false)} className="flex-1 rounded-xl">Cancelar</Button>
            <Button variant="primary" onClick={handleUpgrade} className="flex-1 rounded-xl">Confirmar cambio</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default BusinessSettingsPage;
