import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ow } from '../../utils/ow';
import { 
  Eye, Building2, Clock, Camera, CreditCard, ChevronRight, 
  CheckCircle, AlertCircle, Crown, Zap, Droplets, MapPin, 
  Phone, Mail, Shield, Star, Upload, Store, Activity, Image as ImageIcon,
  HelpCircle, Trash2, ShieldCheck, FileText, Info
} from 'lucide-react';
import { useStore } from '../../stores/appStore';
import { Button, Input, Modal, Card, Badge, Toggle } from '../../components/ui';
import { cn, handleImgError } from '../../utils';
import type { MembershipPlan, PaymentMethod } from '../../types';
import { PAYMENT_META, PAYMENT_OPTIONS_ORDER, PaymentMethodIcon } from '../../components/payments/paymentMeta';
import { useApiCall } from '../../hooks/useApiCall';

const TABS = [
  { id: 'perfil', label: 'Perfil Comercial', icon: Store, desc: 'Identidad y contacto' },
  { id: 'operaciones', label: 'Operaciones', icon: Activity, desc: 'Horarios y políticas' },
  { id: 'media', label: 'Fotos y Galería', icon: ImageIcon, desc: 'Imágenes del local' },
  { id: 'facturacion', label: 'Suscripción', icon: Crown, desc: 'Planes y pagos' },
] as const;

type TabId = typeof TABS[number]['id'];

const PLAN_DATA = [
  {
    id: 'free' as MembershipPlan, name: 'Básico', price: 'S/ 0', subtitle: 'Gratis por siempre', commission: '15%',
    features: ['Perfil básico en el mapa','Hasta 3 servicios','Calendario básico','Soporte por email'],
    color: 'text-gray-700 dark:text-gray-300', bg: 'bg-gray-100 dark:bg-white/10', border: 'border-gray-200 dark:border-white/15', gradient: 'from-gray-100 to-gray-50'
  },
  {
    id: 'pro' as MembershipPlan, name: 'Pro', price: 'S/ 49', subtitle: 'por mes', commission: '8%',
    features: ['Perfil destacado en mapa','Servicios ilimitados','Métricas avanzadas','Gestión de promociones','Soporte prioritario'],
    color: 'text-[#2563EB]', bg: 'bg-[#EFF6FF]', border: 'border-[#2563EB]', gradient: 'from-[#EFF6FF] to-blue-50/20'
  },
  {
    id: 'max' as MembershipPlan, name: 'Elite', price: 'S/ 99', subtitle: 'por mes', commission: '3%',
    features: ['Posicionamiento TOP 1','API de integración','Reportes PDF mensuales','Marketing automatizado','Gestor de cuenta dedicado'],
    color: 'text-purple-600', bg: 'bg-purple-100', border: 'border-purple-300', gradient: 'from-purple-50 to-white'
  },
];

const BusinessSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { getMyBusiness, updateBusiness, upgradeBusinessMembership } = useStore();
  const business = getMyBusiness();
  const [activeTab, setActiveTab] = useState<TabId>('perfil');
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [targetPlan, setTargetPlan] = useState<MembershipPlan>('pro');
  const { run: runSave, loading: saving } = useApiCall<void>();

  // Form states
  const [name, setName] = useState(business?.name || '');
  const [ruc, setRuc] = useState(business?.ruc || '');
  const [address, setAddress] = useState(business?.address || '');
  const [district, setDistrict] = useState(business?.district || '');
  const [phone, setPhone] = useState(business?.phone || '');
  const [email, setEmail] = useState(business?.email || '');
  const [desc, setDesc] = useState(business?.description || '');
  const [walletPhone, setWalletPhone] = useState(business?.walletPhone || business?.phone || '');

  if (!business) return null;

  const hasChanges = useMemo(() => {
    return name !== business.name || ruc !== business.ruc || address !== business.address ||
           district !== business.district || phone !== business.phone || email !== business.email ||
           desc !== business.description || walletPhone !== (business.walletPhone || business.phone);
  }, [name, ruc, address, district, phone, email, desc, walletPhone, business]);

  const resetChanges = () => {
    setName(business.name); setRuc(business.ruc); setAddress(business.address);
    setDistrict(business.district); setPhone(business.phone); setEmail(business.email);
    setDesc(business.description); setWalletPhone(business.walletPhone || business.phone);
  };

  const handleSave = () => {
    if (!name.trim()) { ow.error('El nombre comercial es obligatorio'); return; }
    runSave(
      () => { 
        updateBusiness(business.id, { 
          name: name.trim(), ruc, address, district, phone, email, description: desc, walletPhone 
        }); 
      },
      { loadingMsg: 'Guardando configuración...', successMsg: '¡Configuración actualizada con éxito!', minMs: 800 }
    );
  };

  const handleUpgrade = () => runSave(
    () => { upgradeBusinessMembership(business.id, targetPlan); setUpgradeOpen(false); },
    { loadingMsg: `Activando Plan ${targetPlan.toUpperCase()}...`, successMsg: `¡Felicidades! Ahora eres Plan ${targetPlan.toUpperCase()}.`, minMs: 1500 }
  );

  const completeness = useMemo(() => {
    let score = 0;
    if (business.name) score += 20;
    if (business.ruc) score += 20;
    if (business.address) score += 20;
    if (business.phone) score += 20;
    if (business.photos.length >= 3) score += 20;
    return score;
  }, [business]);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-24 relative min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">Configuración</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5 font-medium">Administra la información, reglas y plan de tu negocio.</p>
        </div>
        <Button variant="outline" className="rounded-xl gap-2 font-bold shadow-sm dark:shadow-none hover:shadow bg-white dark:bg-[#0F172A]" onClick={() => navigate(`/carwash/${business.id}`)}>
          <Eye size={16} className="text-[#2563EB]" /> Ver Perfil Público
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar Navigation */}
        <div className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24 space-y-4">
          {/* Profile Completeness Widget */}
          <Card className="p-5 border-0 shadow-lg shadow-gray-200/40 bg-gradient-to-br from-white to-gray-50/50">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-extrabold text-gray-800 dark:text-gray-100 uppercase tracking-wider flex items-center gap-1.5">
                <Star size={14} className={completeness === 100 ? "text-yellow-500 fill-yellow-500" : "text-gray-400 dark:text-gray-500"} /> 
                Completitud
              </span>
              <span className={cn('text-lg font-extrabold', completeness === 100 ? 'text-green-500' : completeness >= 60 ? 'text-yellow-500' : 'text-red-500')}>
                {completeness}%
              </span>
            </div>
            <div className="bg-gray-100 dark:bg-white/10 rounded-full h-2 mb-3 overflow-hidden">
              <div className={cn('h-full rounded-full transition-all duration-1000 ease-out relative', completeness === 100 ? 'bg-green-500' : completeness >= 60 ? 'bg-yellow-500' : 'bg-red-400')}
                style={{ width: `${completeness}%` }}>
                  {completeness === 100 && <div className="absolute inset-0 bg-white/20 animate-pulse" />}
              </div>
            </div>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
              {completeness === 100 ? '¡Excelente! Tu perfil está completo y optimizado para atraer clientes.' : 
               completeness >= 60 ? 'Vas por buen camino. Agrega fotos y detalles para llegar al 100%.' : 
               'Un perfil incompleto genera desconfianza. Completa tus datos para destacar.'}
            </p>
          </Card>

          {/* Navigation Menu */}
          <nav className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 scrollbar-hide">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={cn('flex items-center gap-3 p-3 rounded-2xl transition-all text-left min-w-[200px] lg:min-w-0 flex-1',
                    isActive ? 'bg-white dark:bg-[#0F172A] shadow-md shadow-gray-200/50 border border-gray-100 dark:border-white/10' : 'hover:bg-gray-100/80 border border-transparent text-gray-600 dark:text-gray-400')}>
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors", 
                    isActive ? "bg-[#2563EB]/10 text-[#2563EB]" : "bg-gray-100 dark:bg-white/10 text-gray-500 dark:text-gray-400")}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className={cn("text-sm font-extrabold", isActive ? "text-[#2563EB]" : "text-gray-700 dark:text-gray-300")}>{tab.label}</p>
                    <p className={cn("text-[10px] font-medium mt-0.5", isActive ? "text-[#2563EB]/70" : "text-gray-400 dark:text-gray-500")}>{tab.desc}</p>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Content Area */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-6">
          
          {/* ── TAB: PERFIL COMERCIAL ────────────────────────────────────────── */}
          {activeTab === 'perfil' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Card className="p-0 overflow-hidden border-0 shadow-lg shadow-gray-200/30">
                <div className="p-5 sm:p-6 border-b border-gray-100 dark:border-white/10 bg-white dark:bg-[#0F172A]">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100/50 flex items-center justify-center border border-blue-100/50 shrink-0">
                      <Building2 size={24} className="text-[#2563EB]" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">Información Pública</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Los datos principales que tus clientes verán en la aplicación.</p>
                    </div>
                  </div>
                </div>
                <div className="p-5 sm:p-6 bg-gray-50/30 space-y-6">
                  <div className="grid sm:grid-cols-2 gap-x-5 gap-y-6">
                    <Input label="Nombre del Car Wash" value={name} onChange={e => setName(e.target.value)} leftIcon={<Store size={16} className="text-gray-400 dark:text-gray-500"/>} className="bg-white dark:bg-[#0F172A]" />
                    <Input label="RUC / NIT" value={ruc} onChange={e => setRuc(e.target.value)} leftIcon={<FileText size={16} className="text-gray-400 dark:text-gray-500"/>} className="bg-white dark:bg-[#0F172A]" />
                    <div className="sm:col-span-2">
                      <Input label="Dirección Exacta" value={address} onChange={e => setAddress(e.target.value)} leftIcon={<MapPin size={16} className="text-gray-400 dark:text-gray-500"/>} className="bg-white dark:bg-[#0F172A]" />
                    </div>
                    <Input label="Distrito / Ciudad" value={district} onChange={e => setDistrict(e.target.value)} leftIcon={<MapPin size={16} className="text-gray-400 dark:text-gray-500"/>} placeholder="Ej. Miraflores" className="bg-white dark:bg-[#0F172A]" />
                    <Input label="Teléfono Público" value={phone} onChange={e => setPhone(e.target.value)} leftIcon={<Phone size={16} className="text-gray-400 dark:text-gray-500"/>} placeholder="+51 987 654 321" className="bg-white dark:bg-[#0F172A]" />
                    <div className="sm:col-span-2">
                      <Input label="Correo Electrónico (Opcional)" value={email} onChange={e => setEmail(e.target.value)} leftIcon={<Mail size={16} className="text-gray-400 dark:text-gray-500"/>} className="bg-white dark:bg-[#0F172A]" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-extrabold text-gray-700 dark:text-gray-300 mb-2">Acerca del negocio</label>
                    <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={4} placeholder="Describe qué hace único a tu servicio..."
                      className="w-full bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 resize-none transition-shadow hover:border-gray-300 font-medium text-gray-800 dark:text-gray-100" />
                    <div className="flex justify-between items-center mt-1.5">
                      <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">Usa palabras clave para mejorar tu búsqueda en la app.</p>
                      <p className={cn("text-xs font-bold", desc.length > 250 ? "text-orange-500" : "text-gray-400 dark:text-gray-500")}>{desc.length}/300</p>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-0 overflow-hidden border-0 shadow-lg shadow-gray-200/30">
                <div className="p-5 sm:p-6 border-b border-gray-100 dark:border-white/10 bg-white dark:bg-[#0F172A]">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-50 to-orange-100/50 flex items-center justify-center border border-orange-100/50 shrink-0">
                      <CreditCard size={24} className="text-orange-500" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">Métodos de Pago</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Selecciona cómo pueden pagarte tus clientes físicos.</p>
                    </div>
                  </div>
                </div>
                <div className="p-5 sm:p-6 bg-gray-50/30">
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {PAYMENT_OPTIONS_ORDER.map(id => {
                      const meta = PAYMENT_META[id];
                      const isIncluded = business.acceptedPayments.includes(id);
                      return (
                        <div key={id} className={cn("flex items-center gap-3 p-4 rounded-2xl border transition-all", 
                          isIncluded ? "bg-white dark:bg-[#0F172A] border-[#2563EB]/20 shadow-sm dark:shadow-none ring-1 ring-[#2563EB]/5" : "bg-white dark:bg-[#0F172A] border-gray-100 dark:border-white/10 opacity-70 hover:opacity-100")}>
                          <span className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', meta.soft)}>
                            <PaymentMethodIcon method={id} size={id === 'yape' || id === 'plin' ? 22 : 18} className={meta.color} />
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-extrabold text-gray-900 dark:text-white truncate">{meta.label}</p>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium truncate">{meta.desc}</p>
                          </div>
                          <Toggle checked={isIncluded} onChange={v => {
                            const current = [...business.acceptedPayments];
                            if (v && !current.includes(id as PaymentMethod)) current.push(id as PaymentMethod);
                            else if (!v) current.splice(current.indexOf(id as PaymentMethod), 1);
                            updateBusiness(business.id, { acceptedPayments: current });
                          }} />
                        </div>
                      );
                    })}
                  </div>

                  {(business.acceptedPayments.includes('yape') || business.acceptedPayments.includes('plin')) && (
                    <div className="mt-5 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl border border-blue-100/50 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                      <div className="w-10 h-10 bg-white dark:bg-[#0F172A] rounded-full flex items-center justify-center shrink-0 shadow-sm dark:shadow-none text-[#2563EB]">
                        <Phone size={18} />
                      </div>
                      <div className="flex-1 w-full sm:w-auto">
                        <p className="text-sm font-extrabold text-gray-900 dark:text-white mb-2">Número para Billeteras Digitales</p>
                        <Input value={walletPhone} onChange={e => setWalletPhone(e.target.value)} placeholder="Ej. 987654321" className="bg-white dark:bg-[#0F172A] sm:max-w-xs" />
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1.5 font-medium flex items-center gap-1"><Info size={12}/> Este número se mostrará parcialmente oculto al cliente.</p>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}

          {/* ── TAB: OPERACIONES ───────────────────────────────────────────── */}
          {activeTab === 'operaciones' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Card className="p-0 overflow-hidden border-0 shadow-lg shadow-gray-200/30">
                <div className="p-5 sm:p-6 border-b border-gray-100 dark:border-white/10 bg-white dark:bg-[#0F172A]">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-50 to-indigo-100/50 flex items-center justify-center border border-indigo-100/50 shrink-0">
                      <Clock size={24} className="text-indigo-500" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">Horario de Atención</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Define cuándo puedes recibir clientes y citas.</p>
                    </div>
                  </div>
                </div>
                <div className="p-0">
                  <div className="divide-y divide-gray-100 dark:divide-white/10">
                    {business.schedule.map((slot, i) => {
                      const isToday = new Date().toLocaleDateString('es-PE', { weekday: 'long' }).toLowerCase() === slot.day.toLowerCase();
                      return (
                        <div key={i} className={cn('flex flex-col sm:flex-row sm:items-center gap-4 p-4 sm:px-6 transition-colors', 
                          isToday ? 'bg-indigo-50/30' : 'bg-white dark:bg-[#0F172A] hover:bg-gray-50/50')}>
                          
                          <div className="flex items-center gap-4 sm:w-1/3">
                            <Toggle checked={!slot.closed} onChange={v => {
                              const sched = [...business.schedule];
                              sched[i] = { ...sched[i], closed: !v };
                              updateBusiness(business.id, { schedule: sched });
                            }} />
                            <div className="flex items-center gap-2">
                              <p className={cn('text-sm font-bold w-24', !slot.closed ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500')}>{slot.day}</p>
                              {isToday && <Badge color="blue" className="text-[9px] px-1.5 shadow-sm dark:shadow-none">HOY</Badge>}
                            </div>
                          </div>

                          <div className="flex-1 flex justify-end">
                            {slot.closed ? (
                              <span className="text-xs font-extrabold text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-white/10 px-3 py-1.5 rounded-lg">DÍA CERRADO</span>
                            ) : (
                              <div className="flex items-center gap-2 bg-gray-50 dark:bg-white/5 p-1.5 rounded-xl border border-gray-100 dark:border-white/10">
                                <input type="time" defaultValue={slot.open}
                                  onBlur={e => { const s = [...business.schedule]; s[i] = { ...s[i], open: e.target.value }; updateBusiness(business.id, { schedule: s }); }}
                                  className="bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/15 rounded-lg px-3 py-1.5 text-xs font-bold font-mono text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-[#2563EB]/30 outline-none" />
                                <span className="text-gray-400 dark:text-gray-500 font-bold text-xs px-1">a</span>
                                <input type="time" defaultValue={slot.close}
                                  onBlur={e => { const s = [...business.schedule]; s[i] = { ...s[i], close: e.target.value }; updateBusiness(business.id, { schedule: s }); }}
                                  className="bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/15 rounded-lg px-3 py-1.5 text-xs font-bold font-mono text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-[#2563EB]/30 outline-none" />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Card>

              <Card className="p-0 overflow-hidden border-0 shadow-lg shadow-gray-200/30">
                <div className="p-5 sm:p-6 border-b border-gray-100 dark:border-white/10 bg-white dark:bg-[#0F172A]">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-50 to-red-100/50 flex items-center justify-center border border-red-100/50 shrink-0">
                      <ShieldCheck size={24} className="text-red-500" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">Política de Cancelación</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Reglas para clientes que cancelan a última hora.</p>
                    </div>
                  </div>
                </div>
                <div className="p-5 sm:p-6 bg-gray-50/30">
                  <textarea value={business.cancellationPolicy || ''} rows={3}
                    onChange={e => updateBusiness(business.id, { cancellationPolicy: e.target.value })}
                    className="w-full bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 resize-none font-medium text-gray-800 dark:text-gray-100 shadow-sm dark:shadow-none" />
                  
                  <div className="mt-4">
                    <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2.5">Plantillas Recomendadas</p>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {[
                        'Cancelación gratuita hasta 2 horas antes. Luego aplica 50% de cobro.',
                        'Sin penalidades. Agradecemos avisar con anticipación.',
                        'Tolerancia de 15 minutos de retraso. Sin reembolsos el mismo día.',
                        'Se requiere reprogramar con 24h de anticipación para evitar recargos.'
                      ].map((template, i) => (
                        <button key={i} onClick={() => updateBusiness(business.id, { cancellationPolicy: template })}
                          className="text-left text-xs text-gray-600 dark:text-gray-400 bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/15 rounded-xl px-4 py-3 hover:border-[#2563EB] hover:bg-blue-50/50 hover:text-[#2563EB] font-medium transition-all shadow-sm dark:shadow-none">
                          "{template}"
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* ── TAB: FOTOS Y MEDIA ─────────────────────────────────────────── */}
          {activeTab === 'media' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Card className="p-0 overflow-hidden border-0 shadow-lg shadow-gray-200/30">
                <div className="p-5 sm:p-6 border-b border-gray-100 dark:border-white/10 bg-white dark:bg-[#0F172A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 flex items-center justify-center border border-emerald-100/50 shrink-0">
                      <Camera size={24} className="text-emerald-500" />
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">Galería de Fotos</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">La primera impresión entra por los ojos.</p>
                    </div>
                  </div>
                  <Badge color={business.photos.length >= 3 ? 'green' : 'orange'} className="px-3 py-1 shadow-sm dark:shadow-none shrink-0 self-start sm:self-auto">
                    {business.photos.length} de 3 mínimas
                  </Badge>
                </div>
                
                <div className="p-5 sm:p-6 bg-gray-50/30">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {business.photos.map((photo, i) => (
                      <div key={i} className={cn('relative rounded-2xl overflow-hidden group shadow-sm dark:shadow-none bg-gray-200', i === 0 ? 'sm:col-span-2 lg:col-span-2 row-span-2' : 'aspect-[4/3]')}>
                        <img onError={handleImgError} src={photo} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                          <div className="flex justify-end">
                            <button onClick={() => {
                              const newPhotos = [...business.photos];
                              newPhotos.splice(i, 1);
                              updateBusiness(business.id, { photos: newPhotos });
                            }} className="w-8 h-8 bg-white/20 hover:bg-red-500 hover:text-white backdrop-blur-md text-white rounded-full flex items-center justify-center transition-colors">
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <button className="bg-white dark:bg-[#0F172A] text-gray-900 dark:text-white text-xs font-extrabold px-4 py-2 rounded-xl shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all mx-auto">
                            Reemplazar
                          </button>
                        </div>
                        {i === 0 && <span className="absolute top-3 left-3 bg-white dark:bg-[#0F172A] text-gray-900 dark:text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-sm dark:shadow-none flex items-center gap-1.5"><Star size={10} className="text-yellow-500 fill-yellow-500"/> FOTO PORTADA</span>}
                      </div>
                    ))}
                    
                    <label className={cn("cursor-pointer border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center gap-3 text-gray-400 dark:text-gray-500 hover:border-[#2563EB] hover:text-[#2563EB] hover:bg-blue-50/30 transition-all bg-white dark:bg-[#0F172A] shadow-sm dark:shadow-none", business.photos.length === 0 ? "aspect-video sm:col-span-2 lg:col-span-3" : "aspect-[4/3]")}>
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            updateBusiness(business.id, { photos: [...business.photos, reader.result as string] });
                          };
                          reader.readAsDataURL(file);
                        }
                      }} />
                      <div className="w-12 h-12 rounded-full bg-gray-50 dark:bg-white/5 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                        <Upload size={20} />
                      </div>
                      <div>
                        <span className="text-sm font-extrabold block text-center">Subir nueva foto</span>
                        <span className="text-[10px] font-medium block text-center mt-0.5 opacity-70">JPG, PNG hasta 5MB</span>
                      </div>
                    </label>
                  </div>
                </div>
              </Card>

              <Card className="p-0 overflow-hidden border-0 shadow-lg shadow-gray-200/30">
                <div className="p-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center gap-3">
                  <HelpCircle size={20} className="text-blue-200" />
                  <h3 className="font-extrabold">Consejos para una galería irresistible</h3>
                </div>
                <div className="p-5 sm:p-6 bg-white dark:bg-[#0F172A]">
                  <div className="grid sm:grid-cols-2 gap-4">
                    {[
                      { tip: 'Muestra tu fachada completa y limpia', ok: true },
                      { tip: 'Fotos del equipo trabajando (áreas de lavado)', ok: business.photos.length >= 2 },
                      { tip: 'Fotos comparativas de un auto "Antes y Después"', ok: business.photos.length >= 3 },
                      { tip: 'Fotos de la zona de espera de clientes', ok: false },
                    ].map((item, i) => (
                      <div key={i} className={cn("flex items-start gap-3 p-3 rounded-xl border", item.ok ? "bg-green-50/50 border-green-100" : "bg-gray-50 dark:bg-white/5 border-gray-100 dark:border-white/10")}>
                        {item.ok ? <CheckCircle size={18} className="text-green-500 shrink-0 mt-0.5" /> : <div className="w-4 h-4 border-2 border-gray-300 rounded-full shrink-0 mt-0.5" />}
                        <span className={cn("text-sm font-medium", item.ok ? "text-green-800" : "text-gray-500 dark:text-gray-400")}>{item.tip}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* ── TAB: SUSCRIPCIÓN ────────────────────────────────────────────── */}
          {activeTab === 'facturacion' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">Plan Actual</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">Administra tu suscripción a CleanSpot.</p>
                </div>
              </div>

              {/* Current Plan Card */}
              <Card className={cn('p-0 overflow-hidden border-2 shadow-xl', 
                business.membership === 'pro' ? 'border-[#2563EB] shadow-blue-900/10' : 
                business.membership === 'max' ? 'border-purple-500 shadow-purple-900/10' : 
                'border-gray-200 dark:border-white/15 shadow-gray-200/50')}>
                
                <div className={cn("p-6 flex flex-col md:flex-row md:items-center justify-between gap-6", 
                  business.membership === 'free' ? 'bg-gray-50 dark:bg-white/5' : 
                  business.membership === 'pro' ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white' : 
                  'bg-gradient-to-r from-purple-600 to-purple-800 text-white')}>
                  
                  <div className="flex items-center gap-5">
                    <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-inner", 
                      business.membership === 'free' ? 'bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/15' : 'bg-white/10 backdrop-blur-md')}>
                      <Crown size={28} className={business.membership === 'free' ? 'text-gray-400 dark:text-gray-500' : business.membership === 'pro' ? 'text-blue-100' : 'text-purple-200'} />
                    </div>
                    <div>
                      <p className={cn("text-[10px] font-extrabold uppercase tracking-widest mb-1 opacity-80", business.membership === 'free' ? 'text-gray-500 dark:text-gray-400' : 'text-white')}>Tu plan actual</p>
                      <h3 className="text-3xl font-black tracking-tight flex items-center gap-2">
                        {business.membership.toUpperCase()}
                        {business.membership !== 'free' && <span title="Activo" className="flex"><ShieldCheck size={20} className="text-green-300" /></span>}
                      </h3>
                    </div>
                  </div>
                  
                  <div className={cn("md:text-right p-4 rounded-2xl", business.membership === 'free' ? 'bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/15' : 'bg-black/10 backdrop-blur-md')}>
                    <p className="text-xs opacity-80 font-bold uppercase tracking-wider mb-1">Comisión actual</p>
                    <p className="text-3xl font-black">
                      {PLAN_DATA.find(p => p.id === business.membership)?.commission}
                    </p>
                    <p className="text-[10px] opacity-80 font-medium">por reserva completada</p>
                  </div>
                </div>
                
                {business.membership !== 'free' && (
                  <div className="bg-white dark:bg-[#0F172A] p-5 border-t border-gray-100 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-50 dark:bg-green-500/10 flex items-center justify-center border border-green-100">
                        <CheckCircle size={18} className="text-green-500" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">Suscripción Activa</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Próxima facturación: {new Date(Date.now() + 30*86400000).toLocaleDateString('es-PE', {day:'2-digit',month:'short',year:'numeric'})}</p>
                      </div>
                    </div>
                    <Button variant="outline" className="rounded-xl font-bold">Ver historial de pagos</Button>
                  </div>
                )}
              </Card>

              {/* Plan Comparison */}
              <div className="pt-6">
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white mb-4">Mejora tu plan</h3>
                <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-5">
                  {PLAN_DATA.map(plan => {
                    const isCurrent = business.membership === plan.id;
                    const isPro = plan.id === 'pro';
                    return (
                      <div key={plan.id} className={cn('relative bg-white dark:bg-[#0F172A] rounded-3xl p-6 border-2 flex flex-col transition-all duration-300', 
                        isCurrent ? 'border-gray-200 dark:border-white/15 opacity-60 grayscale' : 
                        isPro ? 'border-[#2563EB] shadow-xl shadow-blue-900/10 scale-100 xl:scale-105 z-10' : 
                        'border-gray-100 dark:border-white/10 hover:border-gray-300')}>
                        
                        {isPro && !isCurrent && (
                          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#2563EB] to-blue-700 text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-md">
                            Más Elegido
                          </div>
                        )}
                        
                        <div className="mb-6">
                          <Crown size={24} className={cn("mb-4", plan.color)} />
                          <h4 className="text-xl font-black text-gray-900 dark:text-white mb-1">{plan.name}</h4>
                          <div className="flex items-baseline gap-1">
                            <span className="text-3xl font-black text-gray-900 dark:text-white">{plan.price}</span>
                            <span className="text-xs font-bold text-gray-400 dark:text-gray-500">{plan.subtitle}</span>
                          </div>
                        </div>
                        
                        <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-3 mb-6 text-center border border-gray-100 dark:border-white/10">
                          <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-0.5">Comisión</p>
                          <p className={cn("text-xl font-black", plan.color)}>{plan.commission}</p>
                        </div>

                        <div className="flex-1 space-y-3 mb-6">
                          {plan.features.map((f, i) => (
                            <div key={i} className="flex items-start gap-2.5">
                              <CheckCircle size={14} className={cn("shrink-0 mt-0.5", isPro ? "text-[#2563EB]" : "text-gray-400 dark:text-gray-500")} />
                              <span className="text-xs font-medium text-gray-600 dark:text-gray-400 leading-tight">{f}</span>
                            </div>
                          ))}
                        </div>

                        <Button 
                          variant={isCurrent ? "outline" : isPro ? "primary" : "outline"} 
                          className={cn("w-full rounded-xl py-3.5 text-sm font-extrabold transition-all", 
                            isPro && !isCurrent ? "shadow-lg shadow-blue-500/20" : "")}
                          disabled={isCurrent}
                          onClick={() => { if(!isCurrent){ setTargetPlan(plan.id); setUpgradeOpen(true); }}}>
                          {isCurrent ? 'Tu plan actual' : `Cambiar a ${plan.name}`}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Save Banner */}
      {hasChanges && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-5 py-4 rounded-2xl shadow-2xl flex items-center gap-6 z-50 border border-gray-800 animate-in slide-in-from-bottom-5 w-[90%] max-w-md md:w-auto">
          <div className="flex items-center gap-3 flex-1">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
              <AlertCircle size={16} className="text-yellow-400" />
            </div>
            <div className="flex-1">
              <span className="text-sm font-bold block">Cambios sin guardar</span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">Asegúrate de guardar antes de salir.</span>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button className="text-xs font-bold text-gray-400 dark:text-gray-500 hover:text-white transition-colors" onClick={resetChanges}>
              Descartar
            </button>
            <Button variant="primary" size="sm" className="rounded-xl h-9 px-5 shadow-lg shadow-blue-500/20" onClick={handleSave} loading={saving}>
              Guardar todo
            </Button>
          </div>
        </div>
      )}

      {/* Upgrade Modal */}
      <Modal isOpen={upgradeOpen} onClose={() => setUpgradeOpen(false)} title="Confirmar Suscripción" size="sm">
        <div className="p-6">
          <div className="bg-blue-50 dark:bg-blue-500/10 rounded-2xl p-5 border border-blue-100 text-center mb-6">
            <Crown size={32} className="text-[#2563EB] mx-auto mb-3" />
            <h3 className="text-xl font-black text-gray-900 dark:text-white">Plan {PLAN_DATA.find(p=>p.id===targetPlan)?.name}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 font-medium">Estás a un paso de potenciar tu negocio.</p>
          </div>
          
          <div className="space-y-4 mb-6">
            <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-white/10">
              <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">Nueva comisión</span>
              <span className="text-lg font-black text-[#2563EB]">{PLAN_DATA.find(p=>p.id===targetPlan)?.commission}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-white/10">
              <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">Facturación mensual</span>
              <span className="text-lg font-black text-gray-900 dark:text-white">{PLAN_DATA.find(p=>p.id===targetPlan)?.price}</span>
            </div>
          </div>

          <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium text-center mb-6">
            En este entorno de prueba, el cambio se aplicará inmediatamente sin cobros reales.
          </p>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setUpgradeOpen(false)} className="flex-1 rounded-xl font-bold">Cancelar</Button>
            <Button variant="primary" onClick={handleUpgrade} className="flex-1 rounded-xl font-bold shadow-lg shadow-blue-500/20" loading={saving}>Confirmar</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default BusinessSettingsPage;
