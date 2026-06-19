import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Lock, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../stores/appStore';
import { Button, Modal, Badge, Input, Textarea } from '../../components/ui';
import { cn } from '../../utils';
import type { Reservation, BlockedSlot } from '../../types';

const DAYS = ['LUN','MAR','MIE','JUE','VIE','SAB','DOM'];
const HOURS = Array.from({ length: 13 }, (_, i) => 8 + i);

const STATUS_COLORS: Record<string, string> = {
  confirmed: 'bg-blue-600 text-white',
  checkin: 'bg-purple-500 text-white',
  completed: 'bg-green-500 text-white',
  pending: 'bg-yellow-400 text-white',
  cancelled: 'bg-gray-300 text-gray-600',
};

function getWeekDates(offset: number): Date[] {
  const today = new Date();
  const monday = new Date(today);
  const dayOfWeek = today.getDay();
  const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  monday.setDate(today.getDate() + diff + offset * 7);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

const CalendarPage: React.FC = () => {
  const { getMyBusiness, getBusinessReservations, addBlockedSlot, removeBlockedSlot } = useStore();
  const business = getMyBusiness();
  const [weekOffset, setWeekOffset] = useState(0);
  const [selected, setSelected] = useState<Reservation | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<BlockedSlot | null>(null);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [blockDate, setBlockDate] = useState('');
  const [blockTime, setBlockTime] = useState('08:00');
  const [blockReason, setBlockReason] = useState('');

  const reservations = business ? getBusinessReservations(business.id) : [];
  const weekDates = useMemo(() => getWeekDates(weekOffset), [weekOffset]);

  if (!business) return null;

  const rangeLabel = `${weekDates[0].getDate()} - ${weekDates[6].getDate()} de ${weekDates[0].toLocaleDateString('es-PE', { month: 'long', year: 'numeric' })}`;

  const getReservationsForSlot = (date: Date, hour: number) => {
    const dateStr = date.toISOString().split('T')[0];
    return reservations.filter(r => {
      if (r.date !== dateStr || r.status === 'cancelled') return false;
      const [h] = r.time.split(':').map(Number);
      return h === hour;
    });
  };

  const getBlockedForSlot = (date: Date, hour: number) => {
    const dateStr = date.toISOString().split('T')[0];
    return (business.blockedSlots ?? []).filter(b => {
      if (b.date !== dateStr) return false;
      const [h] = b.time.split(':').map(Number);
      return h === hour;
    });
  };

  const openBlockModal = (date?: Date) => {
    setBlockDate(date ? date.toISOString().split('T')[0] : weekDates[0].toISOString().split('T')[0]);
    setBlockTime('08:00');
    setBlockReason('');
    setBlockModalOpen(true);
  };

  const handleAddBlock = () => {
    if (!blockDate || !blockTime) { toast.error('Selecciona fecha y hora'); return; }
    addBlockedSlot(business.id, { date: blockDate, time: blockTime, reason: blockReason || 'Horario bloqueado' });
    toast.success('Horario bloqueado');
    setBlockModalOpen(false);
  };

  const handleRemoveBlock = (id: string) => {
    removeBlockedSlot(business.id, id);
    toast.success('Bloqueo eliminado');
    setSelectedBlock(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Calendario de Citas</h1>
          <p className="text-sm text-gray-500 mt-1">Gestiona tus reservas y disponibilidad para esta semana.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-gray-100 rounded-xl p-1 flex gap-1">
            {['Dia','Semana','Mes'].map(v => (
              <button key={v} onClick={() => v !== 'Semana' && toast.info('Vista próximamente disponible')}
                className={cn('px-3 py-1.5 rounded-lg text-xs font-bold', v === 'Semana' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500')}>{v}</button>
            ))}
          </div>
          <Button variant="primary" size="sm" className="rounded-xl gap-1.5" onClick={() => openBlockModal()}><Plus size={14} /> Bloquear Horario</Button>
        </div>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="font-bold text-gray-900">{rangeLabel}</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={() => setWeekOffset(w => w - 1)} className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50"><ChevronLeft size={15} /></button>
          <button onClick={() => setWeekOffset(0)} className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50">Hoy</button>
          <button onClick={() => setWeekOffset(w => w + 1)} className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50"><ChevronRight size={15} /></button>
          <div className="flex items-center gap-3 ml-3 text-xs text-gray-500 flex-wrap">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-blue-600 rounded-full" /> Confirmado</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-purple-500 rounded-full" /> En Progreso</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-green-500 rounded-full" /> Finalizado</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-gray-400 rounded-full" /> Bloqueado</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
        <div className="grid grid-cols-8 min-w-[800px]">
          <div className="border-b border-r border-gray-100 p-2" />
          {weekDates.map((d, i) => {
            const isToday = d.toDateString() === new Date().toDateString();
            return (
              <div key={i} className={cn('border-b border-r border-gray-100 p-2 text-center', isToday && 'bg-blue-50')}>
                <p className="text-xs font-bold text-gray-400">{DAYS[i]}</p>
                <p className={cn('text-lg font-extrabold', isToday ? 'text-blue-600' : 'text-gray-800')}>{d.getDate()}</p>
              </div>
            );
          })}

          {HOURS.map(hour => (
            <React.Fragment key={hour}>
              <div className="border-b border-r border-gray-100 p-2 text-xs text-gray-400 font-semibold text-right">
                {String(hour).padStart(2,'0')}:00
              </div>
              {weekDates.map((d, i) => {
                const slotRes = getReservationsForSlot(d, hour);
                const slotBlocks = getBlockedForSlot(d, hour);
                return (
                  <div key={i} className="border-b border-r border-gray-100 p-1 min-h-[56px] relative group">
                    {slotRes.map(res => {
                      const { users, businesses } = useStore.getState();
                      const customer = users.find(u => u.id === res.customerId);
                      const biz = businesses.find(b => b.id === res.businessId);
                      const service = biz?.services.find(s => s.id === res.serviceId);
                      return (
                        <button key={res.id} onClick={() => setSelected(res)}
                          className={cn('w-full text-left p-1.5 rounded-lg text-[10px] font-semibold mb-1', STATUS_COLORS[res.status] || 'bg-gray-200')}>
                          <p className="truncate">{customer?.name}</p>
                          <p className="opacity-80 truncate">{service?.name}</p>
                          <p className="opacity-70">{res.time}</p>
                        </button>
                      );
                    })}
                    {slotBlocks.map(block => (
                      <button key={block.id} onClick={() => setSelectedBlock(block)}
                        className="w-full text-left p-1.5 rounded-lg text-[10px] font-semibold mb-1 bg-gray-300 text-gray-600 flex items-center gap-1">
                        <Lock size={10} /> <span className="truncate">Bloqueado</span>
                      </button>
                    ))}
                    {slotRes.length === 0 && slotBlocks.length === 0 && (
                      <button onClick={() => openBlockModal(d)}
                        className="absolute inset-0 opacity-0 group-hover:opacity-100 flex items-center justify-center text-gray-300 hover:text-blue-500 transition-opacity">
                        <Plus size={14} />
                      </button>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Reservation detail modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} size="sm">
        <div className="p-8 text-center">
          {!selected ? (
            <>
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-3 text-gray-300 text-xl">D</div>
              <p className="text-sm text-gray-500">Selecciona una cita para ver los detalles</p>
            </>
          ) : (() => {
            const { users, businesses } = useStore.getState();
            const customer = users.find(u => u.id === selected.customerId);
            const biz = businesses.find(b => b.id === selected.businessId);
            const service = biz?.services.find(s => s.id === selected.serviceId);
            return (
              <div className="text-left">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-extrabold text-gray-900">Detalle de la Cita</h3>
                  <button onClick={() => setSelected(null)} className="p-1 rounded-lg hover:bg-gray-100"><X size={16} /></button>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">Cliente</span><span className="font-bold">{customer?.name}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Servicio</span><span>{service?.name}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Hora</span><span>{selected.time}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Monto</span><span className="font-bold text-blue-600">S/ {selected.totalAmount.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Estado</span><Badge color="blue">{selected.status}</Badge></div>
                </div>
              </div>
            );
          })()}
        </div>
      </Modal>

      {/* Blocked slot detail modal */}
      <Modal isOpen={!!selectedBlock} onClose={() => setSelectedBlock(null)} title="Horario bloqueado" size="sm">
        {selectedBlock && (
          <div className="p-6 space-y-3">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Fecha</span><span className="font-bold">{selectedBlock.date}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Hora</span><span className="font-bold">{selectedBlock.time}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Motivo</span><span>{selectedBlock.reason}</span></div>
            </div>
            <Button variant="danger" size="full" onClick={() => handleRemoveBlock(selectedBlock.id)} className="rounded-xl gap-1.5">
              <Trash2 size={14} /> Eliminar bloqueo
            </Button>
          </div>
        )}
      </Modal>

      {/* Add blocked slot modal */}
      <Modal isOpen={blockModalOpen} onClose={() => setBlockModalOpen(false)} title="Bloquear Horario" size="sm">
        <div className="p-6 space-y-4">
          <Input label="Fecha" type="date" value={blockDate} onChange={e => setBlockDate(e.target.value)} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Hora</label>
            <select value={blockTime} onChange={e => setBlockTime(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/30">
              {HOURS.map(h => <option key={h} value={`${String(h).padStart(2,'0')}:00`}>{String(h).padStart(2,'0')}:00</option>)}
            </select>
          </div>
          <Textarea label="Motivo (opcional)" placeholder="Ej. Mantenimiento, personal de vacaciones..." rows={2} value={blockReason} onChange={e => setBlockReason(e.target.value)} />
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
