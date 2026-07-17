import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight, CalendarCheck, Clock, CheckCircle, X, AlertTriangle,
  CreditCard, Star, Receipt, MapPin, Droplets, MessageSquare, RefreshCw,
  QrCode, Phone, Scan
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { buildCheckinQrUrl } from '../../utils/qrUrl';
import { ow } from '../../utils/ow';
import { useStore } from '../../stores/appStore';
import { formatCurrency, cn, handleImgError, formatDateLabel, formatLongDate } from '../../utils';
import { Button, PillTabs, Modal, EmptyState, RatingStars, Badge } from '../../components/ui';
import { PAYMENT_META, PaymentMethodIcon } from '../../components/payments/paymentMeta';
import { usePageLoad } from '../../hooks/usePageLoad';
import { ReservationCardSkeleton } from '../../components/SkeletonScreens';

const STATUS_CFG: Record<string, { label: string; color: string; bg: string }> = {
  pending:   { label: 'Pendiente',           color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200' },
  confirmed: { label: 'Listo para Check-in', color: 'text-blue-700',   bg: 'bg-blue-50 border-blue-200' },
  checkin:   { label: 'En progreso',         color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
  completed: { label: 'Completado',          color: 'text-green-700',  bg: 'bg-green-50 border-green-200' },
  cancelled: { label: 'Cancelado',           color: 'text-red-600',    bg: 'bg-red-50 border-red-200' },
};

const MyReservationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { getMyReservations, getCurrentUser, getBusiness, updateReservation, getBusinessReviews } = useStore();
  const user = getCurrentUser();
  const allReservations = getMyReservations();
  const { loading } = usePageLoad(800);
  const [tab, setTab]           = useState('Próximas');
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [receiptId, setReceiptId] = useState<string | null>(null);
  const [checkinId, setCheckinId] = useState<string | null>(null);

  const upcoming  = allReservations.filter(r => ['pending','confirmed','checkin'].includes(r.status));
  const history   = allReservations.filter(r => ['completed','cancelled'].includes(r.status));
  const displayed = tab === 'Próximas' ? upcoming : history;

  const totalSpent     = allReservations.filter(r => r.status === 'completed').reduce((s,r) => s + r.totalAmount, 0);
  const completedCount = allReservations.filter(r => r.status === 'completed').length;

  const canCancel = () => user?.membership !== 'free';
  const penaltyText = () => {
    if (user?.membership === 'max') return 'Plan Max: cancela hasta 15 min antes sin penalización.';
    if (user?.membership === 'pro') return 'Plan Pro: cancela hasta 1 hora antes sin penalización.';
    return 'Plan Free: penalización del 50% si cancelas en menos de 2 horas.';
  };

  const handleCheckinConfirm = (id: string) => {
    updateReservation(id, { status: 'checkin' });
    ow.success('¡Check-in realizado!', { variant: 'checkin', description: 'El negocio ya sabe que llegaste' });
    setCheckinId(null);
  };

  const handleComplete = (id: string) => {
    updateReservation(id, { status: 'completed' });
    ow.success('Servicio completado', { description: '¡Gracias por usar OptiWash! Deja tu reseña' });
  };

  const cancelRes = cancelId ? allReservations.find(r => r.id === cancelId) : null;
  const cancelBiz = cancelRes ? getBusiness(cancelRes.businessId) : null;

  const handleCancel = () => {
    if (!cancelId) return;
    if (!canCancel()) { ow.error('Tu plan Free no permite cancelaciones'); setCancelId(null); return; }
    const res = allReservations.find(r => r.id === cancelId);
    let penaltyApplied = false;
    if (res) {
      const dt = new Date(`${res.date}T${res.time}`);
      const diffMin = (dt.getTime() - Date.now()) / 60000;
      if (user?.membership === 'pro' && diffMin < 60)  penaltyApplied = true;
      if (user?.membership === 'max' && diffMin < 15)  penaltyApplied = true;
    }
    updateReservation(cancelId, { status: 'cancelled', cancelledBy: 'customer', penaltyApplied });
    ow.success(penaltyApplied ? 'Reserva cancelada (penalización 50%)' : 'Reserva cancelada');
    setCancelId(null);
  };

  const receiptRes = receiptId ? allReservations.find(r => r.id === receiptId) : null;
  const receiptBiz = receiptRes ? getBusiness(receiptRes.businessId) : null;
  const receiptSvc = receiptBiz?.services.find(s => s.id === receiptRes?.serviceId);

  const checkinRes = checkinId ? allReservations.find(r => r.id === checkinId) : null;
  const checkinBiz = checkinRes ? getBusiness(checkinRes.businessId) : null;

  // Genera un código de llegada estable basado en el ID de reserva
  const checkinCode = checkinRes
    ? `OW-${checkinRes.id.slice(-4).toUpperCase()}`
    : '';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="px-4 pt-5 pb-3 flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-gray-900">Mis Reservas</h1>
          <button onClick={() => navigate('/home')} className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center">
            <MapPin size={15} className="text-[#2563EB]" />
          </button>
        </div>

        {/* Stats bar */}
        <div className="px-4 pb-4 grid grid-cols-3 gap-2">
          <div className="bg-[#EFF6FF] rounded-2xl p-2.5 text-center">
            <p className="text-xl font-extrabold text-[#2563EB] tabular-nums">{upcoming.length}</p>
            <p className="text-[10px] text-gray-500 font-semibold mt-0.5">Próximas</p>
          </div>
          <div className="bg-green-50 rounded-2xl p-2.5 text-center">
            <p className="text-xl font-extrabold text-green-600 tabular-nums">{completedCount}</p>
            <p className="text-[10px] text-gray-500 font-semibold mt-0.5">Hechas</p>
          </div>
          <div className="bg-purple-50 rounded-2xl p-2.5 text-center min-w-0">
            <p className="text-[13px] font-extrabold text-purple-600 tabular-nums truncate">{formatCurrency(totalSpent)}</p>
            <p className="text-[10px] text-gray-500 font-semibold mt-0.5">Gastado</p>
          </div>
        </div>

        <div className="px-4 pb-4">
          <PillTabs tabs={['Próximas', 'Historial']} active={tab} onChange={setTab} />
        </div>
      </div>

      <div className="px-4 py-4 space-y-3">
        {loading ? (
          [0,1,2].map(i => <ReservationCardSkeleton key={i} />)
        ) : displayed.length === 0 ? (
          <EmptyState
            icon={<CalendarCheck size={32} className="text-gray-300" />}
            title={tab === 'Próximas' ? 'Sin reservas próximas' : 'Sin historial'}
            desc={tab === 'Próximas' ? 'Explora carwashes y reserva tu próximo servicio.' : 'Aún no tienes servicios completados.'}
            action={tab === 'Próximas' ? (
              <Button size="sm" onClick={() => navigate('/home')} className="rounded-full gap-1.5">
                <MapPin size={13}/> Explorar carwashes
              </Button>
            ) : undefined}
          />
        ) : (
          displayed
            .sort((a,b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`))
            .map((res, idx) => {
              const business = getBusiness(res.businessId);
              const service  = business?.services.find(s => s.id === res.serviceId);
              const cfg      = STATUS_CFG[res.status];
              const bReviews = business ? getBusinessReviews(business.id) : [];
              const myReview = bReviews.find(rv => rv.reservationId === res.id);

              return (
                <motion.div key={res.id}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

                  {/* Card header */}
                  <div className="p-4 pb-3">
                    <div className="flex items-start gap-3">
                      <img onError={handleImgError} src={business?.photos[0]} alt={business?.name}
                        className="w-12 h-12 rounded-xl object-cover bg-gray-100 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-bold text-gray-900 text-sm truncate">{business?.name}</h3>
                          <button onClick={() => navigate(`/carwash/${res.businessId}`)}>
                            <ChevronRight size={16} className="text-gray-300" />
                          </button>
                        </div>
                        <span className={cn('inline-flex items-center text-xs font-bold px-2 py-0.5 rounded-full border mt-1', cfg.color, cfg.bg)}>
                          {cfg.label}
                        </span>
                      </div>
                    </div>

                    {/* Details grid */}
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <CalendarCheck size={13} className="text-[#2563EB]" />
                        <span>{formatDateLabel(res.date)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Clock size={13} className="text-[#2563EB]" />
                        <span>{res.time} · {service?.duration ?? '–'} min</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-600 font-semibold">
                        <Droplets size={13} className="text-[#2563EB]" />
                        <span className="truncate">{service?.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-700 font-extrabold justify-end">
                        <PaymentMethodIcon method={res.paymentMethod} size={12} className="text-gray-400" />
                        {formatCurrency(res.totalAmount)}
                      </div>
                    </div>

                    {/* Address */}
                    {business?.address && (
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-400">
                        <MapPin size={11} /> {business.address}
                      </div>
                    )}
                  </div>

                  {/* Upcoming: penalty notice + action buttons */}
                  {tab === 'Próximas' && (
                    <>
                      <div className="mx-4 mb-3 bg-amber-50 border border-amber-100 rounded-xl p-2.5 flex items-start gap-2">
                        <AlertTriangle size={13} className="text-amber-500 mt-0.5 shrink-0" />
                        <p className="text-xs text-amber-700">{penaltyText()}</p>
                      </div>

                      <div className="px-4 pb-4 flex gap-2.5">
                        <button onClick={() => setCancelId(res.id)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 border-2 border-red-200 text-red-500 rounded-full text-xs font-bold hover:bg-red-50">
                          <X size={13} /> Cancelar
                        </button>

                        {res.status === 'checkin' ? (
                          <button onClick={() => handleComplete(res.id)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-green-500 text-white rounded-full text-xs font-bold hover:bg-green-600">
                            <CheckCircle size={13} /> Completar
                          </button>
                        ) : (
                          <button onClick={() => setCheckinId(res.id)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-[#2563EB] text-white rounded-full text-xs font-bold hover:bg-blue-700">
                            <Scan size={13} /> Check-in
                          </button>
                        )}

                        <button onClick={() => setReceiptId(res.id)}
                          className="w-10 h-10 border-2 border-gray-200 text-gray-500 rounded-full flex items-center justify-center hover:bg-gray-50">
                          <Receipt size={14} />
                        </button>
                      </div>
                    </>
                  )}

                  {/* History: review / receipt buttons */}
                  {tab === 'Historial' && (
                    <div className="px-4 pb-4 flex gap-2.5 border-t border-gray-50 pt-3">
                      {res.status === 'completed' && !myReview && (
                        <Button size="sm" variant="outline" onClick={() => navigate(`/review/${res.id}`)}
                          className="flex-1 rounded-full gap-1.5 text-xs">
                          <Star size={13} className="text-yellow-400" /> Dejar reseña
                        </Button>
                      )}
                      {myReview && (
                        <div className="flex-1 flex items-center gap-2 bg-yellow-50 rounded-xl px-3 py-2">
                          <RatingStars rating={myReview.rating} size={12} />
                          <span className="text-xs text-gray-500 truncate">Tu reseña publicada</span>
                        </div>
                      )}
                      {res.status === 'completed' && (
                        <button onClick={() => navigate(`/carwash/${res.businessId}`)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 border-2 border-gray-200 text-gray-600 rounded-full text-xs font-bold hover:bg-gray-50">
                          <RefreshCw size={12} /> Reservar de nuevo
                        </button>
                      )}
                      <button onClick={() => setReceiptId(res.id)}
                        className="w-9 h-9 border-2 border-gray-200 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-50">
                        <Receipt size={14} />
                      </button>
                      {res.status === 'completed' && (
                        <button onClick={() => navigate(`/carwash/${res.businessId}`)}
                          className="w-9 h-9 border-2 border-gray-200 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-50">
                          <MessageSquare size={14} />
                        </button>
                      )}
                    </div>
                  )}

                  {/* Cancellation note */}
                  {res.status === 'cancelled' && (
                    <div className="mx-4 mb-3 bg-red-50 border border-red-100 rounded-xl p-2">
                      <p className="text-xs text-red-600">
                        {res.penaltyApplied
                          ? `⚠ Se aplicó penalización del 50% (${formatCurrency(res.totalAmount * 0.5)}).`
                          : 'Cancelada sin penalización.'}
                      </p>
                    </div>
                  )}
                </motion.div>
              );
            })
        )}
      </div>

      {/* Upgrade CTA for Free users */}
      {user?.membership === 'free' && tab === 'Próximas' && upcoming.length > 0 && (
        <div className="mx-4 mb-6 bg-gradient-to-r from-[#2563EB] to-[#7C3AED] rounded-2xl p-4 text-white">
          <p className="font-bold text-sm">¿Quieres cancelar sin restricciones?</p>
          <p className="text-xs opacity-80 mt-0.5">Mejora a Pro y cancela hasta 1 hora antes sin penalización.</p>
          <button onClick={() => navigate('/plans')} className="mt-2.5 bg-white text-[#2563EB] text-xs font-extrabold px-4 py-2 rounded-full">
            Ver Plan Pro →
          </button>
        </div>
      )}

      {/* ── CHECK-IN MODAL ─────────────────────────────────────────────────── */}
      <Modal isOpen={!!checkinId} onClose={() => setCheckinId(null)} size="sm">
        {checkinRes && checkinBiz && (
          <div className="p-0">
            {/* Header */}
            <div className="bg-gradient-to-br from-[#1D4ED8] to-[#2563EB] px-6 pt-6 pb-5 rounded-t-2xl text-white">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
                  <Scan size={17} />
                </span>
                <div>
                  <p className="font-extrabold text-base leading-tight">Check-in</p>
                  <p className="text-xs text-white/75">{checkinBiz.name}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <div>
                  <p className="text-white/70 text-[11px]">{formatDateLabel(checkinRes.date)}</p>
                  <p className="font-extrabold text-xl">{checkinRes.time}</p>
                </div>
                <div className="flex-1 text-right">
                  <p className="text-white/70 text-[11px]">Servicio</p>
                  <p className="font-semibold text-sm truncate">
                    {checkinBiz.services.find(s => s.id === checkinRes.serviceId)?.name}
                  </p>
                </div>
              </div>
            </div>

            <div className="px-6 py-5 text-center">
              <p className="text-sm text-gray-600 mb-4">
                Muestra este código en recepción para que te registren. El personal lo escaneará o lo anotará.
              </p>

              {/* QR */}
              <div className="inline-flex p-3 rounded-2xl bg-gray-50 ring-4 ring-gray-100 mb-3">
                <QRCodeSVG
                  value={buildCheckinQrUrl(checkinRes.id, checkinRes.date, checkinRes.time)}
                  size={160} level="M" fgColor="#111827" bgColor="#F9FAFB" includeMargin={false}
                />
              </div>

              {/* Alphanumeric fallback */}
              <div className="bg-gray-50 rounded-2xl px-4 py-3 mb-4">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Código de llegada</p>
                <p className="text-2xl font-extrabold tracking-[0.25em] text-gray-900 font-mono">{checkinCode}</p>
              </div>

              {/* Business contact */}
              <div className="flex items-center gap-2 bg-gray-50 rounded-xl p-3 mb-5 text-left">
                <Phone size={13} className="text-gray-400 shrink-0" />
                <div>
                  <p className="text-[10px] text-gray-400 font-semibold">¿Dificultades para llegar?</p>
                  <p className="text-sm font-bold text-gray-800">{checkinBiz.phone}</p>
                </div>
                <a href={`tel:${checkinBiz.phone.replace(/\D/g, '')}`}
                  className="ml-auto text-xs font-bold text-[#2563EB] px-3 py-1.5 bg-blue-50 rounded-lg">
                  Llamar
                </a>
              </div>

              <Button variant="primary" size="full" className="rounded-full gap-2"
                onClick={() => handleCheckinConfirm(checkinRes.id)}>
                <CheckCircle size={16} /> Confirmar check-in
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ── CANCEL MODAL ───────────────────────────────────────────────────── */}
      <Modal isOpen={!!cancelId} onClose={() => setCancelId(null)} title="Cancelar reserva" size="sm">
        <div className="p-6 space-y-4">
          {cancelRes && cancelBiz && (
            <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-3">
              <img onError={handleImgError} src={cancelBiz.photos[0]} alt=""
                className="w-10 h-10 rounded-xl object-cover shrink-0" />
              <div className="min-w-0">
                <p className="font-bold text-gray-900 text-sm truncate">{cancelBiz.name}</p>
                <p className="text-xs text-gray-500">{formatDateLabel(cancelRes.date)} · {cancelRes.time}</p>
                <p className="text-xs text-gray-400">
                  {cancelBiz.services.find(s => s.id === cancelRes.serviceId)?.name}
                  {' · '}{formatCurrency(cancelRes.totalAmount)}
                </p>
              </div>
            </div>
          )}

          <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-sm text-amber-700">
            <p className="font-semibold mb-0.5">Política de cancelación</p>
            <p>{penaltyText()}</p>
          </div>

          {!canCancel() && (
            <div className="p-3 bg-red-50 rounded-xl text-sm text-red-700">
              Tu plan <strong>Free</strong> no permite cancelar reservas. Mejora tu plan para activar esta función.
            </div>
          )}

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setCancelId(null)} className="flex-1 rounded-full">Volver</Button>
            <Button variant="danger" onClick={handleCancel} disabled={!canCancel()} className="flex-1 rounded-full">
              Sí, cancelar
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── RECEIPT MODAL ──────────────────────────────────────────────────── */}
      <Modal isOpen={!!receiptId} onClose={() => setReceiptId(null)} title="Comprobante" size="sm">
        {receiptRes && receiptBiz && (
          <div className="p-6">
            <div className="flex items-center gap-3 mb-5">
              <img onError={handleImgError} src={receiptBiz.photos[0]} alt="" className="w-12 h-12 rounded-xl object-cover" />
              <div>
                <p className="font-bold text-gray-900">{receiptBiz.name}</p>
                <p className="text-xs text-gray-400">{receiptBiz.address}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm border-t border-b border-dashed border-gray-200 py-4 my-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Servicio</span>
                <span className="font-semibold">{receiptSvc?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Fecha</span>
                <span>{formatLongDate(receiptRes.date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Hora</span>
                <span>{receiptRes.time} · {receiptSvc?.duration ?? '–'} min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Pago</span>
                <span className="font-semibold flex items-center gap-1.5">
                  <PaymentMethodIcon method={receiptRes.paymentMethod} size={13} className={PAYMENT_META[receiptRes.paymentMethod].color} />
                  {PAYMENT_META[receiptRes.paymentMethod].shortLabel}
                  {receiptRes.paymentMethod === 'card' && receiptRes.paymentReference && ` •••• ${receiptRes.paymentReference}`}
                </span>
              </div>
              {receiptRes.paymentReference && receiptRes.paymentMethod !== 'card' && (
                <div className="flex justify-between">
                  <span className="text-gray-500">{receiptRes.paymentMethod === 'cash' ? 'Código pres.' : 'N° operación'}</span>
                  <span className="font-mono font-semibold text-gray-700">{receiptRes.paymentReference}</span>
                </div>
              )}
              {receiptRes.couponCode && (
                <div className="flex justify-between text-green-700">
                  <span className="flex items-center gap-1.5 text-xs font-bold">🏷 Cupón {receiptRes.couponCode}</span>
                  <span className="text-xs font-extrabold">-{formatCurrency(receiptRes.couponDiscount ?? 0)}</span>
                </div>
              )}
            </div>
            <div className="flex justify-between font-extrabold text-base">
              <span className="text-gray-800">Total</span>
              <span className="text-[#2563EB]">{formatCurrency(receiptRes.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span className="font-mono">#{receiptRes.id.toUpperCase()}</span>
              <Badge color={receiptRes.status === 'completed' ? 'green' : receiptRes.status === 'cancelled' ? 'red' : 'blue'}>
                {STATUS_CFG[receiptRes.status].label}
              </Badge>
            </div>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(`Comprobante OptiWash #${receiptRes.id.toUpperCase()} · ${receiptBiz.name} · ${formatLongDate(receiptRes.date)} ${receiptRes.time} · ${formatCurrency(receiptRes.totalAmount)}`);
                ow.success('Comprobante copiado', { variant: 'copy' });
              }}
              className="w-full mt-4 py-2.5 border-2 border-gray-200 rounded-full text-sm font-bold text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-2">
              <QrCode size={14} /> Compartir comprobante
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MyReservationsPage;
