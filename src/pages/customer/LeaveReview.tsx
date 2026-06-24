import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Camera, X, ThumbsUp, ThumbsDown, CheckCircle, Star, Droplets, Clock, CalendarCheck, Shield, Zap, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useStore } from '../../stores/appStore';
import { Button, Textarea, RatingStars } from '../../components/ui';
import { cn, handleImgError, formatLongDate } from '../../utils';
import { useApiCall } from '../../hooks/useApiCall';
import type { Review } from '../../types';

const PLACEHOLDER_PHOTO = 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=300';

const RATING_CONFIG = [
  { stars: 1, label: 'Muy malo', color: 'text-red-500', desc: 'No cumplió las expectativas básicas.' },
  { stars: 2, label: 'Malo', color: 'text-orange-500', desc: 'Varios aspectos por mejorar.' },
  { stars: 3, label: 'Regular', color: 'text-yellow-500', desc: 'Servicio aceptable, nada destacable.' },
  { stars: 4, label: 'Bueno', color: 'text-blue-500', desc: 'Buen servicio, lo recomendaría.' },
  { stars: 5, label: 'Excelente', color: 'text-green-500', desc: '¡Muy bueno, lo recomiendo!' },
];

const QUICK_TAGS = [
  { label: 'Puntualidad', icon: Clock },
  { label: 'Limpieza', icon: Droplets },
  { label: 'Atención', icon: Award },
  { label: 'Seguridad', icon: Shield },
  { label: 'Rapidez', icon: Zap },
  { label: 'Precio justo', icon: Star },
];

