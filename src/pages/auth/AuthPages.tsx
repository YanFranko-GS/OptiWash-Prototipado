import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Lock, ArrowRight, ChevronRight, Sparkles, ShieldCheck, Apple,
  Smartphone, Crown, Building2, ShieldQuestion, Eye, EyeOff,
  CheckCircle2, Star, MapPin, X, Droplets
} from 'lucide-react';
import { ow } from '../../utils/ow';
import { useStore } from '../../stores/appStore';
import { Button, Input, Logo } from '../../components/ui';
import { CarWashScene, type WashStage } from '../../components/onboarding/CarWashScene';
import { FloatingAccents } from '../../components/onboarding/FloatingAccents';
import { OnboardingBackdrop } from '../../components/onboarding/OnboardingBackdrop';
import { cn } from '../../utils';

// ─── Splash ───────────────────────────────────────────────────────────────────
export const SplashPage: React.FC = () => {
  const navigate = useNavigate();
  const hasSeenOnboarding = useStore(s => s.hasSeenOnboarding);
  useEffect(() => {
    const t = setTimeout(() => navigate(hasSeenOnboarding ? '/login' : '/onboarding'), 1800);
    return () => clearTimeout(t);
  }, [navigate, hasSeenOnboarding]);
  return (
    <div className="min-h-screen flex flex-col items-center justify-between bg-gradient-to-b from-[#0B1D4D] via-[#1D4ED8] to-[#2563EB] overflow-hidden">
      <div className="absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '18px 18px' }} />
      <div className="flex-1 flex flex-col items-center justify-center gap-5 relative">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 16 }}>
          <Logo size="lg" variant="soft" className="bg-white shadow-2xl" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="text-center">
          <h1 className="text-white text-3xl font-black tracking-tight">OptiWash</h1>
          <p className="text-blue-200 text-xs font-semibold tracking-[0.25em] uppercase mt-1">by CleanSpot</p>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur rounded-full px-4 py-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-white text-xs font-semibold">Cargando experiencia…</span>
          </div>
        </motion.div>
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="pb-16 text-center relative">
        <p className="text-blue-100 text-base font-medium">Tu carwash ideal, a un toque.</p>
        <div className="flex items-center justify-center gap-2 mt-5">
          <div className="w-7 h-1.5 bg-white rounded-full" />
          <div className="w-1.5 h-1.5 bg-white/30 rounded-full" />
          <div className="w-1.5 h-1.5 bg-white/30 rounded-full" />
        </div>
      </motion.div>
    </div>
  );
};

