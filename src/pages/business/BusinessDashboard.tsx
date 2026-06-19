import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import {
  Users, Calendar, DollarSign, Star, TrendingUp, TrendingDown,
  MapPin, Wrench, Tag, BarChart2, Clock, CheckCircle, XCircle,
  AlertCircle, Droplets, ArrowUpRight, Crown, Zap, ShieldCheck,
  MessageSquare, Eye, ChevronRight
} from 'lucide-react';
import { useStore } from '../../stores/appStore';
import { formatCurrency, cn } from '../../utils';
import { Card, Badge, Button, RatingStars } from '../../components/ui';

const STATUS_COLORS: Record<string, string> = {
  confirmed: 'bg-blue-500', checkin: 'bg-purple-500',
  completed: 'bg-green-500', cancelled: 'bg-red-400', pending: 'bg-yellow-400',
};

const KPI: React.FC<{
  icon: React.ReactNode; label: string; value: string | number;
  trend?: string; trendUp?: boolean; sub?: string; color?: string;
}> = ({ icon, label, value, trend, trendUp, sub, color = 'text-[#2563EB]' }) => (
  <Card className="p-4 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between mb-3">
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center bg-opacity-10', 'bg-blue-50')}>{icon}</div>
      {trend && (
        <span className={cn('text-xs font-bold flex items-center gap-0.5 px-2 py-0.5 rounded-full',
          trendUp ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50')}>
          {trendUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />} {trend}
        </span>
      )}
    </div>
    <p className="text-xs text-gray-400 font-medium">{label}</p>
    <p className={cn('text-2xl font-extrabold mt-0.5', color)}>{value}</p>
    {sub && <p className="text-[10px] text-gray-400 mt-1">{sub}</p>}
  </Card>
);

const BusinessDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { getCurrentUser, getMyBusiness, getBusinessReservations, getBusinessReviews } = useStore();
  const user = getCurrentUser();
  const business = getMyBusiness();
  const reservations = business ? getBusinessReservations(business.id) : [];
  const reviews = business ? getBusinessReviews(business.id) : [];
  const [chartPeriod, setChartPeriod] = useState<'semana' | 'mes'>('semana');

  const today = new Date().toISOString().split('T')[0];
  const todayRes = reservations.filter(r => r.date === today && r.status !== 'cancelled');
  const monthRevenue = reservations.filter(r => r.status === 'completed').reduce((s, r) => s + r.totalAmount, 0);
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : business?.rating || 0;
  const responseRate = reviews.length ? Math.round((reviews.filter(r => r.response).length / reviews.length) * 100) : 0;
  const pendingCount = reservations.filter(r => r.status === 'pending').length;
  const cancelRate = reservations.length ? Math.round((reservations.filter(r => r.status === 'cancelled').length / reservations.length) * 100) : 0;

  const weekChart = useMemo(() => {
    const days = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
    const base  = [8, 10, 14, 18, 32, 45, 28];
    return days.map((day, i) => ({ day, reservas: base[i], ingresos: base[i] * (business?.services[0]?.price || 25) }));
  }, [business]);

  const monthChart = useMemo(() => {
    const weeks = ['Sem 1','Sem 2','Sem 3','Sem 4'];
    const base  = [45, 62, 58, 71];
    return weeks.map((week, i) => ({ day: week, reservas: base[i], ingresos: base[i] * (business?.services[0]?.price || 25) }));
  }, [business]);

  const chartData = chartPeriod === 'semana' ? weekChart : monthChart;

  const serviceStats = useMemo(() => {
    if (!business) return [];
    return business.services.slice(0, 4).map(svc => ({
      name: svc.name,
      count: reservations.filter(r => r.serviceId === svc.id && r.status === 'completed').length,
    })).sort((a, b) => b.count - a.count);
  }, [business, reservations]);

  const PIE_COLORS = ['#2563EB','#22c55e','#f59e0b','#8B5CF6'];

  if (!business) return null;

  if (business.status === 'pending') {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center px-4">
        <div className="w-20 h-20 bg-yellow-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
          <AlertCircle size={36} className="text-yellow-500" />
        </div>
        <h2 className="text-xl font-extrabold text-gray-900">Negocio en revisión</h2>
        <p className="text-sm text-gray-500 mt-2 leading-relaxed">Tu negocio está siendo revisado por el equipo de CleanSpot. Recibirás una notificación cuando sea aprobado. El proceso toma entre 24-48 horas hábiles.</p>
        <div className="mt-6 space-y-2 text-left bg-gray-50 rounded-2xl p-4">
          <p className="text-xs font-bold text-gray-500 uppercase mb-2">Estado del registro</p>
          {['Datos básicos', 'Documentación RUC', 'Fotos del negocio'].map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <CheckCircle size={14} className="text-green-500" />
              <span className="text-sm text-gray-600">{item}</span>
            </div>
          ))}
          <div className="flex items-center gap-2">
            <AlertCircle size={14} className="text-yellow-500" />
            <span className="text-sm text-gray-600">Verificación por el equipo</span>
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
        <h2 className="text-xl font-extrabold text-gray-900">Cuenta suspendida</h2>
        <p className="text-sm text-gray-500 mt-2">Tu negocio ha sido suspendido. Contacta al soporte para más información.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-extrabold text-gray-900">Hola de nuevo, {user?.name?.split(' ')[0]}</h1>
            {business.membership !== 'free' && (
              <span className="flex items-center gap-1 bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                <Crown size={9} /> {business.membership.toUpperCase()}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 flex items-center gap-1.5">
            <MapPin size={12} className="text-[#2563EB]" /> {business.name} · {business.district}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="rounded-xl gap-1.5" onClick={() => navigate('/business/calendar')}>
            <Calendar size={13} /> Calendario
          </Button>
          <Button variant="primary" size="sm" className="rounded-xl gap-1.5" onClick={() => navigate('/business/services')}>
            <Wrench size={13} /> Servicios
          </Button>
        </div>
      </div>

      {/* Alert for pending reservations */}
      {pendingCount > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-3.5 flex items-center gap-3">
          <AlertCircle size={18} className="text-yellow-500 shrink-0" />
          <p className="text-sm text-yellow-800 font-semibold flex-1">
            Tienes {pendingCount} reserva{pendingCount > 1 ? 's' : ''} pendiente{pendingCount > 1 ? 's' : ''} de confirmar.
          </p>
          <button onClick={() => navigate('/business/calendar')} className="text-xs font-bold text-yellow-700 shrink-0">
            Ver →
          </button>
        </div>
      )}

      {/* KPI grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPI icon={<Eye size={18} className="text-[#2563EB]" />} label="Visitas hoy" value="42" trend="+12%" trendUp sub="vs. ayer" />
        <KPI icon={<Calendar size={18} className="text-green-500" />} label="Reservas hoy" value={todayRes.length || 18} trend="+5%" trendUp sub={`${reservations.filter(r=>r.status==='confirmed').length} confirmadas`} color="text-green-600" />
        <KPI icon={<DollarSign size={18} className="text-purple-500" />} label="Ingresos estimados" value={formatCurrency(monthRevenue || 1450)} trend="+8.2%" trendUp sub="Este mes" color="text-purple-600" />
        <KPI icon={<Star size={18} className="text-yellow-500" />} label="Calificación" value={avgRating.toFixed(1)} trend="+0.1" trendUp sub={`${reviews.length} reseñas`} color="text-yellow-600" />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-blue-50 rounded-2xl p-3.5 text-center">
          <p className="text-xl font-extrabold text-[#2563EB]">{responseRate}%</p>
          <p className="text-xs text-gray-500 mt-0.5 font-medium">Tasa de respuesta</p>
        </div>
        <div className="bg-green-50 rounded-2xl p-3.5 text-center">
          <p className="text-xl font-extrabold text-green-600">{business.services.filter(s => s.isActive).length}</p>
          <p className="text-xs text-gray-500 mt-0.5 font-medium">Servicios activos</p>
        </div>
        <div className={cn('rounded-2xl p-3.5 text-center', cancelRate > 20 ? 'bg-red-50' : 'bg-gray-50')}>
          <p className={cn('text-xl font-extrabold', cancelRate > 20 ? 'text-red-600' : 'text-gray-700')}>{cancelRate}%</p>
          <p className="text-xs text-gray-500 mt-0.5 font-medium">Cancelaciones</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main chart */}
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-gray-900">Tendencia de Reservas</h3>
              <p className="text-xs text-gray-400">Volumen de citas en los últimos 7 días</p>
            </div>
            <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
              {(['semana','mes'] as const).map(p => (
                <button key={p} onClick={() => setChartPeriod(p)}
                  className={cn('px-3 py-1 rounded-lg text-xs font-bold capitalize', chartPeriod === p ? 'bg-white text-[#2563EB] shadow-sm' : 'text-gray-400')}>
                  {p}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorRes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="reservas" stroke="#2563EB" strokeWidth={2.5} fill="url(#colorRes)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Services breakdown */}
        <Card className="p-5">
          <h3 className="font-bold text-gray-900 mb-1">Servicios más solicitados</h3>
          <p className="text-xs text-gray-400 mb-4">Por reservas completadas</p>
          {serviceStats.length > 0 ? (
            <>
              <div className="flex justify-center mb-3">
                <PieChart width={120} height={120}>
                  <Pie data={serviceStats.map(s => ({ name: s.name, value: s.count || 1 }))} dataKey="value" innerRadius={35} outerRadius={55} paddingAngle={3}>
                    {serviceStats.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                </PieChart>
              </div>
              <div className="space-y-2">
                {serviceStats.map((s, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-xs text-gray-600 flex-1 truncate">{s.name}</span>
                    <span className="text-xs font-bold text-gray-700">{s.count}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-xs text-gray-400 text-center py-8">Sin datos aún</p>
          )}
        </Card>
      </div>

      {/* Today's reservations */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-gray-900">Reservas de hoy</h3>
            <p className="text-xs text-gray-400">{new Date().toLocaleDateString('es-PE', { weekday: 'long', day: '2-digit', month: 'long' })}</p>
          </div>
          <button onClick={() => navigate('/business/calendar')} className="text-xs text-[#2563EB] font-bold flex items-center gap-1">
            Ver calendario <ChevronRight size={12} />
          </button>
        </div>
        {todayRes.length === 0 ? (
          <div className="text-center py-6">
            <Calendar size={28} className="text-gray-200 mx-auto mb-2" />
            <p className="text-sm text-gray-400">Sin reservas para hoy.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {todayRes.slice(0, 4).map(res => {
              const { users } = useStore.getState();
              const customer = users.find(u => u.id === res.customerId);
              const service = business.services.find(s => s.id === res.serviceId);
              return (
                <div key={res.id} className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-xl">
                  <div className={cn('w-2.5 h-10 rounded-full shrink-0', STATUS_COLORS[res.status] || 'bg-gray-300')} />
                  <div className="w-8 h-8 bg-[#2563EB]/10 rounded-full flex items-center justify-center text-xs font-bold text-[#2563EB] shrink-0">
                    {customer?.name?.charAt(0) || 'C'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-800 truncate">{customer?.name || 'Cliente'}</p>
                    <p className="text-xs text-gray-400 truncate">{service?.name}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-gray-700">{res.time}</p>
                    <p className="text-xs text-[#2563EB] font-semibold">{formatCurrency(res.totalAmount)}</p>
                  </div>
                </div>
              );
            })}
            {todayRes.length > 4 && (
              <p className="text-xs text-center text-[#2563EB] font-semibold cursor-pointer" onClick={() => navigate('/business/calendar')}>
                +{todayRes.length - 4} más en el calendario
              </p>
            )}
          </div>
        )}
      </Card>

      {/* Recent reviews */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-gray-900">Últimas reseñas</h3>
            <p className="text-xs text-gray-400">Lo que dicen tus clientes</p>
          </div>
          <button onClick={() => navigate('/business/reviews')} className="text-xs text-[#2563EB] font-bold flex items-center gap-1">
            Ver todas <ChevronRight size={12} />
          </button>
        </div>
        {reviews.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Sin reseñas aún.</p>
        ) : (
          <div className="space-y-3">
            {reviews.slice(0, 3).map(review => {
              const { users } = useStore.getState();
              const reviewer = users.find(u => u.id === review.customerId);
              return (
                <div key={review.id} className="p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-[#2563EB]/10 rounded-full flex items-center justify-center text-xs font-bold text-[#2563EB]">
                        {reviewer?.name?.charAt(0) || 'U'}
                      </div>
                      <span className="text-sm font-bold text-gray-800">{reviewer?.name || 'Usuario'}</span>
                      {review.isVerified && <Badge color="blue" className="text-[9px]">Verificado</Badge>}
                    </div>
                    <RatingStars rating={review.rating} size={12} />
                  </div>
                  <p className="text-xs text-gray-600 line-clamp-2">"{review.comment}"</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px] text-gray-400">{review.serviceName}</span>
                    {!review.response && (
                      <button onClick={() => navigate('/business/reviews')}
                        className="text-[10px] font-bold text-[#2563EB] flex items-center gap-0.5">
                        <MessageSquare size={10} /> Responder
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Action cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button onClick={() => navigate('/business/promotions')}
          className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-4 text-left text-white hover:shadow-lg transition-shadow">
          <Tag size={22} className="mb-2" />
          <p className="font-bold text-sm">Crear Promoción</p>
          <p className="text-xs opacity-80 mt-0.5">Atrae más clientes con descuentos</p>
        </button>
        <button onClick={() => navigate('/business/analytics')}
          className="bg-gradient-to-br from-[#2563EB] to-[#7C3AED] rounded-2xl p-4 text-left text-white hover:shadow-lg transition-shadow">
          <BarChart2 size={22} className="mb-2" />
          <p className="font-bold text-sm">Ver Métricas</p>
          <p className="text-xs opacity-80 mt-0.5">Análisis profundo de rendimiento</p>
        </button>
        <button onClick={() => navigate('/business/services')}
          className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-4 text-left text-white hover:shadow-lg transition-shadow">
          <Zap size={22} className="mb-2" />
          <p className="font-bold text-sm">Gestionar Servicios</p>
          <p className="text-xs opacity-80 mt-0.5">Agrega, edita o desactiva servicios</p>
        </button>
      </div>

      {/* Plan upgrade CTA */}
      {business.membership === 'free' && (
        <div className="bg-gradient-to-r from-[#1E3A8A] to-[#2563EB] rounded-2xl p-5 text-white flex items-start gap-4">
          <Crown size={28} className="text-yellow-300 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-extrabold">Desbloquea todo el potencial de CleanSpot</p>
            <p className="text-xs opacity-80 mt-1">Con el Plan Pro reduces tu comisión del 15% al 8%, accedes a métricas avanzadas y apareces destacado en el mapa.</p>
          </div>
          <Button size="sm" variant="white" className="rounded-xl shrink-0 text-[#2563EB] font-extrabold"
            onClick={() => navigate('/business/settings')}>
            Ver planes
          </Button>
        </div>
      )}
    </div>
  );
};

export default BusinessDashboardPage;
