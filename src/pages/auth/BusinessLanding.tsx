import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Search, Bell, Camera, Clock, Check, Building2 } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../stores/appStore';
import { Button, Input, Textarea, Select, Logo } from '../../components/ui';
import { handleImgError, formatPeruPhone } from '../../utils';
import type { Business, WeeklySchedule } from '../../types';

const DEFAULT_SCHEDULE: WeeklySchedule[] = [
  { day: 'Lunes', open: '08:00', close: '18:00', closed: false },
  { day: 'Martes', open: '08:00', close: '18:00', closed: false },
  { day: 'Miércoles', open: '08:00', close: '18:00', closed: false },
  { day: 'Jueves', open: '08:00', close: '18:00', closed: false },
  { day: 'Viernes', open: '08:00', close: '18:00', closed: false },
  { day: 'Sábado', open: '08:00', close: '18:00', closed: false },
  { day: 'Domingo', open: '00:00', close: '00:00', closed: true },
];

const PLANS = [
  {
    id: 'free', name: 'Free', price: 'S/ 0', commission: '15% por reserva',
    desc: 'Ideal para nuevos negocios que quieren probar la plataforma.',
    features: ['Perfil básico en el mapa', 'Gestión de 3 servicios', 'Calendario básico', 'Comisión del 15%', 'Soporte por email'],
  },
  {
    id: 'pro', name: 'Pro', price: 'S/ 49', commission: '10% por reserva', popular: true,
    desc: 'Perfecto para negocios en crecimiento que buscan eficiencia.',
    features: ['Perfil destacado en el mapa', 'Servicios ilimitados', 'Métricas avanzadas', 'Gestión de promociones', 'Comisión reducida (10%)', 'Soporte prioritario'],
  },
  {
    id: 'max', name: 'Max', price: 'S/ 99', commission: '5% por reserva',
    desc: 'Para los líderes del mercado que quieren dominio total.',
    features: ['Posicionamiento TOP 1', 'API de integración', 'Reportes PDF mensuales', 'Marketing automatizado', 'Comisión mínima (5%)', 'Gestor de cuenta dedicado'],
  },
];

const formSchema = z.object({
  businessName: z.string().min(3, 'Mínimo 3 caracteres'),
  ruc: z.string().regex(/^\d{11}$/, 'RUC debe tener 11 dígitos'),
  category: z.string().min(1, 'Selecciona una categoría'),
  address: z.string().min(5, 'Dirección requerida'),
  phone: z.string().regex(/^9\d{8}$/, 'Celular debe empezar con 9 y tener 9 dígitos'),
  services: z.string().min(5, 'Describe al menos un servicio'),
  openTime: z.string(),
  closeTime: z.string(),
  ownerName: z.string().min(2, 'Nombre requerido'),
  ownerEmail: z.string().email('Email inválido'),
  ownerPassword: z.string().min(6, 'Mínimo 6 caracteres'),
  terms: z.boolean().refine(v => v, 'Debes aceptar los términos'),
});

const BusinessLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { register: registerUser, addBusiness, login } = useStore();
  const [selectedPlan, setSelectedPlan] = useState('pro');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { openTime: '08:00', closeTime: '18:00' },
  });

  const onSubmit = handleSubmit(async (data) => {
    await new Promise(r => setTimeout(r, 700));
    const { users } = useStore.getState();
    if (users.find(u => u.email === data.ownerEmail)) { toast.error('Este email ya está registrado'); return; }

    const businessId = `b${Date.now()}`;
    const owner = registerUser({
      name: data.ownerName, email: data.ownerEmail, password: data.ownerPassword,
      role: 'business', businessId,
    });

    const newBusiness: Business = {
      id: businessId, name: data.businessName, address: data.address, district: 'Lima',
      ruc: data.ruc, lat: -12.0464 + (Math.random()-0.5)*0.08, lng: -77.0428 + (Math.random()-0.5)*0.08,
      phone: formatPeruPhone(data.phone), email: data.ownerEmail, photos: ['https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=800'],
      description: data.services, schedule: DEFAULT_SCHEDULE.map(s => s.closed ? s : { ...s, open: data.openTime, close: data.closeTime }),
      services: [], promotions: [], rating: 0, totalReviews: 0,
      membership: selectedPlan as 'free' | 'pro' | 'max', status: 'pending', ownerId: owner.id,
      createdAt: new Date().toISOString().split('T')[0], cancellationPolicy: 'Penalización del 50% si cancelas en menos de 2 horas.',
      category: data.category, isVerified: false, acceptedPayments: ['cash'], blockedSlots: [],
    };

    addBusiness(newBusiness);
    login(data.ownerEmail, data.ownerPassword);
    toast.success('¡Negocio registrado! Pendiente de revisión por el administrador.');
    navigate('/business/dashboard');
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Logo size="md" />
          <span className="font-extrabold text-gray-900 text-lg">CleanSpot</span>
        </div>
        <div className="hidden md:flex items-center gap-2 flex-1 max-w-xs ml-8">
          <div className="relative w-full">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input placeholder="Search..." className="w-full pl-8 pr-4 py-2 text-sm border border-gray-200 rounded-xl" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Bell size={18} className="text-gray-400" />
          <Link to="/login" className="bg-[#2563EB] text-white text-sm font-bold px-4 py-2 rounded-xl">Sign In</Link>
        </div>
      </header>

      <div className="bg-[#EFF6FF] px-6 py-10">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8 items-center">
          <div>
            <span className="inline-block bg-white text-[#2563EB] text-xs font-bold px-3 py-1 rounded-full mb-3 shadow-sm">Socios CleanSpot</span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">
              Aumenta tus clientes y gestiona tu negocio en <span className="text-[#2563EB]">un solo lugar.</span>
            </h1>
            <p className="text-gray-500 mt-4 text-sm leading-relaxed">
              Únete a la red de carwashes más grande de Lima. Digitaliza tus citas, acepta pagos online y fideliza a tus clientes con nuestra plataforma líder.
            </p>
            <Button variant="primary" size="lg" className="mt-5 rounded-xl"
              onClick={() => document.getElementById('reg-form')?.scrollIntoView({ behavior: 'smooth' })}>
              Ver Planes de Negocio
            </Button>
            <div className="flex items-center gap-2 mt-5">
              <div className="flex -space-x-2">
                {[1,2,3].map(i => <div key={i} className="w-8 h-8 rounded-full bg-gray-300 border-2 border-white" />)}
              </div>
              <span className="text-sm text-gray-500">+250 carwashes ya confían en nosotros</span>
            </div>
          </div>
          <div className="relative">
            <img onError={handleImgError} src="https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=600" alt="" className="rounded-2xl shadow-xl w-full h-64 object-cover" />
            <div className="absolute -bottom-4 -left-4 bg-white rounded-2xl shadow-lg p-3 flex items-center gap-2">
              <div className="w-9 h-9 bg-yellow-50 rounded-xl flex items-center justify-center">⚡</div>
              <div>
                <p className="font-extrabold text-gray-900">+45%</p>
                <p className="text-xs text-gray-400">Incremento en reservas</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-10 max-w-5xl mx-auto">
        <h2 className="text-2xl font-extrabold text-gray-900 text-center mb-1">Escoge el plan ideal para tu crecimiento</h2>
        <p className="text-sm text-gray-400 text-center mb-8">Sin costos ocultos. Elige la transparencia y el poder de gestión que tu carwash merece.</p>

        <div className="grid md:grid-cols-3 gap-5">
          {PLANS.map(plan => (
            <div key={plan.id} onClick={() => setSelectedPlan(plan.id)}
              className={`relative bg-white rounded-2xl border-2 p-5 cursor-pointer transition-all ${
                selectedPlan === plan.id ? 'border-[#2563EB] shadow-lg' : 'border-gray-100'
              }`}>
              {plan.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#2563EB] text-white text-xs font-bold px-3 py-1 rounded-full">Más Popular</span>}
              <h3 className="font-bold text-gray-800">{plan.name}</h3>
              <p className="text-xs text-gray-400 mb-3">{plan.desc}</p>
              <p className="text-2xl font-extrabold text-gray-900">{plan.price}</p>
              <p className="text-xs text-[#2563EB] font-semibold mb-3">{plan.commission}</p>
              <ul className="space-y-1.5 mb-4">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-1.5 text-xs text-gray-600">
                    <Check size={12} className="text-green-500 mt-0.5 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <button type="button" className={`w-full py-2.5 rounded-xl text-sm font-bold ${selectedPlan === plan.id ? 'bg-[#2563EB] text-white' : 'border border-gray-200 text-gray-700'}`}>
                Elegir plan {plan.name}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div id="reg-form" className="px-6 py-10 max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 bg-[#EFF6FF] rounded-xl flex items-center justify-center"><Building2 size={18} className="text-[#2563EB]" /></div>
            <div>
              <h2 className="font-extrabold text-gray-900">Registro de Nuevo Negocio</h2>
              <p className="text-xs text-gray-400">Completa los datos para iniciar tu proceso de afiliación.</p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="space-y-4 mt-5">
            <div className="grid md:grid-cols-2 gap-4">
              <Input label="Nombre Comercial del Negocio" placeholder="Ej. El Brillo de Lima" error={errors.businessName?.message} {...register('businessName')} />
              <Input label="RUC (11 dígitos)" placeholder="10XXXXXXXXX" inputMode="numeric" maxLength={11} error={errors.ruc?.message} {...register('ruc')} />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <Select label="Categoría" options={[
                { value: '', label: 'Selecciona...' },
                { value: 'Car wash', label: 'Car wash' },
                { value: 'Detailing', label: 'Detailing' },
                { value: 'Lavado Express', label: 'Lavado Express' },
                { value: 'Premium', label: 'Premium' },
              ]} error={errors.category?.message} {...register('category')} />
              <Input label="Celular de contacto (Yape/Plin)" placeholder="987 654 321" inputMode="numeric" maxLength={9}
                error={errors.phone?.message} {...register('phone')} />
            </div>
            <Input label="Dirección Exacta (Lima)" placeholder="Av. Los Jazmines 456, Surco" error={errors.address?.message} {...register('address')} />

            <div>
              <label className="text-sm font-bold text-gray-800 mb-2 block">Fotos del Negocio (Mínimo 3)</label>
              <p className="text-xs text-gray-400 mb-2">Sube fotos de la fachada, áreas de trabajo y resultados de lavados. Esto genera confianza en los usuarios.</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Subir Logo', sub: 'LOGO / ÍCONO' },
                  { label: 'Fachada', sub: 'FOTO PORTADA' },
                  { label: 'Interior', sub: 'GALERÍA 1' },
                  { label: 'Resultado', sub: 'GALERÍA 2' },
                ].map(item => (
                  <button key={item.label} type="button" onClick={() => toast.info('Subida simulada')}
                    className="flex flex-col items-center justify-center gap-1.5 h-24 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 hover:border-[#2563EB] hover:text-[#2563EB] transition-colors">
                    <Camera size={18} />
                    <span className="text-xs font-semibold">{item.label}</span>
                    <span className="text-[9px] text-gray-300">{item.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-bold text-gray-800 mb-1.5 block">Servicios principales</label>
              <Textarea placeholder="Ej. Lavado de salón, Encerado orbital, Lavado de motor, Tratamiento cerámico..." rows={3}
                error={errors.services?.message} {...register('services')} />
              <p className="text-xs text-gray-400 mt-1">Podrás configurar precios y duraciones detalladas una vez que tu cuenta sea aprobada.</p>
            </div>

            <div className="bg-gray-50 rounded-2xl p-4">
              <label className="text-sm font-bold text-gray-800 mb-3 block flex items-center gap-1.5"><Clock size={15} /> Horario de Atención Estimado</label>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">De:</span>
                  <input type="time" {...register('openTime')} className="border border-gray-200 rounded-xl px-3 py-2 text-sm" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">A:</span>
                  <input type="time" {...register('closeTime')} className="border border-gray-200 rounded-xl px-3 py-2 text-sm" />
                </div>
                <span className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm font-semibold text-gray-600 ml-auto">Lun - Sáb</span>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <h3 className="text-sm font-bold text-gray-800 mb-3">Datos del propietario</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <Input label="Tu nombre" placeholder="Carlos Quispe" error={errors.ownerName?.message} {...register('ownerName')} />
                <Input label="Tu email" type="email" placeholder="tu@email.com" error={errors.ownerEmail?.message} {...register('ownerEmail')} />
              </div>
              <div className="mt-4">
                <Input label="Contraseña" type="password" placeholder="Mínimo 6 caracteres" error={errors.ownerPassword?.message} {...register('ownerPassword')} />
              </div>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" className="mt-0.5 accent-[#2563EB] w-4 h-4" {...register('terms')} />
              <span className="text-xs text-gray-500">
                Al hacer clic en enviar, aceptas nuestros <span className="text-[#2563EB] font-semibold">Términos para Socios</span> y la <span className="text-[#2563EB] font-semibold">Política de Privacidad</span>.
              </span>
            </label>
            {errors.terms && <p className="text-xs text-red-500">{errors.terms.message}</p>}

            <Button type="submit" variant="primary" size="full" loading={isSubmitting} className="rounded-xl">
              Enviar para Revisión →
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-500 mt-4">
          ¿Ya tienes cuenta? <Link to="/login" className="text-[#2563EB] font-bold">Inicia sesión</Link>
        </p>
      </div>

      <footer className="bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-between text-xs text-gray-400">
        <span>© 2026 CleanSpot Lima. All rights reserved.</span>
        <div className="flex gap-4"><span>Privacy</span><span>Terms</span><span>Help</span></div>
      </footer>
    </div>
  );
};

export default BusinessLandingPage;
