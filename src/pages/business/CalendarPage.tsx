import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Lock, Trash2, User, Clock, CreditCard } from 'lucide-react';
import { ow } from '../../utils/ow';
import { useStore } from '../../stores/appStore';
import { Button, Modal, Badge, Input, Textarea } from '../../components/ui';
import { cn, formatDateLabel, formatCurrency } from '../../utils';
import type { Reservation, BlockedSlot } from '../../types';

const DAYS   = ['LUN','MAR','MIÉ','JUE','VIE','SÁB','DOM'];
const HOURS  = Array.from({ length: 13 }, (_, i) => 8 + i);

const STATUS_CFG: Record<string, { label: string; color: string }> = {
  confirmed: { label: 'Confirmado',  color: 'bg-blue-600 text-white' },
  checkin:   { label: 'En progreso', color: 'bg-purple-500 text-white' },
  completed: { label: 'Completado',  color: 'bg-green-500 text-white' },
  pending:   { label: 'Pendiente',   color: 'bg-yellow-400 text-white' },
  cancelled: { label: 'Cancelado',   color: 'bg-gray-300 text-gray-600 dark:text-gray-400' },
};

function getWeekDates(baseDate: Date): Date[] {
  const monday = new Date(baseDate);
  const dayOfWeek = baseDate.getDay();
  const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  monday.setDate(baseDate.getDate() + diff);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

function getMonthDates(baseDate: Date): Date[] {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const dates = [];
  for (let d = 1; d <= lastDay.getDate(); d++) {
    dates.push(new Date(year, month, d));
  }
  return dates;
}

function dateStr(d: Date): string {
  return d.toISOString().split('T')[0];
}

const CalendarPage: React.FC = () => {
  const store = useStore();
  const { getMyBusiness, getBusinessReservations, addBlockedSlot, removeBlockedSlot } = store;
  const business     = getMyBusiness();
  const allUsers     = useStore(s => s.users);

  const [baseDate, setBaseDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'Día' | 'Semana' | 'Mes'>('Semana');
  const [selected, setSelected] = useState<Reservation | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<BlockedSlot | null>(null);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [blockDate, setBlockDate] = useState('');
  const [blockTime, setBlockTime] = useState('08:00');
  const [blockReason, setBlockReason] = useState('');

  const reservations = business ? getBusinessReservations(business.id) : [];
  
  const currentDates = useMemo(() => {
    if (viewMode === 'Día') return [baseDate];
    if (viewMode === 'Semana') return getWeekDates(baseDate);
    return getMonthDates(baseDate);
  }, [baseDate, viewMode]);

  if (!business) return null;

  const rangeLabel = viewMode === 'Día' 
    ? `${baseDate.getDate()} de ${baseDate.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' })}`
    : viewMode === 'Semana'
    ? `${currentDates[0].getDate()} – ${currentDates[6].getDate()} de ${currentDates[0].toLocaleDateString('es-PE', { month: 'long', year: 'numeric' })}`
    : `${baseDate.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' })}`;

  const handlePrev = () => {
    const d = new Date(baseDate);
    if (viewMode === 'Día') d.setDate(d.getDate() - 1);
    else if (viewMode === 'Semana') d.setDate(d.getDate() - 7);
    else d.setMonth(d.getMonth() - 1);
    setBaseDate(d);
  };

  const handleNext = () => {
    const d = new Date(baseDate);
    if (viewMode === 'Día') d.setDate(d.getDate() + 1);
    else if (viewMode === 'Semana') d.setDate(d.getDate() + 7);
    else d.setMonth(d.getMonth() + 1);
    setBaseDate(d);
  };

  const activeReservationsForDate = (d: Date) =>
    reservations.filter(r => r.date === dateStr(d) && r.status !== 'cancelled');

  const getSlotRes = (d: Date, hour: number) =>
    reservations.filter(r => {
      if (r.date !== dateStr(d) || r.status === 'cancelled') return false;
      const [h] = r.time.split(':').map(Number);
      return h === hour;
    });

  const getSlotBlocks = (d: Date, hour: number) =>
    (business.blockedSlots ?? []).filter(b => {
      if (b.date !== dateStr(d)) return false;
      const [h] = b.time.split(':').map(Number);
      return h === hour;
    });

  const openBlockModal = (d?: Date, hour?: number) => {
    setBlockDate(d ? dateStr(d) : dateStr(baseDate));
    setBlockTime(hour != null ? `${String(hour).padStart(2,'0')}:00` : '08:00');
    setBlockReason('');
    setBlockModalOpen(true);
  };

  const handleAddBlock = () => {
    if (!blockDate || !blockTime) { ow.error('Selecciona fecha y hora'); return; }
    addBlockedSlot(business.id, { date: blockDate, time: blockTime, reason: blockReason || 'Horario bloqueado' });
    ow.success('Horario bloqueado');
    setBlockModalOpen(false);
  };

  const handleRemoveBlock = (id: string) => {
    removeBlockedSlot(business.id, id);
    ow.success('Bloqueo eliminado');
    setSelectedBlock(null);
  };

  // Lookup for selected reservation detail
  const selCustomer = selected ? allUsers.find(u => u.id === selected.customerId) : null;
  const selService  = selected ? business.services.find(s => s.id === selected.serviceId) : null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Calendario de Citas</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Gestiona tus reservas y disponibilidad para esta semana.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-gray-100 dark:bg-white/10 rounded-xl p-1 flex gap-1">
            {(['Día', 'Semana', 'Mes'] as const).map(v => (
              <button key={v} onClick={() => setViewMode(v)}
                className={cn('px-3 py-1.5 rounded-lg text-xs font-bold', viewMode === v ? 'bg-white dark:bg-[#0F172A] shadow-sm dark:shadow-none text-blue-600' : 'text-gray-500 dark:text-gray-400 hover:bg-white/50')}>
                {v}
              </button>
            ))}
          </div>
          <Button variant="primary" size="sm" className="rounded-xl gap-1.5" onClick={() => openBlockModal()}>
            <Plus size={14} /> Bloquear Horario
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="font-bold text-gray-900 dark:text-white">{rangeLabel}</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={handlePrev} className="w-8 h-8 rounded-lg border border-gray-200 dark:border-white/15 flex items-center justify-center hover:bg-gray-50 hover:dark:bg-white/5">
            <ChevronLeft size={15} />
          </button>
          <button onClick={() => setBaseDate(new Date())} className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/15 text-xs font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-50 hover:dark:bg-white/5">
            Hoy
          </button>
          <button onClick={handleNext} className="w-8 h-8 rounded-lg border border-gray-200 dark:border-white/15 flex items-center justify-center hover:bg-gray-50 hover:dark:bg-white/5">
            <ChevronRight size={15} />
          </button>
          {/* Leyenda */}
          <div className="flex items-center gap-3 ml-3 text-xs text-gray-500 dark:text-gray-400 flex-wrap">
            {[
              { color: 'bg-blue-600',   label: 'Confirmado'  },
              { color: 'bg-purple-500', label: 'En progreso' },
              { color: 'bg-green-500',  label: 'Completado'  },
              { color: 'bg-gray-400',   label: 'Bloqueado'   },
            ].map(l => (
              <span key={l.label} className="flex items-center gap-1.5">
                <span className={cn('w-2.5 h-2.5 rounded-full', l.color)} /> {l.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {viewMode === 'Mes' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {currentDates.map((d, i) => {
            const count = activeReservationsForDate(d).length;
            const resList = activeReservationsForDate(d);
            const isToday = d.toDateString() === new Date().toDateString();
            
            return (
              <div key={i} className={cn("bg-white dark:bg-[#0F172A] border rounded-2xl p-4 shadow-sm dark:shadow-none", isToday ? "border-blue-300 ring-1 ring-blue-300" : "border-gray-100 dark:border-white/10")}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={cn("text-xl font-black", isToday ? "text-blue-600" : "text-gray-900 dark:text-white")}>{d.getDate()}</span>
                    <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase">{DAYS[d.getDay() === 0 ? 6 : d.getDay() - 1]}</span>
                  </div>
                  {count > 0 && <Badge color={isToday ? "blue" : "gray"}>{count} Citas</Badge>}
                </div>
                {count === 0 ? (
                  <div className="text-center py-6 text-gray-300 text-xs font-medium">Libre</div>
                ) : (
                  <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
                    {resList.map(res => {
                       const customer = allUsers.find(u => u.id === res.customerId);
                       const cfg = STATUS_CFG[res.status] ?? STATUS_CFG.pending;
                       return (
                         <button key={res.id} onClick={() => setSelected(res)}
                           className={cn('w-full text-left p-2 rounded-xl text-xs font-semibold flex flex-col gap-0.5 shadow-sm dark:shadow-none', cfg.color)}>
                           <div className="flex justify-between items-center">
                             <span className="truncate">{customer?.name ?? 'Cliente'}</span>
                             <span className="opacity-80 font-bold">{res.time}</span>
                           </div>
                         </button>
                       );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#0F172A] rounded-2xl shadow-sm dark:shadow-none border border-gray-100 dark:border-white/10 overflow-x-auto">
          <div className={cn("grid min-w-[600px]", viewMode === 'Día' ? "grid-cols-2" : "grid-cols-8")}>
            {/* Column headers */}
            <div className="border-b border-r border-gray-100 dark:border-white/10 p-2 bg-gray-50/50" />
            {currentDates.map((d, i) => {
              const isToday = d.toDateString() === new Date().toDateString();
              const count   = activeReservationsForDate(d).length;
              return (
                <div key={i} className={cn('border-b border-r border-gray-100 dark:border-white/10 p-3 text-center', isToday ? 'bg-blue-50/50' : 'bg-gray-50/50')}>
                  <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">{DAYS[d.getDay() === 0 ? 6 : d.getDay() - 1]}</p>
                  <p className={cn('text-xl font-black mt-0.5', isToday ? 'text-[#2563EB]' : 'text-gray-900 dark:text-white')}>{d.getDate()}</p>
                  {count > 0 && (
                    <span className={cn('inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full mt-1.5 shadow-sm dark:shadow-none',
                      isToday ? 'bg-[#2563EB] text-white' : 'bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/15 text-gray-700 dark:text-gray-300')}>
                      {count} cita{count !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              );
            })}

            {/* Time rows */}
            {HOURS.map(hour => (
              <React.Fragment key={hour}>
                <div className="border-b border-r border-gray-100 dark:border-white/10 p-2 text-xs text-gray-400 dark:text-gray-500 font-bold text-right pr-3 flex items-start justify-end pt-3">
                  {String(hour).padStart(2,'0')}:00
                </div>
                {currentDates.map((d, i) => {
                  const slotRes    = getSlotRes(d, hour);
                  const slotBlocks = getSlotBlocks(d, hour);
                  return (
                    <div key={i} className="border-b border-r border-gray-100 dark:border-white/10 p-1.5 min-h-[80px] relative group hover:bg-gray-50/30 transition-colors">
                      {slotRes.map(res => {
                        const customer = allUsers.find(u => u.id === res.customerId);
                        const svc      = business.services.find(s => s.id === res.serviceId);
                        const cfg      = STATUS_CFG[res.status] ?? STATUS_CFG.pending;
                        return (
                          <button key={res.id} onClick={() => setSelected(res)}
                            className={cn('w-full text-left p-2 rounded-xl text-xs font-semibold mb-1.5 shadow-sm dark:shadow-none transition-transform hover:scale-[1.02]', cfg.color)}>
                            <p className="font-extrabold truncate">{customer?.name ?? 'Cliente'}</p>
                            <p className="opacity-90 truncate text-[10px]">{svc?.name}</p>
                            <p className="opacity-80 font-bold mt-1">{res.time}</p>
                          </button>
                        );
                      })}
                      {slotBlocks.map(block => (
                        <button key={block.id} onClick={() => setSelectedBlock(block)}
                          className="w-full text-left p-2 rounded-xl text-[10px] font-bold mb-1.5 bg-gray-200 text-gray-700 dark:text-gray-300 flex items-center gap-1.5 shadow-sm dark:shadow-none hover:bg-gray-300 transition-colors">
                          <Lock size={12} className="shrink-0"/> <span className="truncate">{block.reason || 'Bloqueado'}</span>
                        </button>
                      ))}
                      {slotRes.length === 0 && slotBlocks.length === 0 && (
                        <button onClick={() => openBlockModal(d, hour)}
                          className="absolute inset-0 opacity-0 group-hover:opacity-100 flex items-center justify-center text-[#2563EB] hover:bg-blue-50/50 transition-all rounded-lg m-1 border-2 border-dashed border-[#2563EB]/30">
                          <Plus size={18} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* ── RESERVATION DETAIL MODAL ───────────────────────────────────────── */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} size="sm">
        {selected && (
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-gray-900 dark:text-white">Detalle de la Cita</h3>
              <button onClick={() => setSelected(null)} className="p-1 rounded-lg hover:bg-gray-100 hover:dark:bg-white/10">
                <X size={16} />
              </button>
            </div>

            {/* Customer chip */}
            <div className="flex items-center gap-3 bg-gray-50 dark:bg-white/5 rounded-xl p-3 mb-4">
              <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center font-extrabold text-blue-700 shrink-0">
                {selCustomer?.name?.charAt(0) ?? 'C'}
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white text-sm">{selCustomer?.name ?? 'Cliente'}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{selCustomer?.email}</p>
              </div>
              <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 capitalize">
                {selCustomer?.membership ?? 'free'}
              </span>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-1.5"><User size={13} /> Servicio</span>
                <span className="font-semibold">{selService?.name ?? '—'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-1.5"><Clock size={13} /> Hora</span>
                <span>{selected.time} · {selService?.duration ?? '—'} min</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-gray-400">Fecha</span>
                <span>{formatDateLabel(selected.date)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-1.5"><CreditCard size={13} /> Monto</span>
                <span className="font-extrabold text-[#2563EB]">{formatCurrency(selected.totalAmount)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-gray-400">Estado</span>
                <Badge color={selected.status === 'confirmed' ? 'blue' : selected.status === 'completed' ? 'green' : selected.status === 'checkin' ? 'purple' : selected.status === 'cancelled' ? 'red' : 'gray'}>
                  {STATUS_CFG[selected.status]?.label ?? selected.status}
                </Badge>
              </div>
              {selected.paymentMethod && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 dark:text-gray-400">Pago</span>
                  <span className="capitalize font-semibold text-gray-700 dark:text-gray-300">
                    {selected.paymentMethod === 'cash' ? 'Efectivo' : selected.paymentMethod === 'card' ? `Tarjeta •••• ${selected.paymentReference ?? ''}` : selected.paymentMethod === 'yape' ? `Yape · Op. ${selected.paymentReference ?? ''}` : `Plin · Op. ${selected.paymentReference ?? ''}`}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* ── BLOCKED SLOT DETAIL MODAL ──────────────────────────────────────── */}
      <Modal isOpen={!!selectedBlock} onClose={() => setSelectedBlock(null)} title="Horario bloqueado" size="sm">
        {selectedBlock && (
          <div className="p-6 space-y-3">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Fecha</span><span className="font-bold">{formatDateLabel(selectedBlock.date)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Hora</span><span className="font-bold">{selectedBlock.time}</span></div>
              <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Motivo</span><span>{selectedBlock.reason}</span></div>
            </div>
            <Button variant="danger" size="full" onClick={() => handleRemoveBlock(selectedBlock.id)} className="rounded-xl gap-1.5">
              <Trash2 size={14} /> Eliminar bloqueo
            </Button>
          </div>
        )}
      </Modal>

      {/* ── ADD BLOCKED SLOT MODAL ─────────────────────────────────────────── */}
      <Modal isOpen={blockModalOpen} onClose={() => setBlockModalOpen(false)} title="Bloquear Horario" size="sm">
        <div className="p-6 space-y-4">
          <Input label="Fecha" type="date" value={blockDate} onChange={e => setBlockDate(e.target.value)} />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Hora de inicio</label>
            <select value={blockTime} onChange={e => setBlockTime(e.target.value)}
              className="w-full bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/15 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/30">
              {HOURS.map(h => (
                <option key={h} value={`${String(h).padStart(2,'0')}:00`}>
                  {String(h).padStart(2,'0')}:00
                </option>
              ))}
            </select>
          </div>
          <Textarea label="Motivo (opcional)" placeholder="Ej. Mantenimiento, personal de vacaciones…"
            rows={2} value={blockReason} onChange={e => setBlockReason(e.target.value)} />
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setBlockModalOpen(false)} className="flex-1 rounded-xl">Cancelar</Button>
            <Button variant="primary" onClick={handleAddBlock} className="flex-1 rounded-xl">Bloquear</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CalendarPage;
