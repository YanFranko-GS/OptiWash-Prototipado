import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronLeft, Share2, Heart, FileText, Clock, ThumbsUp, Star,
  MapPin, Phone, Mail, CheckCircle2, Droplets, Wrench, ShieldCheck,
  CreditCard, CalendarCheck, ChevronRight,
  Info, Crown, Zap, Car
} from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../../stores/appStore';
import { isBusinessOpen, getCloseTime, formatCurrency, cn, handleImgError, formatRelativeTime } from '../../utils';
import { usePageLoad } from '../../hooks/usePageLoad';
import { CarWashDetailSkeleton } from '../../components/SkeletonScreens';
import { Badge, RatingStars, Button, Card } from '../../components/ui';
import { PAYMENT_META, PaymentMethodIcon } from '../../components/payments/paymentMeta';

const CarWashDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getBusiness, getBusinessReviews, getCurrentUser } = useStore();
  const allUsers = useStore(s => s.users);
  const business = getBusiness(id!);
  const reviews = getBusinessReviews(id!);
  const user = getCurrentUser();
  const [liked, setLiked] = useState(false);
  const [activeTab, setActiveTab] = useState<'servicios' | 'galeria' | 'horarios' | 'resenas'>('servicios');
  const [helpfulIds, setHelpfulIds] = useState<string[]>([]);
  const { loading } = usePageLoad(650);

  if (loading) return <CarWashDetailSkeleton />;

  if (!business) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 gap-3">
      <Droplets size={40} className="text-gray-300" />
      <p className="text-gray-500 font-semibold">Negocio no encontrado</p>
      <Button size="sm" onClick={() => navigate('/home')} className="rounded-full">Volver al mapa</Button>
    </div>
  );

  const isOpen    = isBusinessOpen(business.schedule);
  const closeTime = getCloseTime(business.schedule);
  const activeServices = business.services.filter(s => s.isActive).sort((a,b) => a.order - b.order);
  const minPrice  = activeServices.length ? Math.min(...activeServices.map(s => s.price)) : 0;
  const avgRating = reviews.length ? reviews.reduce((s,r) => s + r.rating, 0) / reviews.length : business.rating;

  const toggleHelpful = (rid: string) =>
    setHelpfulIds(h => h.includes(rid) ? h.filter(x => x !== rid) : [...h, rid]);

  const handleShare = () => {
    const url = `${window.location.origin}/carwash/${business.id}`;
    if (navigator.share) navigator.share({ title: business.name, url }).catch(() => {});
    else { navigator.clipboard?.writeText(url); toast.success('Enlace copiado'); }
  };

  const TABS: { key: typeof activeTab; label: string; icon: React.ElementType }[] = [
    { key: 'servicios', label: 'Servicios',  icon: Droplets },
    { key: 'galeria',   label: 'Galería',    icon: Car },
    { key: 'horarios',  label: 'Horarios',   icon: Clock },
    { key: 'resenas',   label: 'Reseñas',    icon: Star },
  ];

  return (
    <div className="min-h-screen bg-white pb-28">
      {/* Cover image */}
      <div className="relative h-60">
        <img onError={handleImgError} src={business.photos[0]} alt={business.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent" />
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-4">
          <button onClick={() => navigate(-1)} className="w-9 h-9 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow">
            <ChevronLeft size={18} className="text-gray-700" />
          </button>
          <div className="flex gap-2">
            <button onClick={handleShare} className="w-9 h-9 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow">
              <Share2 size={15} className="text-gray-700" />
            </button>
            <button onClick={() => { setLiked(l => !l); toast.success(liked ? 'Eliminado de favoritos' : 'Guardado en favoritos'); }}
              className="w-9 h-9 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow">
              <Heart size={15} className={liked ? 'text-red-500 fill-red-500' : 'text-gray-700'} />
            </button>
          </div>
        </div>
        {business.membership !== 'free' && (
          <div className="absolute bottom-3 left-4 flex items-center gap-1.5 bg-black/60 text-white text-xs font-bold px-2.5 py-1 rounded-full backdrop-blur">
            <Crown size={11} /> Plan {business.membership.toUpperCase()}
          </div>
        )}
      </div>

      {/* Logo + title */}
      <div className="px-4 -mt-8 relative z-10">
        <div className="w-16 h-16 bg-white rounded-2xl shadow-lg border-2 border-gray-100 flex items-center justify-center overflow-hidden">
          {business.logo
            ? <img onError={handleImgError} src={business.logo} alt="" className="w-full h-full object-cover" />
            : <div className="w-full h-full bg-[#EFF6FF] flex items-center justify-center"><Droplets size={24} className="text-[#2563EB]" /></div>}
        </div>
        {business.isVerified && (
          <div className="absolute left-12 top-12 w-5 h-5 bg-[#2563EB] rounded-full flex items-center justify-center border-2 border-white">
            <CheckCircle2 size={11} className="text-white fill-white" />
          </div>
        )}
      </div>

      <div className="px-4 pt-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-gray-900">{business.name}</h1>
            <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
              <MapPin size={12} /> {business.address}
            </p>
          </div>
        </div>

        {/* Rating + quick stats */}
        <div className="flex items-center gap-4 mt-3">
          <div className="flex items-center gap-1.5">
            <RatingStars rating={avgRating} size={14} />
            <span className="text-sm font-bold text-gray-800">{avgRating.toFixed(1)}</span>
            <span className="text-xs text-gray-400">({business.totalReviews})</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Clock size={12} /> {isOpen ? (
              <span className="text-green-600 font-semibold">Abierto · Cierra {closeTime}</span>
            ) : (
              <span className="text-red-500 font-semibold">Cerrado</span>
            )}
          </div>
        </div>

        {/* Info cards */}
        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <div className="bg-gray-50 rounded-2xl p-3 flex items-center gap-2.5">
            <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
              <FileText size={15} className="text-[#2563EB]" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-semibold uppercase">RUC</p>
              <p className="text-sm font-bold text-gray-800">{business.ruc}</p>
            </div>
          </div>
          <div className="bg-gray-50 rounded-2xl p-3 flex items-center gap-2.5">
            <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center shrink-0">
              <ShieldCheck size={15} className="text-green-500" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-semibold uppercase">Estado</p>
              <p className="text-sm font-bold text-green-600">{business.isVerified ? 'Verificado' : 'Registrado'}</p>
            </div>
          </div>
          {business.phone && (
            <div className="bg-gray-50 rounded-2xl p-3 flex items-center gap-2.5">
              <div className="w-9 h-9 bg-purple-50 rounded-xl flex items-center justify-center shrink-0">
                <Phone size={15} className="text-purple-500" />
              </div>
              <div>
                <p className="text-[10px] text-gray-400 font-semibold uppercase">Teléfono</p>
                <p className="text-sm font-bold text-gray-800">{business.phone}</p>
              </div>
            </div>
          )}
          <div className="bg-gray-50 rounded-2xl p-3 flex items-center gap-2.5">
            <div className="w-9 h-9 bg-orange-50 rounded-xl flex items-center justify-center shrink-0">
              <CreditCard size={15} className="text-orange-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] text-gray-400 font-semibold uppercase">Pagos</p>
              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                {business.acceptedPayments.map(p => (
                  <span key={p} className={cn('inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold', PAYMENT_META[p].soft, PAYMENT_META[p].color)}>
                    <PaymentMethodIcon method={p} size={10} className={PAYMENT_META[p].color} /> {PAYMENT_META[p].shortLabel}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        {business.description && (
          <p className="text-sm text-gray-600 leading-relaxed mt-4 border-l-4 border-[#2563EB] pl-3 py-1">
            {business.description}
          </p>
        )}

        {/* Tab navigation */}
        <div className="flex gap-1 mt-5 bg-gray-100 rounded-2xl p-1">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setActiveTab(key)}
              className={cn('flex-1 flex flex-col items-center gap-0.5 py-2 rounded-xl text-[10px] font-bold transition-all',
                activeTab === key ? 'bg-white text-[#2563EB] shadow-sm' : 'text-gray-400')}>
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="mt-4">

          {/* SERVICIOS */}
          {activeTab === 'servicios' && (
            <div className="space-y-3">
              {activeServices.map(svc => (
                <Card key={svc.id} className="p-4 flex items-start gap-3">
                  <div className="w-10 h-10 bg-[#EFF6FF] rounded-xl flex items-center justify-center shrink-0">
                    {svc.category === 'Lavado' ? <Droplets size={17} className="text-[#2563EB]" />
                     : svc.category === 'Detallado' ? <Wrench size={17} className="text-purple-500" />
                     : svc.category === 'Especial' ? <Zap size={17} className="text-orange-500" />
                     : <Car size={17} className="text-gray-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-gray-900 text-sm">{svc.name}</h3>
                      <span className="text-[#2563EB] font-extrabold">{formatCurrency(svc.price)}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{svc.description}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Clock size={11} /> {svc.duration} min
                      </span>
                      <Badge color="blue" className="text-[10px]">{svc.category}</Badge>
                    </div>
                  </div>
                </Card>
              ))}
              {activeServices.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-8">Sin servicios activos.</p>
              )}
              {user?.membership !== 'free' && (
                <div className="mt-2 bg-green-50 border border-green-200 rounded-2xl p-3 flex items-center gap-2.5">
                  <ShieldCheck size={16} className="text-green-500 shrink-0" />
                  <p className="text-xs text-green-700 font-semibold">
                    Plan {user?.membership.toUpperCase()}: {user?.membership === 'pro' ? '10%' : '20%'} de descuento en todos los servicios.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* GALERÍA */}
          {activeTab === 'galeria' && (
            <div>
              <div className="grid grid-cols-2 gap-2">
                {business.photos.map((photo, i) => (
                  <motion.img key={i} src={photo} alt=""
                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                    className={cn('rounded-2xl object-cover bg-gray-100', i === 0 ? 'col-span-2 h-48' : 'h-32')} />
                ))}
              </div>
              {business.photos.length < 3 && (
                <div className="mt-3 text-center">
                  <p className="text-xs text-gray-400">Este negocio aún no tiene galería completa.</p>
                </div>
              )}
            </div>
          )}

          {/* HORARIOS */}
          {activeTab === 'horarios' && (
            <div className="space-y-2">
              {business.schedule.map((slot, i) => {
                const isToday = new Date().toLocaleDateString('es-PE', { weekday: 'long' }).toLowerCase() === slot.day.toLowerCase();
                return (
                  <div key={i} className={cn('flex items-center justify-between px-4 py-3 rounded-2xl border',
                    isToday ? 'bg-[#EFF6FF] border-[#BFDBFE]' : 'bg-white border-gray-100')}>
                    <div className="flex items-center gap-2">
                      {isToday && <div className="w-2 h-2 bg-[#2563EB] rounded-full" />}
                      <span className={cn('text-sm font-semibold', isToday ? 'text-[#2563EB]' : 'text-gray-700')}>{slot.day}</span>
                      {isToday && <Badge color="blue" className="text-[9px]">Hoy</Badge>}
                    </div>
                    {slot.closed ? (
                      <span className="text-sm text-red-500 font-semibold">Cerrado</span>
                    ) : (
                      <span className="text-sm font-bold text-gray-800">{slot.open} – {slot.close}</span>
                    )}
                  </div>
                );
              })}
              <div className="mt-3 bg-amber-50 rounded-2xl p-3 flex items-start gap-2">
                <Info size={14} className="text-amber-500 mt-0.5 shrink-0" />
                <p className="text-xs text-amber-700">{business.cancellationPolicy}</p>
              </div>
            </div>
          )}

          {/* RESEÑAS */}
          {activeTab === 'resenas' && (
            <div>
              {/* Rating summary */}
              <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-5 mb-4">
                <div className="text-center">
                  <p className="text-4xl font-extrabold text-gray-900">{avgRating.toFixed(1)}</p>
                  <RatingStars rating={avgRating} size={14} />
                  <p className="text-xs text-gray-400 mt-1">{business.totalReviews} reseñas</p>
                </div>
                <div className="flex-1 space-y-1">
                  {[5,4,3,2,1].map(star => {
                    const count = reviews.filter(r => Math.round(r.rating) === star).length;
                    const pct   = reviews.length ? (count / reviews.length) * 100 : 0;
                    return (
                      <div key={star} className="flex items-center gap-2">
                        <span className="text-xs text-gray-400 w-3">{star}</span>
                        <Star size={10} className="text-yellow-400 fill-yellow-400 shrink-0" />
                        <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                          <div className="bg-yellow-400 rounded-full h-1.5 transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-gray-400 w-4">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Reviews list */}
              {reviews.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">Sé el primero en dejar una reseña.</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map(review => {
                    const reviewer  = allUsers.find(u => u.id === review.customerId);
                    const helpful   = helpfulIds.includes(review.id);
                    return (
                      <div key={review.id} className="border-b border-gray-100 pb-4 last:border-0">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 bg-[#2563EB]/10 rounded-full flex items-center justify-center text-sm font-bold text-[#2563EB]">
                              {reviewer?.name.charAt(0) || 'U'}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-gray-900">{reviewer?.name || 'Usuario'}</p>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <RatingStars rating={review.rating} size={11} />
                                {review.isVerified && <Badge color="blue" className="text-[9px]">Verificado</Badge>}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs text-gray-400">{formatRelativeTime(review.createdAt)}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-2 leading-relaxed">{review.comment}</p>
                        {review.photos.length > 0 && (
                          <div className="flex gap-2 mt-2">
                            {review.photos.map((p, i) => (
                              <img onError={handleImgError} key={i} src={p} alt="" className="w-20 h-14 rounded-xl object-cover" />
                            ))}
                          </div>
                        )}
                        {review.response && (
                          <div className="mt-2.5 ml-3 pl-3 border-l-2 border-[#2563EB]/30 bg-blue-50/40 rounded-r-xl p-2">
                            <p className="text-xs font-bold text-[#2563EB]">Respuesta del negocio</p>
                            <p className="text-xs text-gray-600 mt-0.5 italic">{review.response}</p>
                          </div>
                        )}
                        <button onClick={() => toggleHelpful(review.id)}
                          className={cn('mt-2.5 flex items-center gap-1.5 text-xs font-semibold', helpful ? 'text-[#2563EB]' : 'text-gray-400')}>
                          <ThumbsUp size={12} className={helpful ? 'fill-[#2563EB]' : ''} />
                          Útil {helpful ? '(1)' : ''}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sticky bottom CTA */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-100 px-4 py-3.5 flex items-center justify-between shadow-2xl z-30">
        <div>
          <span className="text-[10px] text-gray-400 font-semibold uppercase">Desde</span>
          <p className="text-xl font-extrabold text-gray-900">{formatCurrency(minPrice)}</p>
        </div>
        <div className="flex gap-2">
          {business.phone && (
            <a href={`tel:${business.phone.replace(/\D/g, '')}`}
              className="w-11 h-11 border-2 border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-50">
              <Phone size={16} className="text-gray-500" />
            </a>
          )}
          <Button variant="orange" size="lg" onClick={() => navigate(`/reserve/${business.id}`)} className="px-8 rounded-full">
            Reservar Ahora
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CarWashDetailPage;
