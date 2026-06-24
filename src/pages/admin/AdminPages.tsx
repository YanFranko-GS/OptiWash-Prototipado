import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { Building2, Users, TrendingUp, DollarSign, CheckCircle, XCircle, Search, Download, Shield, Star, Clock, MapPin, AlertCircle, ChevronRight, Eye, Crown, Zap, Calendar, Tag, FileText, Droplets, BadgeCheck, Ban, RotateCcw, Filter, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../stores/appStore';
import { formatCurrency, downloadCSV, cn, handleImgError, formatDateLabel } from '../../utils';
import { Card, Badge, Button, Modal, Select } from '../../components/ui';
import type { MembershipPlan } from '../../types';

// ── Shared stat card ──────────────────────────────────────────────────────────
const StatCard: React.FC<{ icon: React.ElementType; label: string; value: string | number; sub?: string; trend?: string; up?: boolean; color?: string; bg?: string }> = ({
  icon: Icon, label, value, sub, trend, up, color = 'text-[#2563EB]', bg = 'bg-[#EFF6FF]',
}) => (
  <Card className="p-4 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between mb-3">
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', bg)}><Icon size={18} className={color} /></div>
      {trend && (
        <span className={cn('text-xs font-bold flex items-center gap-0.5 px-2 py-0.5 rounded-full', up ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50')}>
          {up ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />} {trend}
        </span>
      )}
    </div>
    <p className="text-xs text-gray-400 font-medium">{label}</p>
    <p className={cn('text-2xl font-extrabold mt-0.5', color)}>{value}</p>
    {sub && <p className="text-[10px] text-gray-400 mt-1">{sub}</p>}
  </Card>
);

// ── Admin Dashboard ───────────────────────────────────────────────────────────
export const AdminDashboardPage: React.FC = () => {
  const { users, businesses, reservations, reviews } = useStore();
  const customers  = users.filter(u => u.role === 'customer');
  const approved   = businesses.filter(b => b.status === 'approved');
  const pending    = businesses.filter(b => b.status === 'pending');
  const completed  = reservations.filter(r => r.status === 'completed');
  const totalRev   = completed.reduce((s, r) => s + r.totalAmount, 0);
  const totalComm  = completed.reduce((s, r) => s + r.commission, 0);
  const avgRating  = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) : 0;

  const monthlyData = [
    { m: 'Ene', comisiones: 320, reservas: 48 }, { m: 'Feb', comisiones: 410, reservas: 62 },
    { m: 'Mar', comisiones: 380, reservas: 57 }, { m: 'Abr', comisiones: 520, reservas: 78 },
    { m: 'May', comisiones: 610, reservas: 92 }, { m: 'Jun', comisiones: 700, reservas: 105 },
  ];

  const planDist = [
    { name: 'Free', value: customers.filter(u => u.membership === 'free').length, color: '#94a3b8' },
    { name: 'Pro', value: customers.filter(u => u.membership === 'pro').length, color: '#2563EB' },
    { name: 'Max', value: customers.filter(u => u.membership === 'max').length, color: '#7C3AED' },
  ];

  const bizDist = [
    { name: 'Aprobados', value: approved.length, color: '#22c55e' },
    { name: 'Pendientes', value: pending.length, color: '#f59e0b' },
    { name: 'Suspendidos', value: businesses.filter(b => b.status === 'suspended').length, color: '#ef4444' },
  ];

  const topBiz = useMemo(() => businesses.map(b => ({
    name: b.name.slice(0, 18),
    reservas: reservations.filter(r => r.businessId === b.id && r.status === 'completed').length,
    ingresos: reservations.filter(r => r.businessId === b.id && r.status === 'completed').reduce((s,r) => s+r.totalAmount, 0),
  })).sort((a,b) => b.reservas - a.reservas).slice(0, 5), [businesses, reservations]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Panel de Administración</h1>
        <p className="text-sm text-gray-500 mt-1">Visión global de la plataforma CleanSpot · Lima, Perú</p>
      </div>

      {/* Pending alert */}
      {pending.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 flex items-center gap-3">
          <AlertCircle size={18} className="text-yellow-500 shrink-0" />
          <p className="text-sm text-yellow-800 font-semibold flex-1">
            {pending.length} negocio{pending.length > 1 ? 's' : ''} esperando aprobación: {pending.map(b => b.name).join(', ')}
          </p>
          <ChevronRight size={15} className="text-yellow-500 shrink-0" />
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={Building2} label="Negocios activos" value={approved.length} sub={`${pending.length} pendientes`} trend="+2 esta semana" up color="text-green-600" bg="bg-green-50" />
        <StatCard icon={Users} label="Clientes registrados" value={customers.length} sub={`${customers.filter(u=>u.membership!=='free').length} con membresía`} trend="+8 este mes" up />
        <StatCard icon={TrendingUp} label="Reservas totales" value={reservations.length} sub={`${completed.length} completadas`} trend="+12%" up color="text-purple-600" bg="bg-purple-50" />
        <StatCard icon={DollarSign} label="Comisiones" value={formatCurrency(totalComm)} sub={`De ${formatCurrency(totalRev)} en reservas`} trend="+8.2%" up color="text-orange-500" bg="bg-orange-50" />
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl p-3.5 border border-gray-100 text-center">
          <Star size={16} className="text-yellow-400 mx-auto mb-1" />
          <p className="text-xl font-extrabold text-gray-900">{avgRating.toFixed(1)}</p>
          <p className="text-xs text-gray-400">Rating promedio</p>
        </div>
        <div className="bg-white rounded-2xl p-3.5 border border-gray-100 text-center">
          <CheckCircle size={16} className="text-green-500 mx-auto mb-1" />
          <p className="text-xl font-extrabold text-gray-900">{reviews.filter(r => r.isVerified).length}</p>
          <p className="text-xs text-gray-400">Reseñas verificadas</p>
        </div>
        <div className="bg-white rounded-2xl p-3.5 border border-gray-100 text-center">
          <Crown size={16} className="text-purple-500 mx-auto mb-1" />
          <p className="text-xl font-extrabold text-gray-900">{businesses.filter(b => b.membership !== 'free').length}</p>
          <p className="text-xs text-gray-400">Negocios Pro/Max</p>
        </div>
        <div className="bg-white rounded-2xl p-3.5 border border-gray-100 text-center">
          <Zap size={16} className="text-orange-500 mx-auto mb-1" />
          <p className="text-xl font-extrabold text-gray-900">{Math.round(completed.length / Math.max(reservations.length, 1) * 100)}%</p>
          <p className="text-xs text-gray-400">Tasa de completitud</p>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5">
          <h3 className="font-bold text-gray-900 mb-1">Comisiones por mes</h3>
          <p className="text-xs text-gray-400 mb-4">Ingresos de la plataforma — últimos 6 meses</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="gradComm" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="m" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="comisiones" stroke="#2563EB" strokeWidth={2.5} fill="url(#gradComm)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <div className="space-y-4">
          <Card className="p-4">
            <h3 className="font-bold text-gray-900 mb-3 text-sm">Clientes por plan</h3>
            <div className="flex justify-center">
              <PieChart width={120} height={100}>
                <Pie data={planDist} dataKey="value" innerRadius={30} outerRadius={48} paddingAngle={3}>
                  {planDist.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
              </PieChart>
            </div>
            <div className="space-y-1.5 mt-2">
              {planDist.map((d, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} /><span className="text-gray-500">{d.name}</span></div>
                  <span className="font-bold text-gray-700">{d.value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4">
            <h3 className="font-bold text-gray-900 mb-3 text-sm">Estado de negocios</h3>
            <div className="space-y-2">
              {bizDist.map((d, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div className="h-2 rounded-full" style={{ background: d.color, width: `${(d.value / businesses.length) * 100}%` }} />
                  </div>
                  <span className="text-xs font-bold text-gray-700 w-5">{d.value}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Top businesses */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900">Top 5 negocios por reservas</h3>
          <Badge color="blue">Este mes</Badge>
        </div>
        <div className="space-y-3">
          {topBiz.map((b, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className={cn('w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 text-white',
                i === 0 ? 'bg-yellow-500' : i === 1 ? 'bg-gray-400' : 'bg-orange-400')}>
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-800 truncate">{b.name}</span>
                  <span className="text-xs font-bold text-[#2563EB] ml-2 shrink-0">{b.reservas} reservas</span>
                </div>
                <div className="bg-gray-100 rounded-full h-1.5 mt-1">
                  <div className="bg-[#2563EB] h-1.5 rounded-full" style={{ width: `${(b.reservas / (topBiz[0]?.reservas || 1)) * 100}%` }} />
                </div>
              </div>
              <span className="text-xs text-gray-500 shrink-0">{formatCurrency(b.ingresos)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

// ── Admin Businesses ──────────────────────────────────────────────────────────
export const AdminBusinessesPage: React.FC = () => {
  const { businesses, reservations, reviews, updateBusiness, upgradeBusinessMembership, updateReservation } = useStore();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPlan, setFilterPlan] = useState('all');
  const [planModal, setPlanModal] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan>('pro');
  const [detailId, setDetailId] = useState<string | null>(null);

  const filtered = useMemo(() => businesses.filter(b => {
    const matchSearch = b.name.toLowerCase().includes(search.toLowerCase()) || b.district.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || b.status === filterStatus;
    const matchPlan   = filterPlan === 'all' || b.membership === filterPlan;
    return matchSearch && matchStatus && matchPlan;
  }), [businesses, search, filterStatus, filterPlan]);

  const handleApprove = (id: string) => { updateBusiness(id, { status: 'approved' }); toast.success('Negocio aprobado y publicado en el mapa'); };
  const handleSuspend = (id: string) => {
    updateBusiness(id, { status: 'suspended' });
    const affected = reservations.filter(r => r.businessId === id && ['pending','confirmed'].includes(r.status));
    affected.forEach(r => updateReservation(r.id, { status: 'cancelled', cancelReason: 'Negocio suspendido' }));
    toast.success(`Negocio suspendido. ${affected.length} reservas canceladas.`);
  };
  const handleReactivate = (id: string) => { updateBusiness(id, { status: 'approved' }); toast.success('Negocio reactivado'); };

  const detailBiz = detailId ? businesses.find(b => b.id === detailId) : null;

  const STATUS_CFG: Record<string, { label: string; color: 'green' | 'orange' | 'red' | 'gray' }> = {
    approved: { label: 'Aprobado', color: 'green' },
    pending: { label: 'Pendiente', color: 'orange' },
    suspended: { label: 'Suspendido', color: 'red' },
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Gestión de Negocios</h1>
          <p className="text-sm text-gray-500 mt-1">{businesses.length} negocios registrados · {businesses.filter(b=>b.status==='approved').length} activos</p>
        </div>
        <Button variant="outline" onClick={() => { downloadCSV(businesses.map(b => ({ nombre: b.name, estado: b.status, plan: b.membership, distrito: b.district })), 'negocios'); toast.success('CSV exportado'); }} className="rounded-xl gap-1.5">
          <Download size={14} /> Exportar CSV
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-green-50 rounded-2xl p-3 text-center border border-green-100">
          <p className="text-xl font-extrabold text-green-600">{businesses.filter(b=>b.status==='approved').length}</p>
          <p className="text-xs text-gray-500">Aprobados</p>
        </div>
        <div className="bg-yellow-50 rounded-2xl p-3 text-center border border-yellow-100">
          <p className="text-xl font-extrabold text-yellow-600">{businesses.filter(b=>b.status==='pending').length}</p>
          <p className="text-xs text-gray-500">Pendientes</p>
        </div>
        <div className="bg-red-50 rounded-2xl p-3 text-center border border-red-100">
          <p className="text-xl font-extrabold text-red-600">{businesses.filter(b=>b.status==='suspended').length}</p>
          <p className="text-xs text-gray-500">Suspendidos</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar negocio o distrito..."
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="text-sm border border-gray-200 rounded-xl px-3 py-2.5 bg-white focus:outline-none">
          <option value="all">Todos los estados</option><option value="approved">Aprobados</option>
          <option value="pending">Pendientes</option><option value="suspended">Suspendidos</option>
        </select>
        <select value={filterPlan} onChange={e => setFilterPlan(e.target.value)} className="text-sm border border-gray-200 rounded-xl px-3 py-2.5 bg-white focus:outline-none">
          <option value="all">Todos los planes</option><option value="free">Free</option>
          <option value="pro">Pro</option><option value="max">Max</option>
        </select>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase">Negocio</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase">Estado</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase">Plan</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase hidden md:table-cell">Rating</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase hidden lg:table-cell">Comisiones</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(b => {
                const comm = reservations.filter(r => r.businessId === b.id && r.status === 'completed').reduce((s, r) => s + r.commission, 0);
                const bizReviews = reviews.filter(r => r.businessId === b.id);
                const statusCfg = STATUS_CFG[b.status];
                return (
                  <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <img onError={handleImgError} src={b.photos[0]} alt="" className="w-9 h-9 rounded-xl object-cover bg-gray-100 shrink-0" />
                        <div>
                          <p className="font-semibold text-gray-800 flex items-center gap-1">
                            {b.name.slice(0, 22)}{b.isVerified && <BadgeCheck size={13} className="text-[#2563EB]" />}
                          </p>
                          <p className="text-xs text-gray-400 flex items-center gap-1"><MapPin size={9} /> {b.district}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><Badge color={statusCfg.color}>{statusCfg.label}</Badge></td>
                    <td className="px-4 py-3">
                      <Badge color={b.membership === 'max' ? 'purple' : b.membership === 'pro' ? 'blue' : 'gray'}>
                        {b.membership.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <div className="flex items-center gap-1">
                        <Star size={12} className="text-yellow-400 fill-yellow-400" />
                        <span className="font-semibold">{b.rating.toFixed(1)}</span>
                        <span className="text-gray-400 text-xs">({bizReviews.length})</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold text-[#2563EB] hidden lg:table-cell">{formatCurrency(comm)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button onClick={() => setDetailId(b.id)} className="p-1.5 text-gray-400 hover:text-[#2563EB] rounded-lg hover:bg-blue-50"><Eye size={14} /></button>
                        {b.status === 'pending' && <button onClick={() => handleApprove(b.id)} className="flex items-center gap-1 text-xs font-bold text-white bg-green-500 px-2.5 py-1.5 rounded-lg hover:bg-green-600"><CheckCircle size={11} /> Aprobar</button>}
                        {b.status === 'approved' && <button onClick={() => handleSuspend(b.id)} className="flex items-center gap-1 text-xs font-bold text-white bg-red-500 px-2.5 py-1.5 rounded-lg hover:bg-red-600"><Ban size={11} /> Suspender</button>}
                        {b.status === 'suspended' && <button onClick={() => handleReactivate(b.id)} className="flex items-center gap-1 text-xs font-bold text-white bg-blue-500 px-2.5 py-1.5 rounded-lg"><RotateCcw size={11} /> Reactivar</button>}
                        <button onClick={() => { setPlanModal(b.id); setSelectedPlan(b.membership); }} className="text-xs font-bold text-gray-500 border border-gray-200 px-2.5 py-1.5 rounded-lg hover:bg-gray-50">Plan</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400 text-sm">Sin negocios que coincidan con los filtros.</td></tr>
              )}
            </tbody>
          </table>
          <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">
            Mostrando {filtered.length} de {businesses.length} negocios
          </div>
        </div>
      </Card>

      {/* Detail modal */}
      <Modal isOpen={!!detailId} onClose={() => setDetailId(null)} title="Detalle del negocio" size="md">
        {detailBiz && (
          <div className="p-6 space-y-4">
            <div className="flex items-start gap-3">
              <img onError={handleImgError} src={detailBiz.photos[0]} alt="" className="w-16 h-16 rounded-xl object-cover" />
              <div>
                <h3 className="font-extrabold text-gray-900 flex items-center gap-1.5">
                  {detailBiz.name} {detailBiz.isVerified && <BadgeCheck size={15} className="text-[#2563EB]" />}
                </h3>
                <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5"><MapPin size={10} /> {detailBiz.address}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-400">RUC</p><p className="font-bold">{detailBiz.ruc}</p></div>
              <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-400">Plan</p><p className="font-bold uppercase">{detailBiz.membership}</p></div>
              <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-400">Rating</p><p className="font-bold">{detailBiz.rating.toFixed(1)} ★</p></div>
              <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-400">Servicios activos</p><p className="font-bold">{detailBiz.services.filter(s=>s.isActive).length}</p></div>
              <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-400">Teléfono</p><p className="font-bold text-xs">{detailBiz.phone}</p></div>
              <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-400">Email</p><p className="font-bold text-xs truncate">{detailBiz.email}</p></div>
            </div>
            <div className="flex gap-2">
              {detailBiz.status === 'pending' && <Button variant="primary" size="full" onClick={() => { handleApprove(detailBiz.id); setDetailId(null); }} className="rounded-xl gap-1.5"><CheckCircle size={14} /> Aprobar</Button>}
              {detailBiz.status === 'approved' && <Button variant="danger" size="full" onClick={() => { handleSuspend(detailBiz.id); setDetailId(null); }} className="rounded-xl gap-1.5"><Ban size={14} /> Suspender</Button>}
            </div>
          </div>
        )}
      </Modal>

      {/* Plan modal */}
      <Modal isOpen={!!planModal} onClose={() => setPlanModal(null)} title="Cambiar membresía" size="sm">
        <div className="p-6 space-y-4">
          <Select label="Nuevo plan" value={selectedPlan} onChange={e => setSelectedPlan(e.target.value as MembershipPlan)}
            options={[{value:'free',label:'Free — 15% comisión'},{value:'pro',label:'Pro — 8% comisión'},{value:'max',label:'Max — 3% comisión'}]} />
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setPlanModal(null)} className="flex-1 rounded-xl">Cancelar</Button>
            <Button variant="primary" onClick={() => { if(planModal) { upgradeBusinessMembership(planModal, selectedPlan); toast.success('Plan actualizado'); setPlanModal(null); } }} className="flex-1 rounded-xl">Guardar</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// ── Admin Users ───────────────────────────────────────────────────────────────
export const AdminUsersPage: React.FC = () => {
  const { users, reservations, upgradeMembership } = useStore();
  const [search, setSearch] = useState('');
  const [filterPlan, setFilterPlan] = useState('all');
  const [planModal, setPlanModal] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan>('free');

  const customers = users.filter(u => u.role === 'customer').filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchPlan = filterPlan === 'all' || u.membership === filterPlan;
    return matchSearch && matchPlan;
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Gestión de Usuarios</h1>
          <p className="text-sm text-gray-500 mt-1">{users.filter(u=>u.role==='customer').length} clientes registrados</p>
        </div>
        <Button variant="outline" onClick={() => { downloadCSV(users.filter(u=>u.role==='customer').map(u => ({ nombre: u.name, email: u.email, plan: u.membership, registrado: u.createdAt })), 'usuarios'); toast.success('CSV exportado'); }} className="rounded-xl gap-1.5">
          <Download size={14} /> Exportar CSV
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {['free','pro','max'].map(p => (
          <div key={p} className={cn('rounded-2xl p-3 text-center border', p==='pro'?'bg-[#EFF6FF] border-[#BFDBFE]':p==='max'?'bg-purple-50 border-purple-200':'bg-gray-50 border-gray-100')}>
            <p className={cn('text-xl font-extrabold', p==='pro'?'text-[#2563EB]':p==='max'?'text-purple-600':'text-gray-600')}>
              {users.filter(u=>u.role==='customer'&&u.membership===p).length}
            </p>
            <p className="text-xs text-gray-500 capitalize">{p}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nombre o email..."
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30" />
        </div>
        <select value={filterPlan} onChange={e => setFilterPlan(e.target.value)} className="text-sm border border-gray-200 rounded-xl px-3 py-2.5 bg-white focus:outline-none">
          <option value="all">Todos los planes</option><option value="free">Free</option>
          <option value="pro">Pro</option><option value="max">Max</option>
        </select>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase">Usuario</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase">Plan</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase hidden md:table-cell">Reservas</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase hidden lg:table-cell">Gasto total</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase hidden md:table-cell">Registrado</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {customers.map(u => {
                const userRes  = reservations.filter(r => r.customerId === u.id);
                const userSpent = reservations.filter(r => r.customerId === u.id && r.status === 'completed').reduce((s,r) => s+r.totalAmount, 0);
                return (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 bg-[#2563EB]/10 rounded-full flex items-center justify-center text-sm font-bold text-[#2563EB] shrink-0">{u.name.charAt(0)}</div>
                        <div>
                          <p className="font-semibold text-gray-800">{u.name}</p>
                          <p className="text-xs text-gray-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><Badge color={u.membership==='max'?'purple':u.membership==='pro'?'blue':'gray'}>{u.membership.toUpperCase()}</Badge></td>
                    <td className="px-4 py-3 hidden md:table-cell"><span className="font-semibold text-gray-700">{userRes.length}</span><span className="text-gray-400"> ({userRes.filter(r=>r.status==='completed').length} compl.)</span></td>
                    <td className="px-4 py-3 font-bold text-[#2563EB] hidden lg:table-cell">{formatCurrency(userSpent)}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs hidden md:table-cell">{new Date(u.createdAt).toLocaleDateString('es-PE',{day:'2-digit',month:'short',year:'numeric'})}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => { setPlanModal(u.id); setSelectedPlan(u.membership); }}
                        className="text-xs font-bold text-gray-500 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50">
                        Plan
                      </button>
                    </td>
                  </tr>
                );
              })}
              {customers.length === 0 && <tr><td colSpan={6} className="text-center py-12 text-gray-400 text-sm">Sin resultados.</td></tr>}
            </tbody>
          </table>
          <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-400">Mostrando {customers.length} usuarios</div>
        </div>
      </Card>

      <Modal isOpen={!!planModal} onClose={() => setPlanModal(null)} title="Cambiar membresía del cliente" size="sm">
        <div className="p-6 space-y-4">
          <Select label="Nuevo plan" value={selectedPlan} onChange={e => setSelectedPlan(e.target.value as MembershipPlan)}
            options={[{value:'free',label:'Free — Básico'},{value:'pro',label:'Pro — 10% descuento'},{value:'max',label:'Max — 20% descuento'}]} />
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setPlanModal(null)} className="flex-1 rounded-xl">Cancelar</Button>
            <Button variant="primary" onClick={() => { if(planModal){upgradeMembership(planModal,selectedPlan);toast.success('Membresía actualizada');setPlanModal(null);} }} className="flex-1 rounded-xl">Guardar</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// ── Admin Plans ───────────────────────────────────────────────────────────────
export const AdminPlansPage: React.FC = () => {
  const { platformConfig, setCommissions } = useStore();
  const [comms, setComms] = useState({
    free: Math.round(platformConfig.commissions.free * 100),
    pro:  Math.round(platformConfig.commissions.pro  * 100),
    max:  Math.round(platformConfig.commissions.max  * 100),
  });

  const dirty = comms.free !== Math.round(platformConfig.commissions.free*100)
    || comms.pro !== Math.round(platformConfig.commissions.pro*100)
    || comms.max !== Math.round(platformConfig.commissions.max*100);

  const projectedRevenue = (monthly: number, rate: number) => formatCurrency(monthly * (rate / 100));

  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="text-2xl font-extrabold text-gray-900">Planes y Comisiones</h1>
      <p className="text-sm text-gray-500">Configura las comisiones que CleanSpot cobra a los negocios por cada reserva completada.</p>

      <Card className="p-6 space-y-5">
        <h3 className="font-bold text-gray-900">Comisiones por plan de negocio</h3>
        <div className="grid gap-4">
          {(['free','pro','max'] as const).map(p => (
            <div key={p} className={cn('p-4 rounded-2xl border-2', p==='pro'?'bg-[#EFF6FF] border-[#BFDBFE]':p==='max'?'bg-purple-50 border-purple-200':'bg-gray-50 border-gray-200')}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Crown size={16} className={p==='pro'?'text-[#2563EB]':p==='max'?'text-purple-600':'text-gray-500'} />
                  <span className="font-bold text-gray-900 uppercase">Plan {p}</span>
                </div>
                <div className="flex items-center gap-2">
                  <input type="number" min={0} max={100} value={comms[p]}
                    onChange={e => setComms(c => ({...c,[p]:+e.target.value}))}
                    className="w-20 border border-gray-200 rounded-xl px-3 py-2 text-sm text-center font-bold focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30" />
                  <span className="text-gray-500 font-semibold">%</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>En reserva promedio de S/45:</span>
                <span className="font-bold text-gray-700">CleanSpot cobra formatCurrency(45 * comms[p] / 100)</span>
              </div>
            </div>
          ))}
        </div>
        {dirty && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-sm text-yellow-700 flex items-center gap-2">
            <AlertCircle size={14} /> Tienes cambios sin guardar. Los nuevos porcentajes aplicarán a reservas futuras.
          </div>
        )}
        <Button variant="primary" onClick={() => { setCommissions({ free: comms.free/100, pro: comms.pro/100, max: comms.max/100 }); toast.success('Configuración guardada'); }} disabled={!dirty} className="rounded-xl w-full">
          Guardar configuración
        </Button>
      </Card>
    </div>
  );
};

// ── Admin Reports ─────────────────────────────────────────────────────────────
export const AdminReportsPage: React.FC = () => {
  const { reservations, businesses, users } = useStore();
  const [period, setPeriod] = useState<'all' | 'month' | 'week'>('all');
  const completed = reservations.filter(r => r.status === 'completed');
  const totalRev  = completed.reduce((s,r) => s + r.totalAmount, 0);
  const totalComm = completed.reduce((s,r) => s + r.commission, 0);

  const weeklyData = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map((day,i) => ({
    day, reservas: [5,8,7,12,18,24,15][i], ingresos: [125,200,175,300,450,600,375][i],
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Reportes Financieros</h1>
          <p className="text-sm text-gray-500 mt-1">Ingresos, comisiones y actividad de la plataforma</p>
        </div>
        <Button variant="outline" onClick={() => { downloadCSV(completed.map(r => { const b = businesses.find(biz=>biz.id===r.businessId); return { negocio:b?.name, fecha:r.date, monto:r.totalAmount, comision:r.commission }; }), 'reporte_financiero'); toast.success('Reporte exportado'); }} className="rounded-xl gap-1.5">
          <Download size={14} /> Exportar CSV
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={TrendingUp} label="Total transacciones" value={completed.length} color="text-[#2563EB]" />
        <StatCard icon={DollarSign} label="Ingresos de negocios" value={formatCurrency(totalRev)} color="text-green-600" bg="bg-green-50" />
        <StatCard icon={Crown} label="Comisiones CleanSpot" value={formatCurrency(totalComm)} color="text-purple-600" bg="bg-purple-50" />
        <StatCard icon={Users} label="Tasa de conversión" value={`${Math.round(completed.length/Math.max(reservations.length,1)*100)}%`} color="text-orange-500" bg="bg-orange-50" />
      </div>

      <Card className="p-5">
        <h3 className="font-bold text-gray-900 mb-4">Actividad semanal</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
            <Bar dataKey="reservas" name="Reservas" fill="#2563EB" radius={[4,4,0,0]} />
            <Bar dataKey="ingresos" name="Ingresos S/" fill="#22c55e" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card className="overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-gray-900">Detalle de transacciones</h3>
          <span className="text-xs text-gray-400">{completed.length} registros</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase">Negocio</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 uppercase">Fecha</th>
                <th className="text-right px-4 py-3 text-xs font-bold text-gray-400 uppercase">Monto</th>
                <th className="text-right px-4 py-3 text-xs font-bold text-gray-400 uppercase">Comisión</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {completed.map(r => {
                const biz = businesses.find(b => b.id === r.businessId);
                return (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{biz?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{formatDateLabel(r.date)}</td>
                    <td className="px-4 py-3 text-right font-bold text-green-600">{formatCurrency(r.totalAmount)}</td>
                    <td className="px-4 py-3 text-right font-bold text-[#2563EB]">{formatCurrency(r.commission)}</td>
                  </tr>
                );
              })}
              {completed.length === 0 && <tr><td colSpan={4} className="text-center py-12 text-gray-400">Sin transacciones completadas.</td></tr>}
            </tbody>
            {completed.length > 0 && (
              <tfoot className="bg-gray-50 border-t-2 border-gray-200">
                <tr>
                  <td colSpan={2} className="px-4 py-3 font-extrabold text-gray-800">TOTAL</td>
                  <td className="px-4 py-3 text-right font-extrabold text-green-600">{formatCurrency(totalRev)}</td>
                  <td className="px-4 py-3 text-right font-extrabold text-[#2563EB]">{formatCurrency(totalComm)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </Card>
    </div>
  );
};

// ── Admin Support ─────────────────────────────────────────────────────────────
const MOCK_TICKETS = [
  { id: 'T001', user: 'Juan Pérez', email: 'cliente@test.com', subject: 'No pude completar mi reserva', detail: 'Al intentar reservar aparece un error en el paso de pago.', status: 'open', priority: 'high', created: '2026-06-15' },
  { id: 'T002', user: 'María López', email: 'pro@test.com', subject: 'El cupón CLEAN20 no funciona', detail: 'Apliqué el cupón pero no rebajó el precio.', status: 'in_progress', priority: 'medium', created: '2026-06-14' },
  { id: 'T003', user: 'Sparkle Wash', email: 'owner@test.com', subject: 'Mi negocio no aparece en el mapa', detail: 'Lleva 2 días sin aparecer aunque está aprobado.', status: 'resolved', priority: 'low', created: '2026-06-12' },
  { id: 'T004', user: 'Pedro Soto', email: 'max@test.com', subject: 'Quiero cancelar mi plan Max', detail: 'Solicito la baja del plan Max y el reembolso proporcional.', status: 'open', priority: 'medium', created: '2026-06-16' },
];

export const AdminSupportPage: React.FC = () => {
  const [tickets, setTickets] = useState(MOCK_TICKETS);
  const [detail, setDetail] = useState<string | null>(null);

  const advance = (id: string) => setTickets(ts => ts.map(t => t.id === id ? { ...t, status: t.status === 'open' ? 'in_progress' : 'resolved' } : t));

  const STATUS_CFG: Record<string, { label: string; color: 'red'|'orange'|'green' }> = {
    open: { label: 'Abierto', color: 'red' },
    in_progress: { label: 'En progreso', color: 'orange' },
    resolved: { label: 'Resuelto', color: 'green' },
  };

  const PRIORITY_COLORS: Record<string, string> = { high: 'bg-red-100 text-red-600', medium: 'bg-yellow-100 text-yellow-600', low: 'bg-gray-100 text-gray-500' };

  const detailTicket = detail ? tickets.find(t => t.id === detail) : null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Soporte y Tickets</h1>
          <p className="text-sm text-gray-500 mt-1">{tickets.filter(t=>t.status!=='resolved').length} tickets activos</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-red-50 rounded-2xl p-3 text-center border border-red-100">
          <p className="text-xl font-extrabold text-red-600">{tickets.filter(t=>t.status==='open').length}</p>
          <p className="text-xs text-gray-500">Abiertos</p>
        </div>
        <div className="bg-yellow-50 rounded-2xl p-3 text-center border border-yellow-100">
          <p className="text-xl font-extrabold text-yellow-600">{tickets.filter(t=>t.status==='in_progress').length}</p>
          <p className="text-xs text-gray-500">En progreso</p>
        </div>
        <div className="bg-green-50 rounded-2xl p-3 text-center border border-green-100">
          <p className="text-xl font-extrabold text-green-600">{tickets.filter(t=>t.status==='resolved').length}</p>
          <p className="text-xs text-gray-500">Resueltos</p>
        </div>
      </div>

      <div className="space-y-3">
        {tickets.map(t => {
          const cfg = STATUS_CFG[t.status];
          return (
            <Card key={t.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-gray-400">{t.id}</span>
                    <Badge color={cfg.color}>{cfg.label}</Badge>
                    <span className={cn('text-[10px] font-bold px-1.5 py-0.5 rounded-full', PRIORITY_COLORS[t.priority])}>
                      {t.priority.toUpperCase()}
                    </span>
                  </div>
                  <p className="font-bold text-gray-900 text-sm">{t.subject}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{t.user} · {t.email}</p>
                  <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1"><Calendar size={10} /> {t.created}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setDetail(t.id)} className="p-2 text-gray-400 hover:text-[#2563EB] rounded-xl hover:bg-blue-50"><Eye size={15} /></button>
                  {t.status !== 'resolved' && (
                    <button onClick={() => advance(t.id)}
                      className="text-xs font-bold text-white bg-[#2563EB] px-3 py-2 rounded-xl hover:bg-[#1D4ED8]">
                      {t.status === 'open' ? 'Tomar' : 'Resolver'}
                    </button>
                  )}
                  {t.status === 'resolved' && <Badge color="green">✓ Cerrado</Badge>}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal isOpen={!!detail} onClose={() => setDetail(null)} title={`Ticket ${detail}`} size="sm">
        {detailTicket && (
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Badge color={STATUS_CFG[detailTicket.status].color}>{STATUS_CFG[detailTicket.status].label}</Badge>
              <span className={cn('text-xs font-bold px-2 py-0.5 rounded-full', PRIORITY_COLORS[detailTicket.priority])}>{detailTicket.priority}</span>
            </div>
            <div className="bg-gray-50 rounded-2xl p-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Usuario</span><span className="font-semibold">{detailTicket.user}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Email</span><span className="font-semibold text-xs">{detailTicket.email}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Creado</span><span>{detailTicket.created}</span></div>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-800 mb-1">Descripción</p>
              <p className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3">{detailTicket.detail}</p>
            </div>
            {detailTicket.status !== 'resolved' && (
              <Button variant="primary" size="full" onClick={() => { advance(detailTicket.id); setDetail(null); }} className="rounded-xl">
                {detailTicket.status === 'open' ? 'Tomar ticket' : 'Marcar como resuelto'}
              </Button>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
