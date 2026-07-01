import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Download, TrendingUp, TrendingDown, Lock, Users, Megaphone, Clock3, Star, Gift, MapPin } from 'lucide-react';
import { ow } from '../../utils/ow';
import { useStore } from '../../stores/appStore';
import { Card, Badge, Button } from '../../components/ui';
import { cn } from '../../utils';

const TRAFFIC_DATA = [
  { name: 'App Discovery', value: 35, color: '#2563EB' },
  { name: 'Google Maps', value: 30, color: '#22c55e' },
  { name: 'Redes Sociales', value: 20, color: '#f59e0b' },
  { name: 'Referidos', value: 15, color: '#ef4444' },
];

const BENCHMARK_DATA = [
  { name: 'Conversion', tu: 9, zona: 7 },
  { name: 'Calificacion', tu: 4.8, zona: 4.3 },
  { name: 'Recurrencia', tu: 34, zona: 22 },
];

const SEGMENT_DATA = [
  { label: 'Clientes Free', pct: 58, color: '#94a3b8' },
  { label: 'Clientes Pro', pct: 31, color: '#2563EB' },
  { label: 'Clientes Max', pct: 11, color: '#7C3AED' },
];

const GROWTH_OPPORTUNITIES = [
  { icon: Megaphone, title: 'Activa una promoción de fin de semana', desc: 'Tus sábados tienen alta demanda, aprovecha para subir precios o crear un combo premium.', impact: 'Alto', color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-500/10' },
  { icon: Clock3, title: 'Habilita horario express en mañanas', desc: 'Lunes a jueves antes de las 10 AM tienen baja ocupación.', impact: 'Medio', color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-500/10' },
  { icon: Star, title: 'Responde reseñas pendientes', desc: 'Negocios que responden el 100% de reseñas ganan +15% más conversión.', impact: 'Alto', color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-500/10' },
  { icon: Gift, title: 'Lanza un programa de fidelización', desc: 'El 68% de tus clientes son recurrentes; prémialos con descuentos exclusivos.', impact: 'Medio', color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-500/10' },
];

const COMPETITOR_DATA = [
  { name: 'Brillo Máximo Surco', rating: 4.9, reservas: 142, isYou: false },
  { name: 'EcoWash Express', rating: 4.7, reservas: 118, isYou: false },
  { name: 'Tu negocio', rating: 4.8, reservas: 105, isYou: true },
  { name: 'Flash Wash Miraflores', rating: 4.3, reservas: 89, isYou: false },
  { name: 'Brilla Car Wash', rating: 4.2, reservas: 64, isYou: false },
];

const HEATMAP_HOURS = ['8AM','9AM','10AM','11AM','12PM','1PM','2PM','3PM','4PM','5PM','6PM','7PM'];
const HEATMAP_DAYS = ['Lun','Mar','Mie','Jue','Vie','Sab','Dom'];

// Demand intensity matrix (0-4), based on a realistic weekly pattern
const HEATMAP_DATA: number[][] = [
  [1,2,3,3,4,3,2,2,1,1,1,0], // Lun
  [1,2,3,3,3,3,2,1,1,1,0,0], // Mar
  [1,2,3,3,4,3,2,2,1,1,1,0], // Mie
  [1,2,3,4,3,3,3,2,2,1,1,0], // Jue
  [2,3,4,4,4,3,3,3,2,2,1,1], // Vie
  [2,3,4,4,4,4,4,3,3,2,2,1], // Sab
  [1,2,3,4,4,3,3,2,2,1,1,1], // Dom
];

const HEAT_COLORS = ['#EFF6FF','#BFDBFE','#60A5FA','#2563EB','#1D4ED8'];

const AnalyticsPage: React.FC = () => {
  const { getMyBusiness, businessTheme } = useStore();
  const isDark = businessTheme === 'dark';
  const chartTickColor = isDark ? '#94a3b8' : undefined;
  const chartGridColor = isDark ? 'rgba(255,255,255,0.08)' : '#f0f0f0';
  const business = getMyBusiness();

  if (!business) return null;

  const isMax = business.membership === 'max';

  const handleExport = () => {
    if (!isMax) { ow.error('Exportacion PDF disponible solo en Plan Max'); return; }
    ow.success('Generando reporte PDF...');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Metricas Avanzadas</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Analisis profundo del rendimiento de tu negocio y comparativa de mercado.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge color={isMax ? 'purple' : 'gray'}>Plan {business.membership.toUpperCase()} {isMax ? 'Activo' : ''}</Badge>
          <Button variant="primary" onClick={handleExport} className="rounded-xl gap-1.5">
            <Download size={14} /> Exportar Reporte PDF {!isMax && <Lock size={12} />}
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <div className="w-9 h-9 bg-blue-50 dark:bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-600"><TrendingUp size={16} /></div>
            <span className="text-xs font-bold text-green-500 flex items-center gap-0.5"><TrendingUp size={11} /> +2.4%</span>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500">Tasa de Conversion</p>
          <p className="text-2xl font-extrabold text-gray-900 dark:text-white">12.5%</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Visitas que terminan en reserva</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <div className="w-9 h-9 bg-yellow-50 dark:bg-yellow-500/10 rounded-xl flex items-center justify-center text-yellow-500">$</div>
            <span className="text-xs font-bold text-green-500 flex items-center gap-0.5"><TrendingUp size={11} /> +5.1%</span>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500">Ticket Promedio</p>
          <p className="text-2xl font-extrabold text-gray-900 dark:text-white">S/ 48.50</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Ingreso medio por servicio</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <div className="w-9 h-9 bg-purple-50 dark:bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-500"><Users size={16} /></div>
            <span className="text-xs font-bold text-red-500 flex items-center gap-0.5"><TrendingDown size={11} /> -1.2%</span>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500">Lealtad de Clientes</p>
          <p className="text-2xl font-extrabold text-gray-900 dark:text-white">34%</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Clientes que regresan al mes</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between mb-1">
            <div className="w-9 h-9 bg-green-50 dark:bg-green-500/10 rounded-xl flex items-center justify-center text-green-500"><svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z'/><circle cx='12' cy='10' r='3'/></svg></div>
            <span className="text-xs font-bold text-green-500 flex items-center gap-0.5"><TrendingUp size={11} /> +1 pos</span>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500">Ranking en Zona</p>
          <p className="text-2xl font-extrabold text-gray-900 dark:text-white">#3/18</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Posicion frente a competencia local</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Traffic */}
        <Card className="p-5">
          <h3 className="font-bold text-gray-900 dark:text-white mb-1">Fuentes de Trafico</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">De donde llegan tus clientes?</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={TRAFFIC_DATA} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={2}>
                {TRAFFIC_DATA.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Benchmark */}
        <Card className="p-5">
          <h3 className="font-bold text-gray-900 dark:text-white mb-1">Benchmark Local</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Tu negocio vs promedio de {business.district}</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={BENCHMARK_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: chartTickColor }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: chartTickColor }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="tu" name="Tu Negocio" fill="#2563EB" radius={[4,4,0,0]} />
              <Bar dataKey="zona" name="Promedio Zona" fill="#E5E7EB" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Heatmap */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-1">
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white">Mapa de Calor de Demanda</h3>
            <p className="text-xs text-gray-400 dark:text-gray-500">Visualiza las horas con mayor saturacion de reservas para optimizar tu personal.</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500">
            Baja {HEAT_COLORS.map((c,i) => <span key={i} className="w-4 h-4 rounded" style={{ background: c }} />)} Alta
          </div>
        </div>
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-xs min-w-[700px]">
            <thead>
              <tr>
                <th className="w-12"></th>
                {HEATMAP_HOURS.map(h => <th key={h} className="font-semibold text-gray-400 dark:text-gray-500 pb-1">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {HEATMAP_DAYS.map((day, di) => (
                <tr key={day}>
                  <td className="font-bold text-gray-500 dark:text-gray-400 pr-2">{day}</td>
                  {HEATMAP_HOURS.map((_, hi) => (
                    <td key={hi} className="p-0.5">
                      <div className="w-full h-7 rounded" style={{ background: HEAT_COLORS[HEATMAP_DATA[di][hi]] }} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 bg-blue-50 dark:bg-blue-500/10 rounded-2xl p-3 flex items-start gap-2">
          <Badge color="blue">Recomendacion IA</Badge>
          <p className="text-xs text-gray-600 dark:text-gray-400">Detectamos un pico de demanda los <strong>Sabados entre las 11:00 AM y 1:00 PM</strong>. Considera habilitar una estacion de lavado express adicional o activar una promocion de "Early Bird" antes de las 10:00 AM para distribuir mejor el trafico.</p>
        </div>
      </Card>

      {/* Customer segments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="font-bold text-gray-900 dark:text-white mb-1">Segmentacion de clientes</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Composicion de tu base de clientes por membresia</p>
          <div className="space-y-3">
            {SEGMENT_DATA.map((seg, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: seg.color }} /> {seg.label}
                  </span>
                  <span className="text-sm font-bold text-gray-800 dark:text-gray-100">{seg.pct}%</span>
                </div>
                <div className="bg-gray-100 dark:bg-white/10 rounded-full h-2">
                  <div className="h-2 rounded-full transition-all" style={{ width: `${seg.pct}%`, background: seg.color }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-3 text-center">
              <p className="text-lg font-extrabold text-gray-900 dark:text-white">68%</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500">Clientes recurrentes</p>
            </div>
            <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-3 text-center">
              <p className="text-lg font-extrabold text-gray-900 dark:text-white">32%</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500">Clientes nuevos</p>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-bold text-gray-900 dark:text-white mb-1">Oportunidades de crecimiento</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Acciones sugeridas para tu negocio</p>
          <div className="space-y-3">
            {GROWTH_OPPORTUNITIES.map((op, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-white/5 rounded-xl">
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', op.bg)}>
                  <op.icon size={14} className={op.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-800 dark:text-gray-100">{op.title}</p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">{op.desc}</p>
                </div>
                <span className={cn('text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0', op.impact === 'Alto' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600')}>
                  {op.impact}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Competitor comparison */}
      <Card className="p-5">
        <h3 className="font-bold text-gray-900 dark:text-white mb-1">Tu posición en {business.district}</h3>
        <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Comparativa con los 5 negocios mejor calificados de tu zona</p>
        <div className="space-y-2.5">
          {COMPETITOR_DATA.map((c, i) => (
            <div key={i} className={cn('flex items-center gap-3 p-2.5 rounded-xl', c.isYou ? 'bg-[#EFF6FF] border border-[#BFDBFE]' : 'bg-gray-50 dark:bg-white/5')}>
              <span className={cn('w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0',
                i === 0 ? 'bg-yellow-400 text-white' : c.isYou ? 'bg-[#2563EB] text-white' : 'bg-gray-300 text-white')}>
                {i + 1}
              </span>
              <span className={cn('flex-1 text-sm', c.isYou ? 'font-bold text-[#2563EB]' : 'text-gray-600 dark:text-gray-400')}>
                {c.isYou ? `${business.name} (Tú)` : c.name}
              </span>
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{c.rating}</span>
                <span className="text-yellow-400 text-xs">★</span>
              </div>
              <span className="text-xs text-gray-400 dark:text-gray-500 w-16 text-right">{c.reservas} res/mes</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default AnalyticsPage;