const LeaveReviewPage: React.FC = () => {
  const { reservationId } = useParams<{ reservationId: string }>();
  const navigate = useNavigate();
  const { reservations, getBusiness, getCurrentUser, addReview } = useStore();
  const user = getCurrentUser();
  const reservation = reservations.find(r => r.id === reservationId);
  const business = reservation ? getBusiness(reservation.businessId) : null;
  const service = business?.services.find(s => s.id === reservation?.serviceId);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [recommend, setRecommend] = useState<boolean | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const { run: runPublish, loading: publishing } = useApiCall<void>();

  if (!reservation || !business || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-gray-50">
        <Star size={40} className="text-gray-300" />
        <p className="text-gray-500 font-semibold">Reserva no encontrada</p>
        <Button size="sm" onClick={() => navigate('/my-reservations')} className="rounded-full">Volver</Button>
      </div>
    );
  }

  const ratingCfg = RATING_CONFIG.find(r => r.stars === rating);
  const toggleTag = (tag: string) => setSelectedTags(t => t.includes(tag) ? t.filter(x => x !== tag) : [...t, tag]);

  const handleAddPhoto = () => {
    if (photos.length >= 3) { toast.error('Máximo 3 fotos'); return; }
    setPhotos(p => [...p, PLACEHOLDER_PHOTO]);
    toast.success('Foto de muestra añadida');
  };

  const handlePublish = () => {
    if (rating === 0) { toast.error('Selecciona al menos 1 estrella'); return; }
    if (comment.trim().length < 10) { toast.error('Escribe al menos 10 caracteres en tu comentario'); return; }
    if (recommend === null) { toast.error('Indica si recomendarías este carwash'); return; }

    const sentiment: Review['sentiment'] = rating >= 4 ? 'Positivo' : rating === 3 ? 'Neutral' : 'Crítico';
    const tagNote = selectedTags.length ? ` Destacado: ${selectedTags.join(', ')}.` : '';
    const review: Review = {
      id: `rv${Date.now()}`, reservationId: reservation.id, customerId: user.id,
      businessId: business.id, rating, comment: comment.trim() + tagNote,
      serviceName: service?.name || '', recommend, photos,
      sentiment, reported: false, createdAt: new Date().toISOString().split('T')[0], isVerified: true,
    };
    runPublish(
      () => addReview(review),
      { loadingMsg: 'Publicando tu reseña…', successMsg: '¡Reseña publicada! Gracias por tu opinión.', minMs: 900,
        onSuccess: () => navigate('/my-reservations') }
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 pt-4 pb-3 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="p-1.5 -ml-1.5 rounded-lg hover:bg-gray-100">
          <ChevronLeft size={20} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-extrabold text-gray-900">Dejar Reseña</h1>
      </div>

      <div className="px-4 pt-4 space-y-6">
        {/* Business info card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-3">
          <img onError={handleImgError} src={business.photos[0]} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900">{business.name}</p>
            <p className="text-xs text-gray-500 mt-0.5">{service?.name}</p>
            <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
              <span className="flex items-center gap-1"><CalendarCheck size={10} /> {formatLongDate(reservation.date)}</span>
              <span className="flex items-center gap-1"><Clock size={10} /> {reservation.time}</span>
            </div>
          </div>
          <div className="bg-green-50 rounded-xl px-2.5 py-1.5 text-center shrink-0">
            <CheckCircle size={14} className="text-green-500 mx-auto" />
            <p className="text-[9px] text-green-600 font-bold mt-0.5">Completado</p>
          </div>
        </div>

        {/* Star rating */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 text-center">
          <h2 className="text-lg font-extrabold text-gray-900 mb-4">¿Cómo fue tu experiencia?</h2>
          <div className="flex justify-center gap-2 mb-3">
            {[1,2,3,4,5].map(i => (
              <motion.button key={i} whileTap={{ scale: 1.2 }} whileHover={{ scale: 1.15 }} onClick={() => setRating(i)}>
                <Star size={40} className={cn('transition-colors', i <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200')} />
              </motion.button>
            ))}
          </div>
          {ratingCfg ? (
            <motion.div key={rating} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
              <p className={cn('text-base font-extrabold', ratingCfg.color)}>{ratingCfg.label}</p>
              <p className="text-sm text-gray-500 mt-1">{ratingCfg.desc}</p>
            </motion.div>
          ) : (
            <p className="text-sm text-gray-400">Toca las estrellas para calificar</p>
          )}
        </div>

        {/* Quick tags */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <p className="text-sm font-bold text-gray-800 mb-3">¿Qué destacarías? (opcional)</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_TAGS.map(({ label, icon: Icon }) => (
              <button key={label} onClick={() => toggleTag(label)}
                className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all',
                  selectedTags.includes(label) ? 'bg-[#2563EB] border-[#2563EB] text-white' : 'border-gray-200 text-gray-600 hover:border-gray-300')}>
                <Icon size={11} /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Comment */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-bold text-gray-800">Cuéntanos más detalles</label>
            <span className={cn('text-xs', comment.length > 450 ? 'text-red-500' : 'text-gray-400')}>{comment.length}/500</span>
          </div>
          <Textarea
            placeholder="¿Qué te pareció el servicio? ¿Hubo algo que destacar o mejorar?"
            rows={5} maxLength={500} value={comment} onChange={e => setComment(e.target.value)}
          />
          {comment.length < 10 && comment.length > 0 && (
            <p className="text-xs text-orange-500 mt-1">Escribe al menos 10 caracteres para publicar.</p>
          )}
        </div>

        {/* Photos */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-bold text-gray-800">Agregar fotos (Máx. 3)</label>
            <span className="text-xs text-gray-400">{photos.length} / 3</span>
          </div>
          <div className="flex gap-3">
            {photos.length < 3 && (
              <button onClick={handleAddPhoto}
                className="w-24 h-24 rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-1.5 text-gray-400 hover:border-[#2563EB] hover:text-[#2563EB] transition-colors">
                <Camera size={20} />
                <span className="text-xs font-semibold">Subir</span>
              </button>
            )}
            {photos.map((p, i) => (
              <div key={i} className="relative w-24 h-24 rounded-2xl overflow-hidden">
                <img onError={handleImgError} src={p} alt="" className="w-full h-full object-cover" />
                <button onClick={() => setPhotos(ph => ph.filter((_, j) => j !== i))}
                  className="absolute top-1 right-1 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center">
                  <X size={12} className="text-white" />
                </button>
              </div>
            ))}
            {photos.length < 2 && Array.from({ length: 2 - photos.length }).map((_, i) => (
              <div key={i} className="w-24 h-24 rounded-2xl bg-gray-50 border-2 border-dashed border-gray-100" />
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-2">Las fotos ayudan a otros usuarios a elegir con más confianza.</p>
        </div>

        {/* Recommend */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <label className="text-sm font-bold text-gray-800 mb-3 block">¿Recomendarías este carwash?</label>
          <div className="grid grid-cols-2 gap-3">
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => setRecommend(true)}
              className={cn('flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-sm transition-all border-2',
                recommend === true ? 'bg-green-500 border-green-500 text-white' : 'bg-green-50 border-green-200 text-green-600')}>
              <ThumbsUp size={18} /> Sí, lo recomiendo
            </motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => setRecommend(false)}
              className={cn('flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-sm transition-all border-2',
                recommend === false ? 'bg-gray-600 border-gray-600 text-white' : 'bg-gray-100 border-gray-200 text-gray-500')}>
              <ThumbsDown size={18} /> No por ahora
            </motion.button>
          </div>
        </div>

        {/* Preview of what will be published */}
        {rating > 0 && comment.trim().length > 0 && (
          <div className="bg-[#EFF6FF] rounded-2xl border border-[#BFDBFE] p-4">
            <p className="text-xs font-bold text-[#2563EB] mb-2">Vista previa de tu reseña</p>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 bg-[#2563EB]/10 rounded-full flex items-center justify-center text-xs font-bold text-[#2563EB]">
                {user.name.charAt(0)}
              </div>
              <div>
                <p className="text-xs font-bold text-gray-800">{user.name}</p>
                <RatingStars rating={rating} size={11} />
              </div>
            </div>
            <p className="text-xs text-gray-600 italic line-clamp-2">"{comment}"</p>
          </div>
        )}
      </div>

      {/* Bottom button */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-100 px-4 py-4 z-30 shadow-2xl">
        <Button variant="primary" size="full" onClick={handlePublish} loading={publishing} className="rounded-full gap-2 py-4">
          <CheckCircle size={18} /> Publicar Reseña
        </Button>
      </div>
    </div>
  );
};

export default LeaveReviewPage;
