import React, { useState } from 'react';
import { Tag, Trash2, ChevronRight, Lock, Plus, History, BarChart2 } from 'lucide-react';
import { ow } from '../../utils/ow';
import { useStore } from '../../stores/appStore';
import { Button, Input, Textarea, Badge, Card, Modal, EmptyState } from '../../components/ui';
import { cn, handleImgError } from '../../utils';
import type { Promotion } from '../../types';

const DAYS = ['L','M','X','J','V','S','D'];

const PromotionsPage: React.FC = () => {
  const { getMyBusiness, updateBusiness } = useStore();
  const business = getMyBusiness();

  const [title, setTitle] = useState('Lavado VIP Express');
  const [description, setDescription] = useState('');
  const [selectedDays, setSelectedDays] = useState<string[]>(['L','M','X','J','V']);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('14:00');
  const [valueLabel, setValueLabel] = useState('-15%');
  const [coupons, setCoupons] = useState(50);
  const [historyOpen, setHistoryOpen] = useState(false);

  if (!business) return null;

  const isMax = business.membership === 'max';

  const toggleDay = (d: string) => setSelectedDays(s => s.includes(d) ? s.filter(x => x !== d) : [...s, d]);

  const handlePublish = () => {
    if (!title.trim()) { ow.error('Ingresa un título'); return; }
    const type: Promotion['type'] = valueLabel.includes('%') ? 'percentage' : 'fixed';
    const discountAmount = parseFloat(valueLabel.replace(/[^\d.]/g, '')) || 0;
    const newPromo: Promotion = {
      id: `p${Date.now()}`, title, description, value: valueLabel, type, discountAmount,
      days: selectedDays, startTime, endTime, couponsAvailable: coupons, usedCount: 0,
      status: 'active', validUntil: '2099-12-31',
    };
    updateBusiness(business.id, { promotions: [...business.promotions, newPromo] });
    ow.success('¡Promoción publicada!');
    setTitle(''); setDescription('');
  };

  const handleDraft = () => {
    if (!title.trim()) { ow.error('Ingresa un título'); return; }
    const type: Promotion['type'] = valueLabel.includes('%') ? 'percentage' : 'fixed';
    const discountAmount = parseFloat(valueLabel.replace(/[^\d.]/g, '')) || 0;
    const newPromo: Promotion = {
      id: `p${Date.now()}`, title, description, value: valueLabel, type, discountAmount,
      days: selectedDays, startTime, endTime, couponsAvailable: coupons, usedCount: 0,
      status: 'scheduled', validUntil: '2099-12-31',
    };
    updateBusiness(business.id, { promotions: [...business.promotions, newPromo] });
    ow.success('Borrador guardado');
    setTitle(''); setDescription('');
  };

  const deletePromo = (id: string) => {
    updateBusiness(business.id, { promotions: business.promotions.filter(p => p.id !== id) });
    ow.success('Promoción eliminada');
  };

  const STATUS_LABELS: Record<string, { label: string; color: 'green' | 'gray' | 'blue' }> = {
    active: { label: 'Activa', color: 'green' },
    scheduled: { label: 'Programada', color: 'blue' },
    finished: { label: 'Finalizada', color: 'gray' },
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Promociones y Ofertas</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Configura descuentos exclusivos para atraer a más clientes. Tus promociones se destacarán directamente en el mapa del usuario.</p>
        </div>
        <Badge color={isMax ? 'purple' : 'gray'} className="flex items-center gap-1 px-3 py-1.5">
          👑 Plan {business.membership.toUpperCase()}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: create form */}
        <div className="lg:col-span-2 space-y-5">
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-[#EFF6FF] rounded-xl flex items-center justify-center"><Plus size={16} className="text-[#2563EB]" /></div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">Crear Nueva Promoción</h3>
                <p className="text-xs text-gray-400 dark:text-gray-500">Define los detalles de tu oferta exclusiva</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Input label="Título de la Promoción" value={title} onChange={e => setTitle(e.target.value)} placeholder="Lavado VIP Express" />
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Días de Validez</label>
                <div className="flex gap-1.5">
                  {DAYS.map(d => (
                    <button key={d} onClick={() => toggleDay(d)}
                      className={cn('w-9 h-9 rounded-xl text-xs font-bold border-2 transition-all',
                        selectedDays.includes(d) ? 'bg-[#2563EB] border-[#2563EB] text-white' : 'border-gray-200 dark:border-white/15 text-gray-400 dark:text-gray-500')}>
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <Textarea label="Descripción Corta" placeholder="Describe qué incluye la oferta..." rows={3} value={description} onChange={e => setDescription(e.target.value)} />
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Horario de la Oferta</label>
                <div className="flex items-center gap-2">
                  <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="border border-gray-200 dark:border-white/15 rounded-xl px-3 py-2.5 text-sm flex-1" />
                  <span className="text-gray-400 dark:text-gray-500">a</span>
                  <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="border border-gray-200 dark:border-white/15 rounded-xl px-3 py-2.5 text-sm flex-1" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Valor / Etiqueta" value={valueLabel} onChange={e => setValueLabel(e.target.value)} placeholder="-15%" />
                <Input label="Cupones Disponibles" type="number" value={coupons} onChange={e => setCoupons(+e.target.value)} />
              </div>
            </div>

            <div className="mt-4 bg-[#EFF6FF] rounded-xl p-3 text-xs text-[#2563EB] flex items-start gap-2">
              <span>ℹ️</span>
              <p>Las promociones en horarios de baja demanda (mañanas de lunes a jueves) suelen tener un 40% más de efectividad.</p>
            </div>

            <div className="flex gap-3 mt-4">
              <Button variant="outline" onClick={handleDraft} className="flex-1 rounded-xl">Guardar Borrador</Button>
              <Button variant="primary" onClick={handlePublish} className="flex-1 rounded-xl">Publicar Promoción</Button>
            </div>
          </Card>

          {/* Active promotions */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2"><Tag size={16} className="text-[#2563EB]" /> Tus Promociones Activas</h3>
              <button onClick={() => setHistoryOpen(true)} className="text-sm text-[#2563EB] font-semibold">Ver Historial</button>
            </div>
            {business.promotions.length === 0 ? (
              <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-6">Sin promociones activas.</p>
            ) : (
              <div className="space-y-2">
                {business.promotions.map(promo => {
                  const cfg = STATUS_LABELS[promo.status];
                  return (
                    <Card key={promo.id} className="p-3 flex items-center gap-3">
                      <div className="w-12 h-12 bg-[#EFF6FF] rounded-xl flex items-center justify-center font-extrabold text-[#2563EB] text-sm shrink-0">
                        {promo.value}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-gray-900 dark:text-white text-sm">{promo.title}</p>
                          <Badge color={cfg.color}>{cfg.label}</Badge>
                        </div>
                        <p className="text-xs text-gray-400 dark:text-gray-500">
                          {promo.status === 'active' && `Vence en 12 días · ${promo.usedCount} canjes`}
                          {promo.status === 'scheduled' && `Empieza el lunes · ${promo.usedCount} canjes`}
                          {promo.status === 'finished' && `Expiró ayer · ${promo.usedCount} canjes`}
                        </p>
                      </div>
                      <button onClick={() => deletePromo(promo.id)} className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-red-500 rounded-lg hover:bg-red-50 hover:dark:bg-red-500/10">
                        <Trash2 size={15} />
                      </button>
                      <ChevronRight size={16} className="text-gray-300" />
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: preview */}
        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm">Vista Previa del Cliente</h3>
              <Badge color="green">En vivo</Badge>
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500 mb-3">Así es como los clientes verán tu oferta en el mapa</p>

            {/* Phone mockup */}
            <div className="bg-gray-900 rounded-2xl p-2">
              <div className="bg-gray-100 dark:bg-white/10 rounded-xl overflow-hidden relative h-64">
                <img onError={handleImgError} src="https://images.unsplash.com/photo-1531968455001-5c5272a41129?w=400" alt="" className="w-full h-full object-cover opacity-70" />
                <div className="absolute top-3 right-3 bg-[#2563EB] text-white text-xs font-bold px-2 py-1 rounded-full">
                  {valueLabel || '-15%'}
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-white dark:bg-[#0F172A] rounded-t-2xl p-3">
                  <Badge color="orange" className="mb-1">PROMOCIÓN ESPECIAL</Badge>
                  <p className="font-bold text-gray-900 dark:text-white text-sm">{title || 'Lavado VIP Express'}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">★★★★★ (48 reseñas)</p>
                  <button className="w-full mt-2 bg-[#2563EB] text-white text-xs font-bold py-2 rounded-full pointer-events-none">Reservar Ahora</button>
                </div>
              </div>
            </div>
            <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-2 text-center">
              * El marcador se mostrará en un radio de 5km alrededor de tu local: <strong>{business.address}</strong>
            </p>
          </Card>

          <Card className="p-4 bg-[#EFF6FF] border-[#BFDBFE]">
            <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-1.5 flex items-center gap-1.5"><BarChart2 size={14} className="text-[#2563EB]" /> Consejo de Rendimiento</h3>
            <p className="text-xs text-gray-600 dark:text-gray-400">Tu promoción actual tiene un potencial de alcance de <strong>2,400 usuarios</strong> cercanos en las próximas 24 horas. ¡Asegúrate de tener personal suficiente!</p>
          </Card>

          {!isMax && (
            <Card className="p-4 text-center">
              <Lock size={20} className="text-gray-300 mx-auto mb-2" />
              <p className="text-xs text-gray-500 dark:text-gray-400">Promociones destacadas ilimitadas disponibles en <strong>Plan Max</strong>.</p>
            </Card>
          )}
        </div>
      </div>

      {/* History modal */}
      <Modal isOpen={historyOpen} onClose={() => setHistoryOpen(false)} title="Historial de promociones" size="sm">
        <div className="p-6">
          {(() => {
            const finished = business.promotions.filter(p => p.status === 'finished');
            if (finished.length === 0) {
              return <EmptyState icon={<History size={24} />} title="Sin historial" desc="Aún no tienes promociones finalizadas." />;
            }
            return (
              <div className="space-y-2">
                {finished.map(promo => (
                  <div key={promo.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-white/5 rounded-xl">
                    <div className="w-10 h-10 bg-white dark:bg-[#0F172A] rounded-xl flex items-center justify-center font-extrabold text-gray-400 dark:text-gray-500 text-xs shrink-0">{promo.value}</div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-900 dark:text-white text-sm">{promo.title}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{promo.usedCount} canjes totales</p>
                    </div>
                    <Badge color="gray">Finalizada</Badge>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </Modal>
    </div>
  );
};

export default PromotionsPage;