// ─── Onboarding ───────────────────────────────────────────────────────────────
const SLIDES: { eyebrow: string; title: string; highlight: string; desc: string; caption: string; stage: WashStage }[] = [
  { eyebrow: 'Descubre', title: 'Carwash cerca de ti, en un mapa', highlight: 'mapa',
    desc: 'Explora los lavados mejor calificados de Lima con precios, fotos y reseñas reales antes de elegir.',
    caption: '+150 negocios verificados', stage: 0 },
  { eyebrow: 'Reserva', title: 'Agenda tu lavado en segundos', highlight: 'segundos',
    desc: 'Elige servicio, fecha y hora desde tu celular. Sin llamadas, sin filas, sin perder tiempo.',
    caption: 'Confirmación al instante', stage: 1 },
  { eyebrow: 'Disfruta', title: 'Sal con tu auto reluciente', highlight: 'reluciente',
    desc: 'Pagos seguros con Yape, Plin o tarjeta. Calidad garantizada en cada visita.',
    caption: '4.9 ★ calificación promedio', stage: 2 },
];

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const markOnboardingSeen = useStore(s => s.markOnboardingSeen);
  const [slide, setSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const isLast = slide === SLIDES.length - 1;
  const current = SLIDES[slide];
  const [beforeWord, afterWord] = current.title.split(current.highlight);

  const goTo = (i: number) => { if (i === slide || i < 0 || i >= SLIDES.length) return; setDirection(i > slide ? 1 : -1); setSlide(i); };
  const finishOnboarding = (to: string) => { markOnboardingSeen(); navigate(to); };
  const next = () => { if (!isLast) { setDirection(1); setSlide(s => s + 1); } else finishOnboarding('/register'); };
  const handleDragEnd = (_: unknown, info: { offset: { x: number }; velocity: { x: number } }) => {
    const power = info.offset.x + info.velocity.x * 60;
    if (power < -8000 || info.offset.x < -80) { if (!isLast) goTo(slide + 1); }
    else if (power > 8000 || info.offset.x > 80) { if (slide > 0) goTo(slide - 1); }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="relative flex-1 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#0B2D6B] via-[#1D4ED8] to-[#2563EB] pb-10">
        <OnboardingBackdrop stage={current.stage} />
        <div className="absolute top-5 left-5 right-5 z-20 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Logo size="sm" variant="soft" className="bg-white/15 backdrop-blur" />
            <span className="text-white text-xs font-extrabold tracking-tight">OptiWash</span>
          </div>
          {!isLast && (
            <button onClick={() => finishOnboarding('/register')}
              className="px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur text-white text-xs font-semibold hover:bg-white/25 transition-colors">
              Omitir
            </button>
          )}
        </div>
        <AnimatePresence mode="wait">
          <motion.span key={slide} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="relative z-10 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-white text-[11px] font-bold tracking-wide mb-2 mt-6">
            {current.caption}
          </motion.span>
        </AnimatePresence>
        <motion.div className="relative z-10" animate={{ y: [0, -5, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
          <CarWashScene stage={current.stage} /><FloatingAccents stage={current.stage} />
        </motion.div>
        <motion.svg viewBox="0 0 400 40" preserveAspectRatio="none" className="absolute -bottom-1 left-0 w-full h-10"
          animate={{ y: [0, -3, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
          <path d="M0,24 C70,4 130,4 200,18 C270,32 330,32 400,14 L400,40 L0,40 Z" fill="white" />
        </motion.svg>
      </div>
      <motion.div className="bg-white px-6 pt-2 pb-10 touch-pan-y"
        drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.6} onDragEnd={handleDragEnd}>
        <AnimatePresence mode="wait">
          <motion.div key={slide} initial={{ opacity: 0, x: 28 * direction }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 * direction }}
            transition={{ duration: 0.35, ease: 'easeOut' }} className="text-center mb-6">
            <p className="text-[#F97316] text-[11px] font-extrabold uppercase tracking-[0.2em] mb-2 flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" /> {current.eyebrow}
            </p>
            <h1 className="text-[26px] leading-tight font-extrabold text-gray-900 mb-3 tracking-tight">
              {beforeWord}<span className="bg-gradient-to-r from-[#2563EB] to-[#38BDF8] bg-clip-text text-transparent">{current.highlight}</span>{afterWord}
            </h1>
            <p className="text-gray-500 text-[15px] leading-relaxed px-2">{current.desc}</p>
          </motion.div>
        </AnimatePresence>
        <div className="flex items-center gap-2 mb-6 mx-1">
          {SLIDES.map((_s, i) => (
            <button key={i} onClick={() => goTo(i)} aria-label={`Ir al paso ${i + 1}`}
              className="h-2 rounded-full bg-blue-50 overflow-hidden flex-1 relative">
              {i <= slide && (
                <motion.div className="absolute inset-0 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#38BDF8]"
                  initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} style={{ originX: 0 }} transition={{ duration: 0.45, ease: 'easeOut' }} />
              )}
            </button>
          ))}
        </div>
        <Button variant="orange" size="full" onClick={next} className="rounded-2xl text-base py-4 gap-2">
          {isLast ? <>Crear mi cuenta <Sparkles size={18} /></> : <>Siguiente <ChevronRight size={18} /></>}
        </Button>
        {slide > 0 && (
          <button onClick={() => goTo(slide - 1)} className="w-full text-center text-gray-400 text-sm mt-4 py-2 hover:text-gray-600 transition-colors">Atrás</button>
        )}
      </motion.div>
    </div>
  );
};

// ─── Terms Modal ─────────────────────────────────────────────────────────────
const TermsModal: React.FC<{ type: 'terms' | 'privacy'; onClose: () => void }> = ({ type, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-4">
    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
    <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
      className="relative bg-white rounded-3xl w-full max-w-md max-h-[70vh] overflow-hidden shadow-2xl">
      <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-gray-100">
        <div>
          <h2 className="font-extrabold text-gray-900">{type === 'terms' ? 'Términos de Servicio' : 'Política de Privacidad'}</h2>
          <p className="text-xs text-gray-400">Última actualización: junio 2026</p>
        </div>
        <button onClick={onClose} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200">
          <X size={15} className="text-gray-500" />
        </button>
      </div>
      <div className="px-5 py-4 overflow-y-auto max-h-[55vh] space-y-4 text-sm text-gray-600 leading-relaxed">
        {type === 'terms' ? (
          <>
            <div><h3 className="font-bold text-gray-900 mb-1">1. Uso del Servicio</h3><p>OptiWash es una plataforma de marketplace que conecta usuarios con negocios de lavado de autos en Lima, Perú. Al crear una cuenta aceptas usar la plataforma únicamente para reservar servicios de lavado de vehículos de forma legítima.</p></div>
            <div><h3 className="font-bold text-gray-900 mb-1">2. Reservas y Cancelaciones</h3><p>Las reservas quedan confirmadas al momento de completar el pago. La política de cancelación varía según tu plan (Free, Pro o Max). Las penalizaciones por cancelación tardía se aplican automáticamente según lo descrito en la sección de planes.</p></div>
            <div><h3 className="font-bold text-gray-900 mb-1">3. Pagos</h3><p>Aceptamos Yape, Plin, tarjeta de crédito/débito y efectivo. Los pagos digitales se procesan de forma segura. CleanSpot cobra una comisión al negocio por cada reserva completada, no al usuario.</p></div>
            <div><h3 className="font-bold text-gray-900 mb-1">4. Responsabilidad</h3><p>CleanSpot actúa como intermediario. La responsabilidad por la calidad del servicio recae en el negocio. Sin embargo, gestionamos disputas y reembolsos a través de nuestro equipo de soporte.</p></div>
            <div><h3 className="font-bold text-gray-900 mb-1">5. Cuentas</h3><p>Eres responsable de mantener la confidencialidad de tu contraseña. CleanSpot no será responsable por accesos no autorizados derivados de negligencia del usuario.</p></div>
          </>
        ) : (
          <>
            <div><h3 className="font-bold text-gray-900 mb-1">Datos que recopilamos</h3><p>Recopilamos: nombre, correo electrónico, número de celular (opcional), placa del vehículo (opcional), historial de reservas y preferencias de uso. No almacenamos datos completos de tarjetas de crédito.</p></div>
            <div><h3 className="font-bold text-gray-900 mb-1">Uso de tus datos</h3><p>Usamos tus datos para: gestionar tu cuenta y reservas, enviarte notificaciones de servicio, mejorar la experiencia de la plataforma y, con tu consentimiento, enviarte ofertas personalizadas.</p></div>
            <div><h3 className="font-bold text-gray-900 mb-1">Compartir datos</h3><p>Compartimos tu nombre y datos de contacto únicamente con el negocio donde reservas, para facilitar la atención. No vendemos tus datos a terceros.</p></div>
            <div><h3 className="font-bold text-gray-900 mb-1">Tus derechos</h3><p>Puedes solicitar la eliminación de tu cuenta y datos personales en cualquier momento contactando a soporte. Los datos de reservas completadas se conservan por obligación tributaria por 5 años.</p></div>
            <div><h3 className="font-bold text-gray-900 mb-1">Cookies</h3><p>Usamos cookies técnicas necesarias para mantener tu sesión. No usamos cookies de seguimiento ni publicidad de terceros.</p></div>
          </>
        )}
      </div>
      <div className="px-5 py-4 border-t border-gray-100">
        <button onClick={onClose} className="w-full bg-[#2563EB] text-white font-bold py-3 rounded-2xl hover:bg-blue-700 transition-colors">
          Entendido
        </button>
      </div>
    </motion.div>
  </div>
);

// ─── Auth benefits pills ──────────────────────────────────────────────────────
const BENEFITS = [
  { icon: MapPin, text: '+150 carwash en Lima' },
  { icon: Star, text: 'Negocios verificados' },
  { icon: ShieldCheck, text: 'Pagos 100% seguros' },
];

// ─── Register ─────────────────────────────────────────────────────────────────
const registerSchema = z.object({
  name: z.string().min(2, 'Ingresa tu nombre completo'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
  terms: z.boolean().refine(v => v === true, 'Debes aceptar los términos para continuar'),
});

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register: registerUser, login } = useStore();
  const [showPass, setShowPass] = useState(false);
  const [termsModal, setTermsModal] = useState<'terms' | 'privacy' | null>(null);
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', terms: false },
  });
  const password = watch('password');
  const passStrength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 9 ? 2 : 3;

  const onSubmit = async (data: { name: string; email: string; password: string }) => {
    await new Promise(r => setTimeout(r, 800));
    const { users } = useStore.getState();
    if (users.find(u => u.email === data.email)) { ow.error('Este email ya está registrado'); return; }
    registerUser({ name: data.name, email: data.email, password: data.password, role: 'customer' });
    login(data.email, data.password);
    ow.success('¡Bienvenido a OptiWash!', { description: 'Tu cuenta está lista. Encuentra el mejor carwash' });
    navigate('/home');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Hero strip */}
      <div className="bg-gradient-to-br from-[#0B1D4D] via-[#1D4ED8] to-[#2563EB] pt-10 pb-14 px-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-5">
            <Logo size="sm" variant="soft" className="bg-white/20" />
            <span className="text-white font-extrabold text-base">OptiWash</span>
          </div>
          <h1 className="text-white text-2xl font-black leading-tight">
            Crea tu cuenta<br /><span className="text-blue-200">gratis en 30 segundos</span>
          </h1>
          <div className="flex flex-wrap gap-2 mt-4">
            {BENEFITS.map(b => (
              <span key={b.text} className="flex items-center gap-1.5 bg-white/15 backdrop-blur text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
                <b.icon size={10} /> {b.text}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Form card */}
      <div className="flex-1 px-5 -mt-8 relative z-10">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6">

          {/* Social buttons */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <button onClick={() => ow.info('Google: usa email y contraseña para esta demo')}
              className="flex items-center justify-center gap-2 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Google
            </button>
            <button onClick={() => ow.info('Apple: usa email y contraseña para esta demo')}
              className="flex items-center justify-center gap-2 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-colors">
              <Apple size={15} className="text-gray-900" /> Apple
            </button>
          </div>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-[10px] text-gray-400 font-bold tracking-wider uppercase">O con correo</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
            <Input label="Nombre completo" placeholder="Juan Pérez" leftIcon={<span className="text-gray-400 text-sm">👤</span>}
              error={errors.name?.message} {...register('name')} />
            <Input label="Correo electrónico" type="email" placeholder="tu@email.com" leftIcon={<Mail size={15} />}
              error={errors.email?.message} {...register('email')} />
            <div>
              <div className="relative">
                <Input label="Contraseña" type={showPass ? 'text' : 'password'} placeholder="Mínimo 6 caracteres"
                  leftIcon={<Lock size={15} />} error={errors.password?.message} {...register('password')} />
                <button type="button" onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-9 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="flex items-center gap-1.5 mt-1.5">
                  {[1, 2, 3].map(i => (
                    <div key={i} className={cn('flex-1 h-1 rounded-full transition-colors',
                      passStrength >= i ? i === 1 ? 'bg-red-400' : i === 2 ? 'bg-yellow-400' : 'bg-green-400' : 'bg-gray-100')} />
                  ))}
                  <span className="text-[10px] text-gray-400 ml-1">
                    {passStrength === 1 ? 'Débil' : passStrength === 2 ? 'Media' : 'Fuerte'}
                  </span>
                </div>
              )}
            </div>

            {/* Terms checkbox — prominente y claro */}
            <div className={cn('rounded-2xl p-3.5 border-2 transition-colors',
              errors.terms ? 'border-red-200 bg-red-50' : 'border-gray-100 bg-gray-50')}>
              <label className="flex items-start gap-3 cursor-pointer">
                <div className="relative mt-0.5 shrink-0">
                  <input type="checkbox" className="sr-only" {...register('terms')} />
                  <div className={cn('w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all',
                    watch('terms') ? 'bg-[#2563EB] border-[#2563EB]' : 'border-gray-300 bg-white')}>
                    {watch('terms') && <CheckCircle2 size={13} className="text-white" />}
                  </div>
                </div>
                <span className="text-sm text-gray-600 leading-relaxed">
                  He leído y acepto los{' '}
                  <button type="button" onClick={() => setTermsModal('terms')}
                    className="text-[#2563EB] font-semibold underline underline-offset-2 hover:text-blue-800">
                    Términos de Servicio
                  </button>
                  {' '}y la{' '}
                  <button type="button" onClick={() => setTermsModal('privacy')}
                    className="text-[#2563EB] font-semibold underline underline-offset-2 hover:text-blue-800">
                    Política de Privacidad
                  </button>
                  {' '}de CleanSpot.
                </span>
              </label>
              {errors.terms && (
                <p className="text-xs text-red-500 font-semibold mt-2 ml-8">{errors.terms.message}</p>
              )}
            </div>

            <Button type="submit" variant="orange" size="full" loading={isSubmitting} className="rounded-2xl py-4 text-base gap-2">
              {isSubmitting ? 'Creando tu cuenta…' : <>Crear cuenta gratis <ArrowRight size={16} /></>}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-[#2563EB] font-bold hover:underline">Inicia sesión</Link>
          </p>
        </motion.div>

        <Link to="/business-landing"
          className="mt-4 mb-6 flex items-center justify-center gap-2 text-sm font-semibold text-gray-500 border border-gray-200 bg-white rounded-2xl py-3 hover:bg-gray-50 transition-colors">
          <Building2 size={15} /> Tengo un negocio de lavado — unirme
        </Link>
      </div>

      <AuthFooter />

      {/* Terms / Privacy modal */}
      <AnimatePresence>
        {termsModal && <TermsModal type={termsModal} onClose={() => setTermsModal(null)} />}
      </AnimatePresence>
    </div>
  );
};

// ─── Login ────────────────────────────────────────────────────────────────────
const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Contraseña requerida'),
});

