import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Clock, CheckCircle, CreditCard, Banknote, Smartphone, CheckCircle2, Car, Info, MapPin, Shield, Star } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../stores/appStore';
import { formatCurrency, generateTimeSlots, cn } from '../../utils';
import { Button, Stepper, Input } from '../../components/ui';
import type { Reservation } from '../../types';

const STEPS = ['Servicio', 'Fecha', 'Pago', 'Confirmar'];

const ReservationFlowPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { getBusiness, getCurrentUser, addReservation, reservations, getCommissionRate } = useStore();
  const business = getBusiness(id!);
  const user = getCurrentUser();

  const preselectedServiceId = searchParams.get('service');
  const [step, setStep] = useState(0);
  const [selectedServiceId, setSelectedServiceId] = useState(preselectedServiceId || '');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'app'>('cash');

  if (!business || !user) return null;

  const activeServices = business.services.filter(s => s.isActive).sort((a,b) => a.order - b.order);
  const selectedService = activeServices.find(s => s.id === selectedServiceId);

  const membershipDiscount = user.membership === 'pro' ? 0.10 : user.membership === 'max' ? 0.20 : 0;
  const total = selectedService ? selectedService.price * (1 - membershipDiscount) : 0;
  const commissionRate = getCommissionRate(business.membership);

  const minDate = new Date().toISOString().split('T')[0];

  const slots = useMemo(() => {
    if (!date || !selectedService) return [];
    const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const dayName = DAY_NAMES[new Date(date + 'T00:00:00').getDay()];
    const sched = business.schedule.find(s => s.day === dayName);
    if (!sched || sched.closed) return [];
    const all = generateTimeSlots(sched.open, sched.close, selectedService.duration);
    const taken = reservations.filter(r => r.businessId === business.id && r.date === date && ['pending','confirmed'].includes(r.status)).map(r => r.time);
    return all.map(t => ({ time: t, available: !taken.includes(t) }));
  }, [date, selectedService, business, reservations]);

  const handleConfirm = () => {
    if (!selectedService) return;
    const newRes: Reservation = {
      id: `r${Date.now()}`, customerId: user.id, businessId: business.id, serviceId: selectedService.id,
      date, time, status: 'confirmed', totalAmount: total, commission: total * commissionRate,
      paymentMethod, createdAt: new Date().toISOString().split('T')[0],
    };
    addReservation(newRes);
    toast.success('¡Reserva confirmada!');
    navigate('/my-reservations');
  };

  return (
    <div className="min-h-screen bg-white pb-6">
      <div className="px-4 pt-4 pb-3 border-b border-gray-100 flex items-center gap-3">
        <button onClick={() => step > 0 ? setStep(s => s - 1) : navigate(-1)} className="p-1.5 -ml-1.5 rounded-lg hover:bg-gray-100">
          <ChevronLeft size={20} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-extrabold text-gray-900">Reservar Servicio</h1>
      </div>

      <div className="px-4 pt-5">
        <Stepper steps={STEPS} current={step} />
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="s0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="px-4">
            {/* Business info bar */}
            <div className="flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded-2xl">
              <img src={business.photos[0]} alt="" className="w-10 h-10 rounded-xl object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 text-sm truncate">{business.name}</p>
                <p className="text-xs text-gray-400 flex items-center gap-1"><MapPin size={10} /> {business.district}</p>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-yellow-600">
                <Star size={11} className="fill-yellow-400 text-yellow-400" /> {business.rating.toFixed(1)}
              </div>
            </div>

            <h2 className="text-xl font-extrabold text-gray-900 mb-1">Elige un servicio</h2>
            <p className="text-sm text-gray-500 mb-4">Selecciona el tratamiento ideal para tu vehículo.</p>

            <div className="space-y-3">
              {activeServices.map(svc => {
                const selected = svc.id === selectedServiceId;
                const discountedPrice = svc.price * (1 - membershipDiscount);
                return (
                  <button key={svc.id} onClick={() => setSelectedServiceId(svc.id)}
                    className={cn('w-full text-left p-4 rounded-2xl border-2 transition-all',
                      selected ? 'border-[#2563EB] bg-[#EFF6FF]' : 'border-gray-200 bg-white hover:border-gray-300')}>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-bold text-gray-900">{svc.name}</h3>
                      <div className="text-right">
                        {membershipDiscount > 0 && (
                          <p className="text-xs text-gray-400 line-through">{formatCurrency(svc.price)}</p>
                        )}
                        <span className="text-[#2563EB] font-extrabold">{formatCurrency(discountedPrice)}</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 mb-2.5">{svc.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400 flex items-center gap-1"><Clock size={11} /> {svc.duration} min</span>
                        <span className="text-[9px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-semibold">{svc.category}</span>
                      </div>
                      {selected && (
                        <span className="bg-[#2563EB] text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                          <CheckCircle size={11} /> Seleccionado
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Vehicle selector */}
            {(user?.vehicles ?? []).length > 0 && (
              <div className="mt-5">
                <p className="text-sm font-bold text-gray-800 mb-2 flex items-center gap-1.5"><Car size={14} /> ¿Para qué vehículo?</p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  <button onClick={() => setSelectedVehicleId('')}
                    className={cn('shrink-0 px-3 py-2 rounded-xl text-xs font-semibold border-2 transition-all',
                      selectedVehicleId === '' ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]' : 'border-gray-200 text-gray-600')}>
                    Sin especificar
                  </button>
                  {(user?.vehicles ?? []).map(v => (
                    <button key={v.id} onClick={() => setSelectedVehicleId(v.id)}
                      className={cn('shrink-0 px-3 py-2 rounded-xl text-xs font-semibold border-2 transition-all',
                        selectedVehicleId === v.id ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]' : 'border-gray-200 text-gray-600')}>
                      {v.brand} {v.model} · {v.plate}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {membershipDiscount > 0 && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-2">
                <Shield size={14} className="text-green-500 shrink-0" />
                <p className="text-xs text-green-700 font-semibold">
                  Plan {user?.membership.toUpperCase()}: {Math.round(membershipDiscount * 100)}% de descuento aplicado automáticamente.
                </p>
              </div>
            )}

            <div className="sticky bottom-4 mt-6">
              <Button variant="primary" size="full" disabled={!selectedServiceId} onClick={() => setStep(1)} className="rounded-full">
                Continuar <ChevronRight size={16} />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 1 && selectedService && (
          <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="px-4">
            <h2 className="text-xl font-extrabold text-gray-900 mb-1">Elige fecha y hora</h2>
            <p className="text-sm text-gray-500 mb-4">{selectedService.name} • {formatCurrency(selectedService.price)}</p>

            <Input type="date" min={minDate} value={date} onChange={e => { setDate(e.target.value); setTime(''); }} label="Fecha" />

            {date && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Horarios disponibles</label>
                {slots.length === 0 ? (
                  <p className="text-sm text-gray-400">No hay horarios disponibles este día.</p>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {slots.map(s => (
                      <button key={s.time} disabled={!s.available} onClick={() => setTime(s.time)}
                        className={cn('py-2.5 rounded-xl text-xs font-bold border-2 transition-all',
                          time === s.time ? 'bg-[#2563EB] border-[#2563EB] text-white' :
                          s.available ? 'border-gray-200 text-gray-700' : 'border-gray-100 text-gray-300 bg-gray-50 cursor-not-allowed')}>
                        {s.time}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {membershipDiscount > 0 && (
              <div className="mt-4 p-3 bg-green-50 rounded-2xl flex items-center gap-2">
                <CheckCircle size={16} className="text-green-600" />
                <span className="text-sm text-green-700 font-semibold">Descuento {user.membership.toUpperCase()}: -{Math.round(membershipDiscount * 100)}%</span>
              </div>
            )}

            <div className="mt-6">
              <Button variant="primary" size="full" disabled={!date || !time} onClick={() => setStep(2)} className="rounded-full">
                Continuar <ChevronRight size={16} />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="px-4">
            <h2 className="text-xl font-extrabold text-gray-900 mb-1">Método de pago</h2>
            <p className="text-sm text-gray-500 mb-4">Selecciona cómo deseas pagar</p>

            <div className="space-y-3">
              {(['cash','card','app'] as const).map(m => {
                const labels = { cash: 'Efectivo', card: 'Tarjeta de crédito/débito', app: 'Saldo en App' };
                const icons = { cash: <Banknote size={18} />, card: <CreditCard size={18} />, app: <Smartphone size={18} /> };
                const available = business.acceptedPayments.includes(m);
                return (
                  <button key={m} disabled={!available} onClick={() => setPaymentMethod(m)}
                    className={cn('w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all',
                      paymentMethod === m ? 'border-[#2563EB] bg-[#EFF6FF]' : available ? 'border-gray-200' : 'border-gray-100 opacity-40 cursor-not-allowed')}>
                    <span className={paymentMethod === m ? 'text-[#2563EB]' : 'text-gray-400'}>{icons[m]}</span>
                    <span className="text-sm font-semibold text-gray-800">{labels[m]}</span>
                    {paymentMethod === m && <CheckCircle size={16} className="text-[#2563EB] ml-auto" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              <Button variant="primary" size="full" onClick={() => setStep(3)} className="rounded-full">
                Continuar <ChevronRight size={16} />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 3 && selectedService && (
          <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="px-4 pb-6">
            <h2 className="text-xl font-extrabold text-gray-900 mb-1">Confirmar reserva</h2>
            <p className="text-sm text-gray-500 mb-4">Revisa los detalles antes de confirmar</p>

            {/* Business preview */}
            <div className="flex items-center gap-3 mb-4 p-3.5 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <img src={business.photos[0]} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900">{business.name}</p>
                <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5"><MapPin size={10} /> {business.address}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Star size={11} className="text-yellow-400 fill-yellow-400" />
                  <span className="text-xs font-semibold text-gray-700">{business.rating.toFixed(1)}</span>
                  <span className="text-xs text-gray-400">· {business.totalReviews} reseñas</span>
                </div>
              </div>
            </div>

            {/* Summary card */}
            <div className="bg-gray-50 rounded-2xl p-4 space-y-3 text-sm mb-4">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Resumen de reserva</p>

              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-1.5"><Info size={12} /> Servicio</span>
                <span className="font-bold text-gray-900">{selectedService.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-1.5"><Clock size={12} /> Duración</span>
                <span className="font-semibold">{selectedService.duration} min</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-1.5"><CheckCircle size={12} /> Fecha</span>
                <span className="font-semibold">{new Date(date + 'T00:00:00').toLocaleDateString('es-PE', { weekday: 'long', day: '2-digit', month: 'long' })}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-1.5"><Clock size={12} /> Hora</span>
                <span className="font-semibold">{time}</span>
              </div>
              {selectedVehicleId && (user?.vehicles ?? []).find(v => v.id === selectedVehicleId) && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 flex items-center gap-1.5"><Car size={12} /> Vehículo</span>
                  <span className="font-semibold text-xs">
                    {(user?.vehicles ?? []).find(v => v.id === selectedVehicleId)?.brand} {(user?.vehicles ?? []).find(v => v.id === selectedVehicleId)?.plate}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-gray-500 flex items-center gap-1.5"><CreditCard size={12} /> Pago</span>
                <span className="font-semibold">{{cash:'Efectivo al llegar',card:'Tarjeta',app:'Saldo App'}[paymentMethod]}</span>
              </div>

              <div className="border-t border-gray-200 pt-3 space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Precio base</span>
                  <span className="font-semibold">{formatCurrency(selectedService.price)}</span>
                </div>
                {membershipDiscount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Descuento {user.membership.toUpperCase()} ({Math.round(membershipDiscount*100)}%)</span>
                    <span className="font-bold">-{formatCurrency(selectedService.price * membershipDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-extrabold text-gray-900 pt-1 border-t border-gray-200">
                  <span>Total a pagar</span>
                  <span className="text-[#2563EB]">{formatCurrency(total)}</span>
                </div>
              </div>
            </div>

            {/* Policy notice */}
            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-3 flex items-start gap-2 mb-4">
              <Info size={14} className="text-amber-500 mt-0.5 shrink-0" />
              <p className="text-xs text-amber-700">{business.cancellationPolicy}</p>
            </div>

            {/* Trust indicators */}
            <div className="grid grid-cols-3 gap-2 mb-5">
              <div className="bg-white rounded-xl p-2.5 text-center border border-gray-100">
                <Shield size={14} className="text-green-500 mx-auto mb-1" />
                <p className="text-[10px] text-gray-500 font-semibold">Pago seguro</p>
              </div>
              <div className="bg-white rounded-xl p-2.5 text-center border border-gray-100">
                <CheckCircle size={14} className="text-[#2563EB] mx-auto mb-1" />
                <p className="text-[10px] text-gray-500 font-semibold">Negocio verificado</p>
              </div>
              <div className="bg-white rounded-xl p-2.5 text-center border border-gray-100">
                <Star size={14} className="text-yellow-400 mx-auto mb-1" />
                <p className="text-[10px] text-gray-500 font-semibold">{business.rating.toFixed(1)}/5 rating</p>
              </div>
            </div>

            <Button variant="orange" size="full" onClick={handleConfirm} className="rounded-full gap-2 py-4 text-base">
              <CheckCircle2 size={18} /> Confirmar Reserva
            </Button>
            <p className="text-center text-xs text-gray-400 mt-2">Al confirmar aceptas los términos del servicio de CleanSpot.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ReservationFlowPage;
