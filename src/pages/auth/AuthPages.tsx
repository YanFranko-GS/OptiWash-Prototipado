import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, ArrowRight, ChevronRight, MapPinCheck, Zap, ShieldCheck, Apple, Smartphone, Crown, Building2, ShieldQuestion } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../stores/appStore';
import { Button, Input, Logo } from '../../components/ui';

// ─── Splash (PDF page 1) ──────────────────────────────────────────────────────
export const SplashPage: React.FC = () => {
  const navigate = useNavigate();
  useEffect(() => { const t = setTimeout(() => navigate('/login'), 1800); return () => clearTimeout(t); }, [navigate]);
  return (
    <div className="min-h-screen flex flex-col items-center justify-between bg-gradient-to-b from-[#1E3A8A] via-[#2563EB] to-[#1D4ED8]">
      <div className="flex-1 flex flex-col items-center justify-center gap-5">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
          <Logo size="lg" variant="soft" className="bg-white shadow-2xl" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-center">
          <h1 className="text-white text-2xl font-extrabold tracking-tight">OptiWash</h1>
          <p className="text-blue-100 text-xs font-medium tracking-widest uppercase mt-1">by CleanSpot</p>
        </motion.div>
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="pb-16 text-center">
        <p className="text-blue-100 text-base font-medium">Tu carwash ideal, a un toque.</p>
        <div className="flex items-center justify-center gap-1.5 mt-5">
          <div className="w-6 h-1.5 bg-white rounded-full" /><div className="w-1.5 h-1.5 bg-white/40 rounded-full" /><div className="w-1.5 h-1.5 bg-white/40 rounded-full" />
        </div>
      </motion.div>
    </div>
  );
};

