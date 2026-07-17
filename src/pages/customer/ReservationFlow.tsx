import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Clock, CheckCircle, CreditCard, CheckCircle2, Car, Info, MapPin, Shield, Star, Loader2, Plus, Tag } from 'lucide-react';
import { ow } from '../../utils/ow';
import { useStore } from '../../stores/appStore';
import { formatCurrency, generateTimeSlots, cn, handleImgError, formatDateLabel } from '../../utils';
import { Button, Stepper } from '../../components/ui';
import { CardForm, type CardFormValue } from '../../components/payments/CardForm';
import { WalletQRModal } from '../../components/payments/WalletQRModal';
import { CashCodeModal } from '../../components/payments/CashCodeModal';
import { PAYMENT_META, PAYMENT_OPTIONS_ORDER, PaymentMethodIcon } from '../../components/payments/paymentMeta';
import type { Reservation, PaymentMethod } from '../../types';

const STEPS = ['Servicio', 'Fecha', 'Pago', 'Confirmar'];

const ReservationFlowPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { getBusiness, getCurrentUser, addReservation, reservations, getCommissionRate, addPaymentMethod, validateCoupon, markCouponUsed } = useStore();
  const business = getBusiness(id!);
  const user = getCurrentUser();

  const preselectedServiceId = searchParams.get('service');
  const [step, setStep] = useState(0);
  const [selectedServiceId, setSelectedServiceId] = useState(preselectedServiceId || '');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');

  // Card payment state
  const [selectedSavedCardId, setSelectedSavedCardId] = useState('');
  const [showNewCardForm, setShowNewCardForm] = useState(false);
  const [cardData, setCardData] = useState<CardFormValue>({ number: '', name: '', expiry: '', cvv: '', brand: null, last4: '', valid: false });
  const [saveNewCard, setSaveNewCard] = useState(true);
  const [isProcessingCard, setIsProcessingCard] = useState(false);

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ id: string; code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  // Wallet (Yape/Plin) & cash confirmation modals
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [cashModalOpen, setCashModalOpen] = useState(false);

  if (!business || !user) return null;

  const activeServices = business.services.filter(s => s.isActive).sort((a,b) => a.order - b.order);
  const selectedService = activeServices.find(s => s.id === selectedServiceId);

  const membershipDiscount = user.membership === 'pro' ? 0.10 : user.membership === 'max' ? 0.20 : 0;
  const baseTotal = selectedService ? selectedService.price * (1 - membershipDiscount) : 0;
  const couponDiscountAmount = appliedCoupon?.discount ?? 0;
  const total = Math.max(0, Math.round((baseTotal - couponDiscountAmount) * 100) / 100);
  const commissionRate = getCommissionRate(business.membership);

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

  const savedCards = user.paymentMethods ?? [];
  const walletPhone = business.walletPhone || business.phone;

  React.useEffect(() => {
    if (paymentMethod !== 'card') return;
    if (savedCards.length === 0) { setShowNewCardForm(true); return; }
    if (!selectedSavedCardId && !showNewCardForm) {
      setSelectedSavedCardId(savedCards.find(c => c.isDefault)?.id || savedCards[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paymentMethod]);

  const cardReady = paymentMethod !== 'card' ? true : (selectedSavedCardId ? true : cardData.valid);

  // Auto-fill coupon from "Usar ahora" on PromosPage
  React.useEffect(() => {
    const pending = sessionStorage.getItem('pendingCoupon');
    if (pending && step === 2) {
      setCouponCode(pending);
      sessionStorage.removeItem('pendingCoupon');
      ow.info(`Código "${pending}" listo`, { variant: 'coupon', description: 'Pulsa "Aplicar" para usarlo en esta reserva' });
    }
  }, [step]);

  const handleApplyCoupon = () => {
    if (!couponCode.trim()) return;
    if (appliedCoupon) { setAppliedCoupon(null); setCouponCode(''); setCouponError(''); return; }
    setCouponLoading(true);
    setCouponError('');
    const svcCategory = selectedService?.category;
    setTimeout(() => {
      const result = validateCoupon(couponCode.trim(), user.id, baseTotal, svcCategory, business.id);
      if (result.valid && result.coupon) {
        setAppliedCoupon({ id: result.coupon.id, code: result.coupon.code, discount: result.discount });
        ow.success(`¡Cupón "${result.coupon.code}" aplicado!`, {
          variant: 'coupon',
          description: `Ahorras ${formatCurrency(result.discount)} en esta reserva`,
        });
      } else {
        setCouponError(result.error ?? 'Cupón inválido');
        ow.error(result.error ?? 'Cupón inválido');
      }
      setCouponLoading(false);
    }, 500);
  };

  const finalizeReservation = (extra: { paymentReference?: string; cardBrand?: Reservation['cardBrand'] }) => {
    if (!selectedService) return;
    if (appliedCoupon) markCouponUsed(appliedCoupon.id, user.id);
    const newRes: Reservation = {
      id: `r${Date.now()}`, customerId: user.id, businessId: business.id, serviceId: selectedService.id,
      date, time, status: 'confirmed', totalAmount: total, commission: total * commissionRate,
      paymentMethod, createdAt: new Date().toISOString().split('T')[0],
      couponCode: appliedCoupon?.code, couponDiscount: appliedCoupon?.discount,
      ...extra,
    };
    addReservation(newRes);
    ow.success('¡Reserva confirmada!', { variant: 'reservation', description: `${formatDateLabel(date)} · ${time}` });
    navigate('/my-reservations');
  };

  const handleConfirmClick = () => {
    if (!selectedService) return;

    if (paymentMethod === 'card') {
      setIsProcessingCard(true);
      setTimeout(() => {
        setIsProcessingCard(false);
        const usedSaved = selectedSavedCardId ? savedCards.find(c => c.id === selectedSavedCardId) : undefined;
        if (!usedSaved && saveNewCard && cardData.valid && cardData.brand) {
          addPaymentMethod(user.id, { brand: cardData.brand, last4: cardData.last4, expiry: cardData.expiry, holderName: cardData.name });
        }
        finalizeReservation({
          paymentReference: usedSaved ? usedSaved.last4 : cardData.last4,
          cardBrand: usedSaved ? usedSaved.brand : cardData.brand ?? undefined,
        });
      }, 1400);
      return;
    }

    if (paymentMethod === 'yape' || paymentMethod === 'plin') { setWalletModalOpen(true); return; }
    if (paymentMethod === 'cash') { setCashModalOpen(true); return; }
  };

  const handleWalletConfirmed = (opCode: string) => {
    setWalletModalOpen(false);
    finalizeReservation({ paymentReference: opCode });
  };

  const handleCashConfirmed = (pickupCode: string) => {
    setCashModalOpen(false);
    finalizeReservation({ paymentReference: pickupCode });
  };

  return (
    <div className="min-h-screen bg-white pb-10">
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
              <img onError={handleImgError} src={business.photos[0]} alt="" className="w-10 h-10 rounded-xl object-cover shrink-0" />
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

            <div className="h-20" /> {/* spacer for sticky bar */}
            <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-100 px-4 py-3 flex items-center gap-3 shadow-lg">
              {selectedServiceId && selectedService ? (
                <>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 text-sm truncate">{selectedService.name}</p>
                    <p className="text-xs text-gray-500">{selectedService.duration} min
                      {membershipDiscount > 0 && <span className="ml-1 text-green-600 font-semibold">(-{Math.round(membershipDiscount*100)}%)</span>}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    {membershipDiscount > 0 && (
                      <p className="text-xs text-gray-400 line-through">{formatCurrency(selectedService.price)}</p>
                    )}
                    <p className="font-extrabold text-[#2563EB] text-lg">{formatCurrency(total)}</p>
                  </div>
                  <Button variant="primary" disabled={!selectedServiceId} onClick={() => setStep(1)} className="rounded-full px-5 shrink-0">
                    Siguiente <ChevronRight size={15} />
                  </Button>
                </>
              ) : (
                <Button variant="primary" size="full" disabled className="rounded-full opacity-50">
                  Elige un servicio para continuar
                </Button>
              )}
            </div>
          </motion.div>
        )}

        {step === 1 && selectedService && (
          <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="px-4">
            <h2 className="text-xl font-extrabold text-gray-900 mb-1">Elige fecha y hora</h2>
            <p className="text-sm text-gray-500 mb-4">{selectedService.name} · {formatCurrency(total)}</p>

            {/* Visual day picker — 14 días hacia adelante */}
            {(() => {
              const DAY_NAMES_SHORT = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
              const MONTH_NAMES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
              const businessDayNames = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
              const days = Array.from({ length: 14 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() + i);
                return d;
              });
              return (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Fecha</label>
                  <div className="flex gap-1.5 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-none snap-x snap-mandatory">
                    {days.map(d => {
                      const ds = d.toISOString().split('T')[0];
                      const dayName = businessDayNames[d.getDay()];
                      const sched = business.schedule.find(s => s.day === dayName);
                      const closed = !sched || sched.closed;
                      const isSelected = date === ds;
                      return (
                        <button key={ds} disabled={closed} onClick={() => { setDate(ds); setTime(''); }}
                        className={cn('shrink-0 snap-start flex flex-col items-center px-2.5 py-2 rounded-2xl border-2 transition-all min-w-[48px]',
                            isSelected ? 'border-[#2563EB] bg-[#2563EB] text-white' :
                            closed ? 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed text-gray-400' :
                            'border-gray-200 text-gray-700 hover:border-[#2563EB]/50')}>
                          <span className={cn('text-[10px] font-bold uppercase', isSelected ? 'text-blue-100' : closed ? 'text-gray-400' : 'text-gray-400')}>
                            {DAY_NAMES_SHORT[d.getDay()]}
                          </span>
                          <span className={cn('text-lg font-extrabold leading-tight', isSelected ? 'text-white' : 'text-gray-800')}>
                            {d.getDate()}
                          </span>
                          <span className={cn('text-[9px]', isSelected ? 'text-blue-200' : 'text-gray-400')}>
                            {closed ? 'Cerrado' : MONTH_NAMES[d.getMonth()]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* Time slots */}
            {date && (
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-bold text-gray-700">Horarios disponibles</label>
                  {slots.length > 0 && (
                    <span className="text-xs text-gray-400">
                      {slots.filter(s => s.available).length} de {slots.length} libres
                    </span>
                  )}
                </div>
                {slots.length === 0 ? (
                  <div className="bg-gray-50 rounded-2xl p-4 text-center">
                    <p className="text-sm text-gray-400 font-semibold">Sin horarios disponibles</p>
                    <p className="text-xs text-gray-400 mt-0.5">El negocio está cerrado o ya no hay cupos este día.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {slots.map(s => (
                      <button key={s.time} disabled={!s.available} onClick={() => setTime(s.time)}
                        className={cn('py-3 rounded-xl text-xs font-bold border-2 transition-all relative',
                          time === s.time
                            ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-md shadow-blue-200'
                            : s.available
                            ? 'border-gray-200 text-gray-700 hover:border-[#2563EB]/50 hover:bg-blue-50'
                            : 'border-gray-100 text-gray-300 bg-gray-50 cursor-not-allowed')}>
                        {s.time}
                        {!s.available && (
                          <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 text-[8px] bg-gray-200 text-gray-500 rounded-full px-1.5 leading-4 font-bold">
                            Lleno
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {!date && (
              <p className="mt-5 text-sm text-center text-gray-400">Selecciona una fecha para ver los horarios disponibles.</p>
            )}

            {membershipDiscount > 0 && (
              <div className="mt-4 p-3 bg-green-50 rounded-2xl flex items-center gap-2">
                <CheckCircle size={16} className="text-green-600" />
                <span className="text-sm text-green-700 font-semibold">
                  Descuento {user.membership.toUpperCase()}: -{Math.round(membershipDiscount * 100)}% aplicado
                </span>
              </div>
            )}

            <div className="mt-6">
              <Button variant="primary" size="full" disabled={!date || !time} onClick={() => setStep(2)} className="rounded-full">
                {date && time ? `Continuar · ${formatDateLabel(date)} ${time}` : 'Selecciona fecha y hora'} <ChevronRight size={16} />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="px-4">
            <h2 className="text-xl font-extrabold text-gray-900 mb-1">Método de pago</h2>
            <p className="text-sm text-gray-500 mb-4">Selecciona cómo deseas pagar</p>

            <div className="space-y-3">
              {PAYMENT_OPTIONS_ORDER.map(m => {
                const meta = PAYMENT_META[m];
                const available = business.acceptedPayments.includes(m);
                return (
                  <button key={m} disabled={!available} onClick={() => setPaymentMethod(m)}
                    className={cn('w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all',
                      paymentMethod === m ? 'border-[#2563EB] bg-[#EFF6FF]' : available ? 'border-gray-200' : 'border-gray-100 opacity-40 cursor-not-allowed')}>
                    <span className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', paymentMethod === m ? meta.soft : 'bg-gray-100')}>
                      <PaymentMethodIcon method={m} size={m === 'yape' || m === 'plin' ? 22 : 17} className={paymentMethod === m ? meta.color : 'text-gray-400'} />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="text-sm font-semibold text-gray-800 block">{meta.label}</span>
                      <span className="text-xs text-gray-400">{available ? meta.desc : 'No disponible en este negocio'}</span>
                    </span>
                    {paymentMethod === m && <CheckCircle size={16} className="text-[#2563EB] ml-auto shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Card payment details */}
            {paymentMethod === 'card' && (
              <div className="mt-5">
                {savedCards.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-bold text-gray-800 mb-2">Tus tarjetas</p>
                    <div className="space-y-2">
                      {savedCards.map(c => (
                        <button key={c.id} onClick={() => { setSelectedSavedCardId(c.id); setShowNewCardForm(false); }}
                          className={cn('w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all',
                            selectedSavedCardId === c.id && !showNewCardForm ? 'border-[#2563EB] bg-[#EFF6FF]' : 'border-gray-200')}>
                          <CreditCard size={16} className="text-gray-500 shrink-0" />
                          <span className="text-sm font-semibold text-gray-800 flex-1">{c.brand} •••• {c.last4}</span>
                          <span className="text-xs text-gray-400">Vence {c.expiry}</span>
                          {selectedSavedCardId === c.id && !showNewCardForm && <CheckCircle size={15} className="text-[#2563EB] shrink-0" />}
                        </button>
                      ))}
                      <button onClick={() => { setShowNewCardForm(true); setSelectedSavedCardId(''); }}
                        className={cn('w-full flex items-center gap-2 p-3 rounded-xl border-2 border-dashed text-left transition-all text-sm font-semibold',
                          showNewCardForm ? 'border-[#2563EB] text-[#2563EB] bg-[#EFF6FF]' : 'border-gray-200 text-gray-500')}>
                        <Plus size={15} /> Usar otra tarjeta
                      </button>
                    </div>
                  </div>
                )}

                {showNewCardForm && (
                  <div>
                    {savedCards.length > 0 && <p className="text-sm font-bold text-gray-800 mb-2">Nueva tarjeta</p>}
                    <CardForm onChange={setCardData} />
                    <label className="flex items-center gap-2 mt-3 text-sm text-gray-600 cursor-pointer">
                      <input type="checkbox" checked={saveNewCard} onChange={e => setSaveNewCard(e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300 text-[#2563EB] focus:ring-[#2563EB]/30" />
                      Guardar esta tarjeta para futuros pagos
                    </label>
                  </div>
                )}
              </div>
            )}

            {/* Yape / Plin hint */}
            {(paymentMethod === 'yape' || paymentMethod === 'plin') && (
              <div className={cn('mt-5 p-4 rounded-2xl flex items-start gap-3', PAYMENT_META[paymentMethod].soft)}>
                <span className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', paymentMethod === 'yape' ? 'bg-[#6D1FB0]' : 'bg-[#0A8F9E]')}>
                  <PaymentMethodIcon method={paymentMethod} size={18} className="text-white" />
                </span>
                <p className={cn('text-xs leading-relaxed', PAYMENT_META[paymentMethod].color)}>
                  Al confirmar tu reserva te mostraremos un código QR para pagar con {PAYMENT_META[paymentMethod].shortLabel} desde tu celular. El pago se verifica al instante.
                </p>
              </div>
            )}

            {/* Cash hint */}
            {paymentMethod === 'cash' && (
              <div className="mt-5 p-4 rounded-2xl bg-green-50 flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center shrink-0">
                  <PaymentMethodIcon method="cash" size={16} className="text-white" />
                </span>
                <p className="text-xs leading-relaxed text-green-700">
                  Pagarás directamente en el local al finalizar tu servicio. Te daremos un código de presentación para mostrar en caja.
                </p>
              </div>
            )}

            {/* ── CUPÓN ──────────────────────────────────────────────────── */}
            <div className="mt-5">
              <p className="text-sm font-bold text-gray-800 mb-2 flex items-center gap-1.5">
                <Tag size={14} className="text-[#2563EB]" /> ¿Tienes un cupón de descuento?
              </p>
              {appliedCoupon ? (
                <div className="flex items-center gap-3 p-3 bg-green-50 border-2 border-green-300 rounded-2xl">
                  <CheckCircle size={18} className="text-green-600 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-extrabold text-green-800 font-mono tracking-wider">{appliedCoupon.code}</p>
                    <p className="text-xs text-green-600">Ahorro: <strong>{formatCurrency(appliedCoupon.discount)}</strong></p>
                  </div>
                  <button onClick={() => { setAppliedCoupon(null); setCouponCode(''); setCouponError(''); }}
                    className="text-xs font-bold text-red-500 px-2 py-1 rounded-lg hover:bg-red-50 shrink-0">
                    Quitar
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    value={couponCode}
                    onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponError(''); }}
                    onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                    placeholder="Ej. CLEAN20"
                    className={cn(
                      'flex-1 border-2 rounded-xl px-3 py-2.5 text-sm font-mono font-semibold tracking-wider transition-colors focus:outline-none',
                      couponError ? 'border-red-300 bg-red-50 text-red-700 placeholder-red-300' : 'border-gray-200 focus:border-[#2563EB]'
                    )}
                  />
                  <Button variant="outline" onClick={handleApplyCoupon} loading={couponLoading}
                    disabled={!couponCode.trim() || couponLoading} className="rounded-xl px-4 shrink-0">
                    Aplicar
                  </Button>
                </div>
              )}
              {couponError && !appliedCoupon && (
                <p className="text-xs text-red-500 font-semibold mt-1.5 ml-1">{couponError}</p>
              )}
            </div>

            <div className="mt-6">
              <Button variant="primary" size="full" disabled={!cardReady} onClick={() => setStep(3)} className="rounded-full">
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
              <img onError={handleImgError} src={business.photos[0]} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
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
                <span className="font-semibold flex items-center gap-1.5">
                  <PaymentMethodIcon method={paymentMethod} size={14} className={PAYMENT_META[paymentMethod].color} />
                  {paymentMethod === 'cash' && 'Efectivo al llegar'}
                  {paymentMethod === 'card' && (
                    selectedSavedCardId
                      ? `${savedCards.find(c => c.id === selectedSavedCardId)?.brand} •••• ${savedCards.find(c => c.id === selectedSavedCardId)?.last4}`
                      : cardData.brand ? `${cardData.brand} •••• ${cardData.last4}` : 'Tarjeta'
                  )}
                  {(paymentMethod === 'yape' || paymentMethod === 'plin') && `${PAYMENT_META[paymentMethod].shortLabel} (QR)`}
                </span>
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
                {appliedCoupon && (
                  <div className="flex justify-between text-sm text-green-700">
                    <span className="flex items-center gap-1.5"><Tag size={11} /> Cupón <span className="font-mono font-bold">{appliedCoupon.code}</span></span>
                    <span className="font-bold">-{formatCurrency(appliedCoupon.discount)}</span>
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

            <Button variant="orange" size="full" onClick={handleConfirmClick} loading={isProcessingCard} disabled={isProcessingCard} className="rounded-full gap-2 py-4 text-base">
              {!isProcessingCard && <CheckCircle2 size={18} />}
              {isProcessingCard ? 'Procesando pago…' : 'Confirmar Reserva'}
            </Button>
            <p className="text-center text-xs text-gray-400 mt-2">Al confirmar aceptas los términos del servicio de CleanSpot.</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Card processing overlay */}
      <AnimatePresence>
        {isProcessingCard && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-2xl p-6 text-center w-64 shadow-xl">
              <Loader2 size={32} className="mx-auto animate-spin text-[#2563EB] mb-3" />
              <p className="font-bold text-gray-800 text-sm">Procesando pago con tarjeta…</p>
              <p className="text-xs text-gray-400 mt-1">No cierres ni recargues la página.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {(paymentMethod === 'yape' || paymentMethod === 'plin') && (
        <WalletQRModal
          isOpen={walletModalOpen}
          onClose={() => setWalletModalOpen(false)}
          method={paymentMethod}
          amount={total}
          businessName={business.name}
          businessPhone={walletPhone}
          onConfirmed={handleWalletConfirmed}
        />
      )}

      <CashCodeModal
        isOpen={cashModalOpen}
        onClose={() => setCashModalOpen(false)}
        amount={total}
        businessName={business.name}
        businessAddress={business.address}
        onConfirmed={handleCashConfirmed}
      />
    </div>
  );
};

export default ReservationFlowPage;
