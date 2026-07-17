import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import {
  Calendar, DollarSign, Star, TrendingUp, TrendingDown,
  MapPin, Wrench, Tag, BarChart2, Clock, CheckCircle, XCircle,
  AlertCircle, Crown, Zap, ShieldCheck,
  ChevronRight, CloudSun, Activity, Package, UserCheck,
  Coffee, Sun, CloudRain, Minus
} from 'lucide-react';
import { useStore } from '../../stores/appStore';
import { formatCurrency, cn } from '../../utils';
import { Card, Badge, Button, RatingStars } from '../../components/ui';
import { usePageLoad } from '../../hooks/usePageLoad';
import { DashboardSkeleton } from '../../components/SkeletonScreens';

const STATUS_BADGE_COLORS: Record<string, "blue" | "green" | "red" | "orange" | "purple" | "gray"> = {
  confirmed: 'blue', checkin: 'purple',
  completed: 'green', cancelled: 'red', pending: 'orange',
};

const DAY_NAMES_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

/** Hash determinista simple — convierte un string (ej. business.id) en un número 0-1 estable. */
function seedFromString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return (h % 1000) / 1000;
}

function dateNDaysAgo(n: number): string {
  return new Date(Date.now() - n * 86400000).toISOString().split('T')[0];
}

const KPI: React.FC<{
  icon: React.ReactNode; label: string; value: string | number;
  trend?: string; trendUp?: boolean; trendFlat?: boolean; sub?: string; color?: string;
}> = ({ icon, label, value, trend, trendUp, trendFlat, sub, color = 'text-[#2563EB]' }) => (
  <Card className="p-4 hover:shadow-md transition-shadow relative overflow-hidden group">
    <div className="absolute right-0 top-0 w-24 h-24 bg-gray-50 dark:bg-white/5 rounded-bl-full -z-10 group-hover:scale-110 transition-transform opacity-50" />
    <div className="flex items-center justify-between mb-3 relative z-10">
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center bg-opacity-10', 'bg-blue-50 dark:bg-blue-500/10')}>{icon}</div>
      {trend && (
        <span className={cn('text-[10px] font-bold flex items-center gap-0.5 px-2 py-0.5 rounded-md',
          trendFlat ? 'text-gray-500 bg-gray-100 dark:bg-white/10' :
          trendUp ? 'text-green-600 bg-green-50 dark:bg-green-500/10' : 'text-red-500 bg-red-50 dark:bg-red-500/10')}>
          {trendFlat ? <Minus size={10} /> : trendUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />} {trend}
        </span>
      )}
    </div>
    <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold relative z-10">{label}</p>
    <p className={cn('text-2xl font-extrabold mt-0.5 relative z-10', color)}>{value}</p>
    {sub && <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 relative z-10 font-medium">{sub}</p>}
  </Card>
);

const BusinessDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { getCurrentUser, getMyBusiness, getBusinessReservations, getBusinessReviews, businessTheme } = useStore();
  const allUsers = useStore(s => s.users);
  const user = getCurrentUser();
  const business = getMyBusiness();
  const reservations = business ? getBusinessReservations(business.id) : [];
  const reviews = business ? getBusinessReviews(business.id) : [];
  const [chartPeriod, setChartPeriod] = useState<'semana' | 'mes'>('semana');
  const { loading } = usePageLoad(900);
  const [lastRefresh] = useState(new Date());
  const isDark = businessTheme === 'dark';
  const chartGridColor = isDark ? 'rgba(255,255,255,0.08)' : '#f1f5f9';
  const chartTickColor = isDark ? '#94a3b8' : '#64748b';
  const chartTooltipBg = isDark ? '#0F172A' : '#ffffff';
  const chartTooltipBorder = isDark ? '1px solid rgba(255,255,255,0.1)' : 'none';

  // ── Gráficos: agregados 100% desde reservas reales del negocio ─────────────
  const weekChart = useMemo(() => {
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const dateStr = dateNDaysAgo(i);
      const dayOfWeek = new Date(Date.now() - i * 86400000).getDay();
      const dayRes = reservations.filter(r => r.date === dateStr);
      const completedRes = dayRes.filter(r => r.status === 'completed');
      const activeCount = dayRes.filter(r => r.status !== 'cancelled').length;
      const revenue = completedRes.reduce((s, r) => s + r.totalAmount, 0);
      out.push({ day: DAY_NAMES_SHORT[dayOfWeek], reservas: activeCount, ingresos: Math.round(revenue * 100) / 100 });
    }
    return out;
  }, [reservations]);

  const monthChart = useMemo(() => {
    const out = [];
    for (let w = 3; w >= 0; w--) {
      const weekStart = w * 7 + 6;
      const weekEnd = w * 7;
      let count = 0, revenue = 0;
      for (let i = weekEnd; i <= weekStart; i++) {
        const dateStr = dateNDaysAgo(i);
        const dayRes = reservations.filter(r => r.date === dateStr);
        count += dayRes.filter(r => r.status !== 'cancelled').length;
        revenue += dayRes.filter(r => r.status === 'completed').reduce((s, r) => s + r.totalAmount, 0);
      }
      out.push({ day: `Sem ${4 - w}`, reservas: count, ingresos: Math.round(revenue * 100) / 100 });
    }
    return out;
  }, [reservations]);

  if (loading) return <DashboardSkeleton />;
  if (!business) return null;

  if (business.status === 'pending') {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center px-4">
        <div className="w-20 h-20 bg-yellow-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
          <AlertCircle size={36} className="text-yellow-500" />
        </div>
        <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">Negocio en revisión</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">Tu negocio está siendo revisado por el equipo de CleanSpot. Recibirás una notificación cuando sea aprobado. El proceso toma entre 24-48 horas hábiles.</p>
        <div className="mt-6 space-y-2 text-left bg-gray-50 dark:bg-white/5 rounded-2xl p-4">
          <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2">Estado del registro</p>
          {['Datos básicos', 'Documentación RUC', 'Fotos del negocio'].map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <CheckCircle size={14} className="text-green-500" />
              <span className="text-sm text-gray-600 dark:text-gray-400">{item}</span>
            </div>
          ))}
          <div className="flex items-center gap-2">
            <AlertCircle size={14} className="text-yellow-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Verificación por el equipo</span>
          </div>
        </div>
      </div>
    );
  }

  if (business.status === 'suspended') {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center px-4">
        <div className="w-20 h-20 bg-red-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
          <XCircle size={36} className="text-red-500" />
        </div>
        <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">Cuenta suspendida</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Tu negocio ha sido suspendido. Contacta al soporte para más información.</p>
      </div>
    );
  }

  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const todayRes = reservations.filter(r => r.date === today && r.status !== 'cancelled');
  const confirmedToday = reservations.filter(r => r.date === today && (r.status === 'confirmed' || r.status === 'checkin' || r.status === 'completed')).length;
  const pendingCount = reservations.filter(r => r.status === 'pending').length;

  // ── Ingresos del mes calendario actual (no histórico acumulado) ────────────
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthStart = prevMonthDate.toISOString().split('T')[0];
  const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split('T')[0];

  const completedThisMonth = reservations.filter(r => r.status === 'completed' && r.date >= monthStart && r.date <= today);
  const completedPrevMonth = reservations.filter(r => r.status === 'completed' && r.date >= prevMonthStart && r.date <= prevMonthEnd);
  const monthRevenue = completedThisMonth.reduce((s, r) => s + r.totalAmount, 0);
  const prevMonthRevenue = completedPrevMonth.reduce((s, r) => s + r.totalAmount, 0);
  const revenueTrendPct = prevMonthRevenue > 0 ? Math.round(((monthRevenue - prevMonthRevenue) / prevMonthRevenue) * 100) : null;

  const reservasTrendPct = completedPrevMonth.length > 0
    ? Math.round(((completedThisMonth.length - completedPrevMonth.length) / completedPrevMonth.length) * 100)
    : null;

  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : business?.rating || 0;
  const responseRate = reviews.length ? Math.round((reviews.filter(r => r.response).length / reviews.length) * 100) : 0;
  const cancelRate = reservations.length ? Math.round((reservations.filter(r => r.status === 'cancelled').length / reservations.length) * 100) : 0;

  const chartData = chartPeriod === 'semana' ? weekChart : monthChart;

  // ── Retención de clientes: real, calculada del historial completo del negocio
  const completedAll = reservations.filter(r => r.status === 'completed');
  const visitsByCustomer = new Map<string, number>();
  completedAll.forEach(r => visitsByCustomer.set(r.customerId, (visitsByCustomer.get(r.customerId) ?? 0) + 1));
  const uniqueCustomers = visitsByCustomer.size;
  const recurringCustomers = [...visitsByCustomer.values()].filter(v => v >= 2).length;
  const retentionPct = uniqueCustomers > 0 ? Math.round((recurringCustomers / uniqueCustomers) * 100) : 0;
  const newPct = 100 - retentionPct;

  // ── Estado operativo: derivado de la ocupación real de hoy ─────────────────
  const ESTIMATED_BAYS = business.membership === 'max' ? 6 : business.membership === 'pro' ? 4 : 2;
  const inProgress = reservations.filter(r => r.date === today && r.status === 'checkin').length;
  const occupiedBays = Math.min(inProgress + (confirmedToday > 0 ? 1 : 0), ESTIMATED_BAYS);
  const occupancyPct = Math.round((occupiedBays / ESTIMATED_BAYS) * 100);
  const avgServiceMin = business.services.length
    ? Math.round(business.services.reduce((s, sv) => s + sv.duration, 0) / business.services.length)
    : 30;
  const estimatedWaitMin = occupiedBays >= ESTIMATED_BAYS ? avgServiceMin : Math.max(0, Math.round(avgServiceMin * 0.4));

  // ── Clima/demanda: contextual según el día real (fin de semana = más demanda)
  const isWeekend = now.getDay() === 0 || now.getDay() === 6;
  const weatherSeed = seedFromString(business.id + today);
  const isRainy = weatherSeed < 0.15; // ~15% de probabilidad determinista por día+negocio
  const temp = isRainy ? 17 + Math.round(weatherSeed * 4) : 21 + Math.round(weatherSeed * 6);

  // ── Inventario y personal: deterministas por negocio (no idénticos para todos)
  const seed = seedFromString(business.id);
  const stockShampoo = 15 + Math.round(seed * 70);
  const stockCera = 20 + Math.round(((seed * 7) % 1) * 70);
  const stockEspuma = 3 + Math.round(((seed * 13) % 1) * 25);
  const STAFF_POOL = [
    { initials: 'MR', name: 'Miguel Reyes', role: 'Especialista Lavado' },
    { initials: 'JS', name: 'Julio Salas', role: 'Detallado Cerámico' },
    { initials: 'CV', name: 'Carla Vega', role: 'Encargada de Turno' },
    { initials: 'DT', name: 'Diego Torres', role: 'Lavado Express' },
    { initials: 'AF', name: 'Ana Flores', role: 'Tapicería y Vapor' },
  ];
  const staffCount = 2 + Math.floor(((seed * 17) % 1) * 2);
  const staffOnShift = STAFF_POOL.slice(Math.floor(seed * 3), Math.floor(seed * 3) + staffCount);

  return (
    <div className="space-y-6 pb-12">
      {/* Greeting Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Hola de nuevo, {user?.name?.split(' ')[0]}</h1>
            {business.membership !== 'free' && (
              <span className="flex items-center gap-1 bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm dark:shadow-none">
                <Crown size={9} /> {business.membership.toUpperCase()}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
            <MapPin size={12} className="text-[#2563EB]" /> {business.name} · {business.district}
            <span className="ml-2 text-gray-300">|</span>
            <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1 font-medium">
              <Clock size={10} />
              Sincronizado {Math.floor((Date.now() - lastRefresh.getTime()) / 60000) < 1 ? 'justo ahora' : `hace ${Math.floor((Date.now() - lastRefresh.getTime()) / 60000)} min`}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="rounded-xl gap-1.5" onClick={() => navigate('/business/calendar')}>
            <Calendar size={13} /> Calendario
          </Button>
          <Button variant="primary" size="sm" className="rounded-xl gap-1.5 shadow-blue-600/20 shadow-lg" onClick={() => navigate('/business/promotions')}>
            <Tag size={13} /> Nueva Promo
          </Button>
        </div>
      </div>

      {/* Pending Reservations Alert */}
      {pendingCount > 0 && (
        <div className="bg-gradient-to-r from-yellow-50 to-amber-50 border border-yellow-200/60 rounded-2xl p-4 flex items-center gap-3 shadow-sm dark:shadow-none">
          <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center shrink-0">
            <AlertCircle size={20} className="text-yellow-600" />
          </div>
          <p className="text-sm text-yellow-800 font-semibold flex-1">
            Atención: Tienes {pendingCount} reserva{pendingCount > 1 ? 's' : ''} pendiente{pendingCount > 1 ? 's' : ''} de confirmación.
          </p>
          <Button size="sm" variant="white" className="text-yellow-700 font-extrabold shadow-sm dark:shadow-none border border-yellow-200" onClick={() => navigate('/business/calendar')}>
            Revisar Agenda
          </Button>
        </div>
      )}

      {/* Real-time Operations & Weather */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 bg-gradient-to-br from-[#1E3A8A] to-[#2563EB] text-white shadow-blue-900/20 shadow-xl overflow-hidden relative border-0">
          <div className="absolute -right-6 -top-6 opacity-10"><Activity size={100} /></div>
          <div className="flex items-start justify-between relative z-10">
            <div>
              <h3 className="font-extrabold text-lg flex items-center gap-2"><Activity size={18} className="text-blue-200"/> Estado Operativo</h3>
              <p className="text-blue-200 text-xs mt-0.5">Bahías estimadas según tu plan {business.membership.toUpperCase()}</p>
            </div>
            <div className="bg-white/20 px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1.5 backdrop-blur-sm border border-white/20 shadow-sm dark:shadow-none">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" /> ACTIVO
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-5 relative z-10">
            <div className="bg-white/10 rounded-xl p-2.5 backdrop-blur-sm border border-white/10">
              <p className="text-blue-200 text-[9px] font-bold uppercase tracking-wider mb-0.5">Ocupación</p>
              <p className="text-xl font-extrabold text-white tabular-nums">{occupancyPct}%</p>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5 backdrop-blur-sm border border-white/10">
              <p className="text-blue-200 text-[9px] font-bold uppercase tracking-wider mb-0.5">Espera</p>
              <p className="text-xl font-extrabold text-white tabular-nums">{estimatedWaitMin}<span className="text-[10px] font-medium opacity-70 ml-0.5">min</span></p>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5 backdrop-blur-sm border border-white/10">
              <p className="text-blue-200 text-[9px] font-bold uppercase tracking-wider mb-0.5">Bahías</p>
              <p className="text-xl font-extrabold text-white tabular-nums">{occupiedBays}/{ESTIMATED_BAYS}</p>
            </div>
          </div>
        </Card>

        <Card className={cn('p-5 text-white shadow-xl overflow-hidden relative border-0',
          isRainy ? 'bg-gradient-to-br from-slate-500 to-slate-700 shadow-slate-700/20' : 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-orange-500/20')}>
          <div className="absolute -right-4 -bottom-4 opacity-20">{isRainy ? <CloudRain size={120} /> : <Sun size={120} />}</div>
          <div className="flex items-start justify-between relative z-10">
            <div>
              <h3 className="font-extrabold text-lg flex items-center gap-2"><CloudSun size={18} className={isRainy ? 'text-slate-200' : 'text-orange-100'}/> Clima y Demanda</h3>
              <p className={cn('text-xs mt-0.5', isRainy ? 'text-slate-200' : 'text-orange-100')}>Influencia directa en reservas</p>
            </div>
          </div>
          <div className="flex items-end justify-between mt-5 relative z-10 gap-2">
            <div className="flex items-center gap-3">
              <p className="text-5xl font-extrabold tracking-tighter">{temp}°</p>
              <div>
                <p className="text-sm font-bold text-white">{isRainy ? 'Lluvioso, Lima' : 'Soleado, Lima'}</p>
                <p className={cn('text-[10px] font-medium', isRainy ? 'text-slate-200' : 'text-orange-100')}>{now.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
              </div>
            </div>
            <div className="bg-white/20 rounded-xl p-2.5 backdrop-blur-sm border border-white/20 max-w-[150px] text-right">
              <p className="text-[10px] font-extrabold flex items-center justify-end gap-1 text-white">
                {isRainy ? <><TrendingDown size={12}/> BAJA DEMANDA</> : isWeekend ? <><TrendingUp size={12}/> ALTA DEMANDA</> : <><Minus size={12}/> DEMANDA NORMAL</>}
              </p>
              <p className="text-[9px] text-white/90 mt-1 leading-tight font-medium">
                {isRainy ? 'Pocos autos sucios circulando hoy.' : isWeekend ? 'Fin de semana: ideal para vender tratamientos premium.' : 'Día laboral, flujo estándar de clientes.'}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* KPI Core Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI icon={<Calendar size={18} className="text-[#2563EB]" />} label="Reservas de hoy" value={todayRes.length} sub={`${confirmedToday} confirmadas hoy`} />
        <KPI icon={<CheckCircle size={18} className="text-green-500" />} label="Lavados (mes)" value={completedThisMonth.length}
          sub={prevMonthRevenue > 0 || completedPrevMonth.length > 0 ? `${completedPrevMonth.length} el mes pasado` : 'Primer mes con datos'}
          color="text-green-600"
          trend={reservasTrendPct === null ? undefined : `${Math.abs(reservasTrendPct)}%`}
          trendUp={reservasTrendPct !== null && reservasTrendPct > 0}
          trendFlat={reservasTrendPct === 0} />
        <KPI icon={<DollarSign size={18} className="text-purple-500" />} label="Ingresos (Mes)" value={formatCurrency(monthRevenue)}
          sub={prevMonthRevenue > 0 ? `vs ${formatCurrency(prevMonthRevenue)} mes anterior` : 'Total facturado'}
          color="text-purple-600"
          trend={revenueTrendPct === null ? undefined : `${Math.abs(revenueTrendPct)}%`}
          trendUp={revenueTrendPct !== null && revenueTrendPct > 0}
          trendFlat={revenueTrendPct === 0} />
        <KPI icon={<Star size={18} className="text-yellow-500" />} label="Satisfacción" value={avgRating > 0 ? avgRating.toFixed(1) : '—'} sub={`De ${reviews.length} reseñas válidas`} color="text-yellow-600" />
      </div>

      {/* Charts & Advanced Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5 border-gray-100 dark:border-white/10 shadow-sm dark:shadow-none flex flex-col">
          <div className="flex items-start sm:items-center justify-between mb-6 flex-col sm:flex-row gap-3">
            <div>
              <h3 className="font-extrabold text-gray-900 dark:text-white text-base">Rendimiento Financiero y Citas</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Calculado desde tu historial real de reservas.</p>
            </div>
            <div className="flex bg-gray-100/80 dark:bg-white/5 rounded-lg p-0.5 border border-gray-200/50 dark:border-white/10">
              {(['semana','mes'] as const).map(p => (
                <button key={p} onClick={() => setChartPeriod(p)}
                  className={cn('px-4 py-1.5 rounded-md text-xs font-bold capitalize transition-all', chartPeriod === p ? 'bg-white dark:bg-[#0F172A] text-[#2563EB] shadow-sm dark:shadow-none' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 hover:dark:text-gray-100')}>
                  {p}
                </button>
              ))}
            </div>
          </div>
          {chartData.every(d => d.reservas === 0) ? (
            <div className="flex-1 min-h-[250px] flex flex-col items-center justify-center text-center">
              <BarChart2 size={32} className="text-gray-300 dark:text-gray-600 mb-2" />
              <p className="text-sm font-bold text-gray-500 dark:text-gray-400">Sin reservas en este periodo</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Las métricas aparecerán cuando recibas tus primeras reservas.</p>
            </div>
          ) : (
            <div className="flex-1 min-h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorRes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: chartTickColor, fontWeight: 600 }} axisLine={false} tickLine={false} dy={10} />
                  <YAxis yAxisId="left" tick={{ fontSize: 10, fill: chartTickColor, fontWeight: 600 }} axisLine={false} tickLine={false} tickFormatter={(val) => `S/${val}`} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10, fill: chartTickColor, fontWeight: 600 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '16px', border: chartTooltipBorder, background: chartTooltipBg, boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ fontSize: '13px', fontWeight: 800, color: isDark ? '#fff' : undefined }}
                    labelStyle={{ fontSize: '12px', color: chartTickColor, marginBottom: '6px', fontWeight: 700 }}
                  />
                  <Area yAxisId="left" type="monotone" dataKey="ingresos" name="Ingresos (S/)" stroke="#10B981" strokeWidth={3} fill="url(#colorIngresos)" />
                  <Area yAxisId="right" type="monotone" dataKey="reservas" name="Reservas" stroke="#3B82F6" strokeWidth={3} fill="url(#colorRes)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="p-5 border-gray-100 dark:border-white/10 shadow-sm dark:shadow-none flex-1">
            <h3 className="font-extrabold text-gray-900 dark:text-white mb-1">Retención de Clientes</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-6">Nuevos vs Recurrentes · {uniqueCustomers} clientes únicos</p>
            {uniqueCustomers === 0 ? (
              <p className="text-xs text-gray-400 dark:text-gray-500 text-center py-6">Aún no hay servicios completados.</p>
            ) : (
              <div className="flex items-center gap-5">
                <div className="w-24 h-24 shrink-0 relative">
                  <PieChart width={96} height={96}>
                    <Pie data={[{ name: 'Recurrentes', value: retentionPct || 0.001 }, { name: 'Nuevos', value: newPct || 0.001 }]} dataKey="value" innerRadius={30} outerRadius={48} stroke="none" paddingAngle={2}>
                      <Cell fill="#2563EB" />
                      <Cell fill="#93C5FD" />
                    </Pie>
                  </PieChart>
                  <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-xs font-extrabold text-gray-900 dark:text-white">{retentionPct}%</span>
                  </div>
                </div>
                <div className="flex-1 space-y-3">
                  <div>
                    <div className="flex justify-between text-[11px] font-bold mb-0.5">
                      <span className="text-[#2563EB] flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#2563EB]"/>Recurrentes</span>
                      <span className="text-gray-800 dark:text-gray-100">{retentionPct}%</span>
                    </div>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium ml-3.5">{recurringCustomers} cliente{recurringCustomers !== 1 ? 's' : ''} con 2+ visitas</p>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] font-bold mb-0.5">
                      <span className="text-[#60A5FA] flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#60A5FA]"/>Nuevos</span>
                      <span className="text-gray-800 dark:text-gray-100">{newPct}%</span>
                    </div>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium ml-3.5">{uniqueCustomers - recurringCustomers} con una sola visita</p>
                  </div>
                </div>
              </div>
            )}
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50/80 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-4 flex flex-col justify-center shadow-sm dark:shadow-none">
              <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{responseRate}%</p>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase mt-1 tracking-wider">Tasa respuesta</p>
            </div>
            <div className={cn('border rounded-2xl p-4 flex flex-col justify-center shadow-sm dark:shadow-none', cancelRate > 15 ? 'bg-red-50/50 border-red-100' : 'bg-gray-50/80 dark:bg-white/5 border-gray-100 dark:border-white/10')}>
              <p className={cn('text-2xl font-extrabold', cancelRate > 15 ? 'text-red-600' : 'text-gray-900 dark:text-white')}>{cancelRate}%</p>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase mt-1 tracking-wider">Cancelaciones</p>
            </div>
          </div>
        </div>
      </div>

      {/* Agenda & Staff Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Agenda (Timeline) */}
        <Card className="p-5 lg:col-span-1 flex flex-col max-h-[460px]">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-extrabold text-gray-900 dark:text-white">Agenda en Vivo</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Flujo de trabajo para hoy</p>
            </div>
            <button onClick={() => navigate('/business/calendar')} className="text-[10px] text-[#2563EB] font-bold flex items-center gap-1 bg-blue-50/50 hover:bg-blue-50 hover:dark:bg-blue-500/10 px-2.5 py-1.5 rounded-lg transition-colors">
              Ver <ChevronRight size={12} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
            {todayRes.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Coffee size={24} className="text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-sm font-bold text-gray-600 dark:text-gray-400">Agenda libre</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">No hay más citas para hoy.</p>
              </div>
            ) : (
              <div className="relative pl-4 space-y-4 before:absolute before:inset-0 before:ml-[19px] before:w-[2px] before:bg-gray-100 before:dark:bg-white/10">
                {[...todayRes].sort((a, b) => a.time.localeCompare(b.time)).slice(0, 6).map((res, i) => {
                  const customer = allUsers.find(u => u.id === res.customerId);
                  const service = business.services.find(s => s.id === res.serviceId);
                  const isPast = res.status === 'completed';
                  const isCurrent = res.status === 'checkin' || (!isPast && i === 0);

                  return (
                    <div key={res.id} className="relative flex items-start gap-4">
                      <div className={cn("w-3 h-3 rounded-full border-2 absolute left-[1px] mt-1.5 z-10",
                        isPast ? 'border-gray-300 bg-gray-200' : isCurrent ? 'border-[#2563EB] bg-white dark:bg-[#0F172A] ring-4 ring-blue-50' : 'border-gray-300 bg-white dark:bg-[#0F172A]')} />

                      <div className="w-10 text-right shrink-0 pt-0.5">
                        <span className={cn("text-xs font-extrabold", isPast ? "text-gray-400 dark:text-gray-500" : isCurrent ? "text-[#2563EB]" : "text-gray-700 dark:text-gray-300")}>{res.time}</span>
                      </div>

                      <div className={cn("flex-1 p-3 rounded-2xl border flex flex-col gap-2 transition-all",
                        isCurrent ? 'bg-blue-50/50 border-blue-200 shadow-sm dark:shadow-none' : 'bg-white dark:bg-[#0F172A] border-gray-100 dark:border-white/10 hover:border-gray-200 hover:dark:border-white/15 hover:shadow-sm hover:dark:shadow-none',
                        isPast ? 'opacity-60 bg-gray-50/50' : '')}>
                        <div className="flex justify-between items-start">
                          <div className="min-w-0 pr-2">
                            <p className={cn("text-sm font-bold truncate", isPast ? "text-gray-600 dark:text-gray-400" : "text-gray-900 dark:text-white")}>{customer?.name || 'Cliente'}</p>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate flex items-center gap-1 mt-0.5">
                              <Wrench size={10} className={isCurrent ? "text-blue-400" : "text-gray-400 dark:text-gray-500"}/> {service?.name}
                            </p>
                          </div>
                          <Badge color={STATUS_BADGE_COLORS[res.status] || 'gray'} className="text-[9px] px-1.5 py-0 shrink-0 uppercase">{res.status}</Badge>
                        </div>
                        {isCurrent && (
                          <div className="mt-1 flex items-center gap-2">
                            <Button size="sm" className="h-6 text-[10px] rounded-lg px-3 w-full bg-[#2563EB] hover:bg-blue-700">Completar</Button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        {/* Reseñas */}
        <div className="flex flex-col gap-5 lg:col-span-1">
          <Card className="p-5 flex-1">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-extrabold text-gray-900 dark:text-white">Últimas Reseñas</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Feedback de clientes</p>
              </div>
              <button onClick={() => navigate('/business/reviews')} className="text-[10px] text-[#2563EB] font-bold flex items-center gap-1">
                Todas <ChevronRight size={12} />
              </button>
            </div>
            {reviews.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-6 font-medium">Sin reseñas aún.</p>
            ) : (
              <div className="space-y-3">
                {[...reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3).map(review => {
                  const reviewer = allUsers.find(u => u.id === review.customerId);
                  return (
                    <div key={review.id} className="p-3.5 bg-gray-50/80 dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 bg-white dark:bg-[#0F172A] shadow-sm dark:shadow-none border border-gray-100 dark:border-white/10 rounded-full flex items-center justify-center text-xs font-bold text-[#2563EB]">
                            {reviewer?.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <span className="text-xs font-extrabold text-gray-800 dark:text-gray-100 block">{reviewer?.name || 'Usuario'}</span>
                            <div className="mt-0.5"><RatingStars rating={review.rating} size={10} /></div>
                          </div>
                        </div>
                        {review.isVerified && <span title="Verificado" className="flex"><ShieldCheck size={14} className="text-green-500" /></span>}
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 italic font-medium leading-relaxed">"{review.comment}"</p>
                      {!review.response && (
                        <div className="mt-2 text-right">
                          <button onClick={() => navigate('/business/reviews')} className="text-[10px] font-bold text-[#2563EB] hover:underline">
                            Responder
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Gestión Interna (Inventario y Staff) */}
        <Card className="p-5 lg:col-span-1 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-extrabold text-gray-900 dark:text-white">Operaciones Internas</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Insumos y personal activo</p>
            </div>
          </div>

          <div className="space-y-5">
            {/* Inventory */}
            <div className="bg-white dark:bg-[#0F172A] border border-gray-100 dark:border-white/10 shadow-sm dark:shadow-none rounded-2xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-extrabold text-xs text-gray-800 dark:text-gray-100 flex items-center gap-1.5"><Package size={14} className="text-[#2563EB]" /> Nivel de Insumos</h4>
                <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 cursor-pointer hover:text-[#2563EB]">Ajustar</span>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-[10px] font-bold mb-1.5">
                    <span className="text-gray-600 dark:text-gray-400">Shampoo Premium</span>
                    <span className={stockShampoo < 25 ? 'text-orange-500' : 'text-green-500'}>{stockShampoo}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                    <div className={cn('h-full rounded-full', stockShampoo < 25 ? 'bg-orange-400' : 'bg-green-500')} style={{ width: `${stockShampoo}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] font-bold mb-1.5">
                    <span className="text-gray-600 dark:text-gray-400">Cera Carnauba</span>
                    <span className={stockCera < 25 ? 'text-orange-500' : 'text-green-500'}>{stockCera}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                    <div className={cn('h-full rounded-full', stockCera < 25 ? 'bg-orange-400' : 'bg-green-500')} style={{ width: `${stockCera}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] font-bold mb-1.5">
                    <span className="text-gray-600 dark:text-gray-400">Espuma Activa</span>
                    <span className={cn(stockEspuma < 15 ? 'text-red-500 flex items-center gap-1' : 'text-green-500')}>
                      {stockEspuma < 15 && <AlertCircle size={10}/>} {stockEspuma}% {stockEspuma < 15 && '(Pedir)'}
                    </span>
                  </div>
                  <div className={cn('h-1.5 rounded-full overflow-hidden', stockEspuma < 15 ? 'bg-red-100' : 'bg-gray-100 dark:bg-white/10')}>
                    <div className={cn('h-full rounded-full', stockEspuma < 15 ? 'bg-red-500 animate-pulse' : 'bg-green-500')} style={{ width: `${stockEspuma}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Staff */}
            <div className="bg-white dark:bg-[#0F172A] border border-gray-100 dark:border-white/10 shadow-sm dark:shadow-none rounded-2xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-extrabold text-xs text-gray-800 dark:text-gray-100 flex items-center gap-1.5"><UserCheck size={14} className="text-[#2563EB]" /> Personal de Turno</h4>
                <span className="bg-green-100/50 text-green-700 border border-green-200 text-[9px] font-bold px-2 py-0.5 rounded-md">
                  {now.getHours() < 13 ? 'MAÑANA' : 'TARDE'}
                </span>
              </div>
              <div className="space-y-3">
                {staffOnShift.map((staff, i) => (
                  <div key={staff.initials} className="flex items-center gap-3">
                    <div className={cn('w-8 h-8 border rounded-full flex items-center justify-center text-[10px] font-bold shrink-0',
                      i % 2 === 0 ? 'bg-blue-50 dark:bg-blue-500/10 border-blue-100 text-blue-700' : 'bg-purple-50 dark:bg-purple-500/10 border-purple-100 text-purple-700')}>
                      {staff.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-900 dark:text-white">{staff.name}</p>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">{staff.role}</p>
                    </div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-white shadow-sm dark:shadow-none" title="Activo" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Action Cards (Marketing & Configuration) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button onClick={() => navigate('/business/promotions')}
          className="relative overflow-hidden bg-white dark:bg-[#0F172A] border border-gray-100 dark:border-white/10 rounded-2xl p-5 text-left hover:shadow-lg hover:border-green-200 transition-all group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-green-100/60 to-transparent rounded-bl-[100px] -z-10 group-hover:scale-110 transition-transform" />
          <div className="w-12 h-12 bg-green-50 dark:bg-green-500/10 rounded-2xl flex items-center justify-center mb-4 text-green-600 shadow-sm dark:shadow-none border border-green-100">
            <Tag size={20} />
          </div>
          <p className="font-extrabold text-gray-900 dark:text-white text-sm">Crear Promoción</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 leading-relaxed font-medium">Lanza descuentos flash para atraer clientes en horas valle.</p>
        </button>

        <button onClick={() => navigate('/business/analytics')}
          className="relative overflow-hidden bg-white dark:bg-[#0F172A] border border-gray-100 dark:border-white/10 rounded-2xl p-5 text-left hover:shadow-lg hover:border-blue-200 transition-all group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-100/60 to-transparent rounded-bl-[100px] -z-10 group-hover:scale-110 transition-transform" />
          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-500/10 rounded-2xl flex items-center justify-center mb-4 text-[#2563EB] shadow-sm dark:shadow-none border border-blue-100">
            <BarChart2 size={20} />
          </div>
          <p className="font-extrabold text-gray-900 dark:text-white text-sm">Reporte Avanzado</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 leading-relaxed font-medium">Analiza tus métricas detalladas y proyecciones del mes.</p>
        </button>

        <button onClick={() => navigate('/business/services')}
          className="relative overflow-hidden bg-white dark:bg-[#0F172A] border border-gray-100 dark:border-white/10 rounded-2xl p-5 text-left hover:shadow-lg hover:border-orange-200 transition-all group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-orange-100/60 to-transparent rounded-bl-[100px] -z-10 group-hover:scale-110 transition-transform" />
          <div className="w-12 h-12 bg-orange-50 dark:bg-orange-500/10 rounded-2xl flex items-center justify-center mb-4 text-orange-600 shadow-sm dark:shadow-none border border-orange-100">
            <Zap size={20} />
          </div>
          <p className="font-extrabold text-gray-900 dark:text-white text-sm">Catálogo de Servicios</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 leading-relaxed font-medium">Gestiona tu oferta de lavados, ajusta precios y tiempos.</p>
        </button>
      </div>

      {/* Plan Upgrade Banner */}
      {business.membership === 'free' && (
        <div className="bg-gradient-to-r from-[#1E3A8A] to-[#2563EB] rounded-2xl p-6 text-white flex flex-col sm:flex-row items-center sm:items-start gap-5 shadow-2xl shadow-blue-900/20">
          <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center shrink-0 border border-white/20 backdrop-blur-sm">
            <Crown size={28} className="text-yellow-300" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <p className="font-extrabold text-lg">Desbloquea el potencial de CleanSpot PRO</p>
            <p className="text-sm text-blue-100 mt-1.5 leading-relaxed max-w-2xl">Reduce tu comisión por servicio del 15% al 8%, accede a métricas avanzadas, y obtén el sello destacado en el mapa de clientes.</p>
          </div>
          <Button size="lg" variant="white" className="rounded-xl shrink-0 text-[#2563EB] font-extrabold w-full sm:w-auto mt-2 sm:mt-0 shadow-lg hover:scale-105 transition-transform"
            onClick={() => navigate('/business/settings')}>
            Ver Beneficios
          </Button>
        </div>
      )}
    </div>
  );
};

export default BusinessDashboardPage;