// ─── Onboarding (PDF page 2) ──────────────────────────────────────────────────
const SLIDES = [
  {
    icon: MapPinCheck,
    title: 'Encuentra los mejores carwash cerca de ti',
    desc: 'Explora un mapa interactivo con los servicios de lavado más valorados en Lima. Calidad garantizada a la vuelta de la esquina.',
  },
  {
    icon: Zap,
    title: 'Reserva en segundos, sin llamadas',
    desc: 'Elige el servicio, fecha y hora que más te convenga. Todo desde tu teléfono, sin esperas innecesarias.',
  },
  {
    icon: ShieldCheck,
    title: 'Calidad garantizada en cada lavado',
    desc: 'Todos los negocios están verificados. Lee reseñas reales y elige con confianza.',
  },
];

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const [slide, setSlide] = useState(0);

  const next = () => {
    if (slide < SLIDES.length - 1) setSlide(s => s + 1);
    else navigate('/register');
  };

  const SlideIcon = SLIDES[slide].icon;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Illustration area */}
      <div className="flex-1 flex items-center justify-center bg-[#EFF6FF] relative overflow-hidden">
        <div className="absolute w-48 h-48 rounded-full border-4 border-dashed border-[#BFDBFE] opacity-60" />
        <div className="absolute w-72 h-72 rounded-full border-2 border-dashed border-[#DBEAFE] opacity-40" />
        <motion.div key={slide} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="relative z-10 w-32 h-32 bg-white rounded-3xl shadow-xl flex items-center justify-center">
          <SlideIcon size={48} strokeWidth={1.75} className="text-[#2563EB]" />
        </motion.div>
      </div>

      {/* Content card */}
      <div className="bg-white rounded-t-3xl shadow-xl px-6 pt-6 pb-10">
        {/* Dots */}
        <div className="flex items-center justify-center gap-2 mb-5">
          {SLIDES.map((_, i) => (
            <div key={i} className={cn('rounded-full transition-all', i === slide ? 'w-6 h-1.5 bg-[#2563EB]' : 'w-1.5 h-1.5 bg-gray-300')} />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={slide} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            className="text-center mb-6">
            <h1 className="text-2xl font-extrabold text-gray-900 mb-3">{SLIDES[slide].title}</h1>
            <p className="text-gray-500 text-sm leading-relaxed">{SLIDES[slide].desc}</p>
          </motion.div>
        </AnimatePresence>

        <Button variant="orange" size="full" onClick={next} className="rounded-2xl text-base py-4">
          Siguiente <ChevronRight size={18} />
        </Button>
        <button onClick={() => navigate('/register')} className="w-full text-center text-gray-500 text-sm mt-4 py-2">
          Omitir introducción
        </button>
      </div>
    </div>
  );
};

// helper import
function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

// ─── Register (PDF page 3) ────────────────────────────────────────────────────
const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
  terms: z.boolean().refine(v => v, 'Debes aceptar los términos'),
});

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register: registerUser, login } = useStore();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: { email: string; password: string }) => {
    await new Promise(r => setTimeout(r, 600));
    const { users } = useStore.getState();
    if (users.find(u => u.email === data.email)) { toast.error('Este email ya está registrado'); return; }
    registerUser({ name: data.email.split('@')[0], email: data.email, password: data.password, role: 'customer' });
    login(data.email, data.password);
    toast.success('¡Cuenta creada! Bienvenido a OptiWash.');
    navigate('/home');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="flex-1 px-6 pt-10 pb-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2.5 mb-6">
            <Logo size="md" />
            <span className="font-extrabold text-gray-900 text-lg">OptiWash</span>
          </div>

          <h1 className="text-3xl font-extrabold text-gray-900 mb-1">Únete a OptiWash</h1>
          <p className="text-gray-500 text-sm mb-8">La forma más rápida y limpia de cuidar tu auto en Lima.</p>

          {/* Social buttons */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button onClick={() => toast.info('Inicio de sesión con Google simulado — usa email y contraseña')}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-white border border-gray-200 rounded-2xl text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50">
              <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Google
            </button>
            <button onClick={() => toast.info('Inicio de sesión con Apple simulado — usa email y contraseña')}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-white border border-gray-200 rounded-2xl text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50">
              <Apple size={16} className="text-gray-900" /> Apple
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-medium tracking-wider">O REGÍSTRATE CON EMAIL</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Correo Electrónico" type="email" placeholder="nombre@ejemplo.com" leftIcon={<Mail size={16} />}
              error={errors.email?.message} {...register('email')} />
            <Input label="Contraseña" type="password" placeholder="••••••••" leftIcon={<Lock size={16} />}
              error={errors.password?.message} {...register('password')} />

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input type="checkbox" className="mt-0.5 accent-[#2563EB] w-4 h-4" {...register('terms')} />
              <span className="text-sm text-gray-600">
                Acepto los <span className="text-[#2563EB] font-semibold underline">Términos de Servicio</span> y la <span className="text-[#2563EB] font-semibold underline">Política de Privacidad</span>.
              </span>
            </label>
            {errors.terms && <p className="text-xs text-red-500">{errors.terms.message}</p>}

            <Button type="submit" variant="orange" size="full" loading={isSubmitting} className="rounded-2xl py-4 text-base mt-2">
              Registrarse Ahora <ArrowRight size={18} />
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            ¿Ya tienes cuenta? <Link to="/login" className="text-[#2563EB] font-bold">Inicia sesión</Link>
          </p>
          <Link to="/business-landing" className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold text-gray-500 border border-gray-200 rounded-2xl py-3 hover:bg-gray-50">
            <Building2 size={15} /> Soy un negocio, quiero unirme
          </Link>
        </motion.div>
      </div>
      <AuthFooter />
    </div>
  );
};

// ─── Login ─────────────────────────────────────────────────────────────────────
const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Contraseña requerida'),
});