const TEST_ACCOUNTS = [
  { icon: Smartphone, label: 'Cliente Free',   email: 'cliente@test.com', pass: '123',      color: 'bg-gray-100 text-gray-600' },
  { icon: ShieldCheck, label: 'Cliente Pro',   email: 'pro@test.com',     pass: '123',      color: 'bg-blue-50 text-[#2563EB]' },
  { icon: Crown,       label: 'Cliente Max',   email: 'max@test.com',     pass: '123',      color: 'bg-purple-50 text-purple-600' },
  { icon: Building2,   label: 'Negocio',       email: 'owner@test.com',   pass: '123',      color: 'bg-green-50 text-green-600' },
  { icon: ShieldQuestion, label: 'Admin',      email: 'admin@test.com',   pass: 'admin123', color: 'bg-red-50 text-red-500' },
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useStore();
  const [showPass, setShowPass] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: { email: string; password: string }) => {
    await new Promise(r => setTimeout(r, 700));
    const user = login(data.email, data.password);
    if (!user) { ow.error('Email o contraseña incorrectos. Verifica tus datos.'); return; }
    ow.success(`¡Hola, ${user.name.split(' ')[0]}!`, { description: 'Tu cuenta está lista para reservar' });
    if (user.role === 'admin') navigate('/admin/dashboard');
    else if (user.role === 'business') navigate('/business/dashboard');
    else navigate('/home');
  };

  const fillDemo = (email: string, pass: string) => {
    setValue('email', email); setValue('password', pass); setShowDemo(false);
    ow.info('Credenciales cargadas — pulsa Ingresar');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Hero */}
      <div className="bg-gradient-to-br from-[#0B1D4D] via-[#1D4ED8] to-[#2563EB] pt-10 pb-12 px-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
        <div className="absolute -bottom-12 -right-10 w-48 h-48 rounded-full bg-white/5" />
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-white rounded-2xl shadow-xl flex items-center justify-center mb-4">
            <Droplets size={28} className="text-[#2563EB]" />
          </div>
          <h1 className="text-white text-2xl font-black">Bienvenido a OptiWash</h1>
          <p className="text-blue-200 text-sm mt-1">Tu carwash ideal, a un toque.</p>
          <div className="flex items-center gap-3 mt-4 text-[11px] text-blue-200">
            <span className="flex items-center gap-1"><CheckCircle2 size={10} className="text-green-400" /> Negocios verificados</span>
            <span className="flex items-center gap-1"><CheckCircle2 size={10} className="text-green-400" /> Pagos seguros</span>
            <span className="flex items-center gap-1"><CheckCircle2 size={10} className="text-green-400" /> Lima, Perú</span>
          </div>
        </div>
      </div>

      {/* Form card */}
      <div className="flex-1 px-5 -mt-8 relative z-10">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6">
          <h2 className="text-xl font-extrabold text-gray-900 mb-1">Iniciar sesión</h2>
          <p className="text-gray-400 text-sm mb-5">Ingresa a tu cuenta de OptiWash.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
            <Input label="Correo electrónico" type="email" placeholder="tu@email.com"
              leftIcon={<Mail size={15} />} error={errors.email?.message} autoComplete="email" {...register('email')} />
            <div className="relative">
              <Input label="Contraseña" type={showPass ? 'text' : 'password'} placeholder="••••••••"
                leftIcon={<Lock size={15} />} error={errors.password?.message} autoComplete="current-password" {...register('password')} />
              <button type="button" onClick={() => setShowPass(v => !v)}
                className="absolute right-3 top-9 text-gray-400 hover:text-gray-600">
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            <Button type="submit" variant="primary" size="full" loading={isSubmitting} className="rounded-2xl py-4 text-base gap-2">
              {isSubmitting ? 'Verificando credenciales…' : <>Ingresar <ArrowRight size={16} /></>}
            </Button>
          </form>

          {/* Demo accounts */}
          <button onClick={() => setShowDemo(s => !s)}
            className="w-full text-center text-xs font-semibold text-gray-400 mt-5 py-2.5 border border-dashed border-gray-200 rounded-xl hover:border-[#2563EB] hover:text-[#2563EB] transition-colors">
            {showDemo ? '↑ Ocultar cuentas de demo' : '🔑 Ver cuentas de demostración'}
          </button>
          <AnimatePresence>
            {showDemo && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <p className="text-[10px] text-gray-400 text-center mt-3 mb-2 uppercase tracking-wider font-bold">Selecciona un rol para probar</p>
                <div className="grid grid-cols-1 gap-1.5">
                  {TEST_ACCOUNTS.map(acc => (
                    <button key={acc.email} onClick={() => fillDemo(acc.email, acc.pass)}
                      className="flex items-center gap-3 p-2.5 bg-gray-50 border border-gray-100 rounded-xl hover:border-[#2563EB] hover:bg-blue-50/30 transition-all text-left group">
                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', acc.color)}>
                        <acc.icon size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-gray-800">{acc.label}</p>
                        <p className="text-[10px] text-gray-400 truncate">{acc.email}</p>
                      </div>
                      <ChevronRight size={13} className="text-gray-300 group-hover:text-[#2563EB] shrink-0" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-center text-sm text-gray-500 mt-5">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="text-[#2563EB] font-bold hover:underline">Regístrate gratis</Link>
          </p>
        </motion.div>

        <Link to="/business-landing"
          className="mt-4 mb-6 flex items-center justify-center gap-2 text-sm font-semibold text-gray-500 border border-gray-200 bg-white rounded-2xl py-3 hover:bg-gray-50 transition-colors">
          <Building2 size={15} /> Tengo un negocio de lavado — unirme
        </Link>
      </div>

      <AuthFooter />
    </div>
  );
};

// ─── Shared footer ────────────────────────────────────────────────────────────
const AuthFooter: React.FC = () => (
  <div className="px-5 pb-8 text-center">
    <p className="text-xs text-gray-400">© 2026 CleanSpot Lima. Todos los derechos reservados.</p>
    <div className="flex justify-center gap-4 mt-1.5 text-xs text-gray-400">
      <span>Lima, Perú 🇵🇪</span>
      <span>·</span>
      <span>v2.0.0</span>
    </div>
  </div>
);