const TEST_ACCOUNTS = [
  { icon: Smartphone, label: 'Cliente Free', email: 'cliente@test.com', pass: '123' },
  { icon: ShieldCheck, label: 'Cliente Pro', email: 'pro@test.com', pass: '123' },
  { icon: Crown, label: 'Cliente Max', email: 'max@test.com', pass: '123' },
  { icon: Building2, label: 'Negocio', email: 'owner@test.com', pass: '123' },
  { icon: ShieldQuestion, label: 'Administrador', email: 'admin@test.com', pass: 'admin123' },
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useStore();
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(loginSchema) });
  const [showDemo, setShowDemo] = useState(false);

  const onSubmit = async (data: { email: string; password: string }) => {
    await new Promise(r => setTimeout(r, 500));
    const user = login(data.email, data.password);
    if (!user) { toast.error('Email o contraseña incorrectos'); return; }
    toast.success(`Bienvenido, ${user.name}`);
    if (user.role === 'admin') navigate('/admin/dashboard');
    else if (user.role === 'business') navigate('/business/dashboard');
    else navigate('/home');
  };

  const fillDemo = (email: string, pass: string) => {
    setValue('email', email);
    setValue('password', pass);
    setShowDemo(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="flex-1 px-6 pt-14 pb-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex flex-col items-center mb-8">
            <Logo size="lg" />
            <h1 className="text-2xl font-extrabold text-gray-900 mt-4">OptiWash</h1>
            <p className="text-gray-400 text-xs font-semibold tracking-widest uppercase mt-1">by CleanSpot</p>
          </div>

          <h2 className="text-xl font-extrabold text-gray-900 mb-1">Iniciar sesión</h2>
          <p className="text-gray-500 text-sm mb-6">Ingresa tus credenciales para continuar.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Correo electrónico" type="email" placeholder="nombre@ejemplo.com"
              leftIcon={<Mail size={16} />} error={errors.email?.message} {...register('email')} />
            <Input label="Contraseña" type="password" placeholder="••••••••"
              leftIcon={<Lock size={16} />} error={errors.password?.message} {...register('password')} />
            <Button type="submit" variant="primary" size="full" loading={isSubmitting} className="rounded-2xl py-4 text-base mt-2">
              Iniciar Sesión <ArrowRight size={18} />
            </Button>
          </form>

          {/* Demo accounts toggle */}
          <button onClick={() => setShowDemo(s => !s)}
            className="w-full text-center text-xs font-semibold text-gray-400 mt-5 py-2 border border-dashed border-gray-200 rounded-xl hover:text-[#2563EB] hover:border-[#2563EB]">
            {showDemo ? 'Ocultar cuentas de demostración' : 'Ver cuentas de demostración'}
          </button>
          <AnimatePresence>
            {showDemo && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden">
                <div className="mt-3 space-y-1.5">
                  {TEST_ACCOUNTS.map(acc => (
                    <button key={acc.email} onClick={() => fillDemo(acc.email, acc.pass)}
                      className="w-full flex items-center gap-3 p-2.5 bg-white border border-gray-100 rounded-xl hover:border-[#2563EB] hover:bg-blue-50/40 transition-colors text-left">
                      <div className="w-8 h-8 bg-[#EFF6FF] rounded-lg flex items-center justify-center text-[#2563EB] shrink-0">
                        <acc.icon size={15} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-800">{acc.label}</p>
                        <p className="text-xs text-gray-400 truncate">{acc.email}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="text-center text-sm text-gray-500 mt-6">
            ¿No tienes cuenta? <Link to="/register" className="text-[#2563EB] font-bold">Regístrate</Link>
          </p>
          <Link to="/business-landing" className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold text-gray-500 border border-gray-200 rounded-2xl py-3 hover:bg-gray-50">
            <Building2 size={15} /> Soy un negocio, quiero unirme
          </Link>
        </motion.div>
      </div>
      <AuthFooter />
    </div>
  );
};

// ─── Shared footer for auth pages ─────────────────────────────────────────────
const AuthFooter: React.FC = () => (
  <div className="bg-white border-t border-gray-100 px-6 py-4 text-center">
    <p className="text-xs text-gray-400">© 2026 CleanSpot Lima. Todos los derechos reservados.</p>
    <div className="flex justify-center gap-4 mt-1.5 text-xs text-gray-400">
      <span>Privacidad</span><span>Términos</span><span>Ayuda</span>
    </div>
  </div>
);
