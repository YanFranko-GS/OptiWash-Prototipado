import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, Navigation, Star, CheckCircle2, Car, Droplets, Crown, Zap, Wrench, ShieldCheck, Clock, MapPin, RotateCcw } from 'lucide-react';
import { useStore } from '../../stores/appStore';
import { calcDistance, formatDistance, cn, handleImgError } from '../../utils';
import { Skeleton } from '../../components/ui';
import { usePageLoad } from '../../hooks/usePageLoad';
import { BusinessCardSkeleton } from '../../components/SkeletonScreens';
import type { Business } from '../../types';

// Fix Leaflet icons
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const premiumIcon = L.divIcon({
  html: `<div style="background:#1E293B;color:white;width:36px;height:42px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,0.4)"><svg style="transform:rotate(45deg)" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/></svg></div>`,
  iconSize: [36, 42], iconAnchor: [18, 42], popupAnchor: [0, -42], className: '',
});

const normalIcon = L.divIcon({
  html: `<div style="background:#2563EB;width:28px;height:33px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 8px rgba(37,99,235,0.5)"><div style="width:6px;height:6px;background:white;border-radius:50%;transform:rotate(45deg)"></div></div>`,
  iconSize: [28, 33], iconAnchor: [14, 33], popupAnchor: [0, -33], className: '',
});

function MapRecenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => { map.setView([lat, lng], map.getZoom()); }, [lat, lng, map]);
  return null;
}

const DEFAULT_LAT = -12.1191;
const DEFAULT_LNG = -77.0289;

/**
 * Genera coordenadas dinámicas para cada negocio alrededor de la ubicación del usuario.
 * Usa un hash simple del business ID como seed para que las posiciones sean consistentes
 * entre re-renders, pero varíen entre negocios.
 */
function generateNearbyCoords(
  userLat: number,
  userLng: number,
  businessId: string,
  index: number,
): { lat: number; lng: number } {
  // Seed basado en el ID del negocio para consistencia
  let seed = 0;
  for (let i = 0; i < businessId.length; i++) {
    seed = ((seed << 5) - seed + businessId.charCodeAt(i)) | 0;
  }
  seed = Math.abs(seed);

  // Radio entre 0.5km y 4km, convertido a grados (~0.009° por km en latitud)
  const KM_TO_DEG_LAT = 0.009;
  const KM_TO_DEG_LNG = 0.009 / Math.cos((userLat * Math.PI) / 180);

  // Distribuir en ángulos uniformes con algo de variación
  const baseAngle = ((index * 137.508) + (seed % 360)) * (Math.PI / 180); // ángulo dorado
  const radiusKm = 0.5 + ((seed % 1000) / 1000) * 3.5; // 0.5 – 4.0 km

  const offsetLat = Math.cos(baseAngle) * radiusKm * KM_TO_DEG_LAT;
  const offsetLng = Math.sin(baseAngle) * radiusKm * KM_TO_DEG_LNG;

  return {
    lat: userLat + offsetLat,
    lng: userLng + offsetLng,
  };
}

/** Umbral: si el usuario está a más de 10km de la ubicación default, reubicar los pines */
const REPOSITION_THRESHOLD_KM = 10;

// Business card at bottom (PDF page 4)
const BusinessBottomCard: React.FC<{ business: Business; distance: number }> = ({ business, distance }) => {
  const navigate = useNavigate();
  const minPrice = Math.min(...business.services.filter(s => s.isActive).map(s => s.price));
  const activeCount = business.services.filter(s => s.isActive).length;

  // Calcula el próximo horario disponible hoy o mañana
  const nextSlot = useMemo(() => {
    const DAY_NAMES = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
    const now = new Date();
    for (let offset = 0; offset <= 1; offset++) {
      const d = new Date(now);
      d.setDate(now.getDate() + offset);
      const dayName = DAY_NAMES[d.getDay()];
      const sched = business.schedule.find(s => s.day === dayName);
      if (!sched || sched.closed) continue;
      const [openH, openM] = sched.open.split(':').map(Number);
      const [closeH] = sched.close.split(':').map(Number);
      const startH = offset === 0 ? Math.max(openH, now.getHours() + 1) : openH;
      if (startH < closeH) {
        const label = offset === 0 ? 'Hoy' : 'Mañana';
        return `${label} ${String(startH).padStart(2,'0')}:${String(openM).padStart(2,'0')}`;
      }
    }
    return null;
  }, [business.schedule]);

  return (
    <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      <div className="p-4">
        <div className="flex gap-3">
          <img onError={handleImgError} src={business.photos[0]} alt={business.name}
            className="w-20 h-20 rounded-xl object-cover shrink-0 bg-gray-100" />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-1">
              <div className="min-w-0">
                <h3 className="font-bold text-gray-900 text-base leading-tight truncate">{business.name}</h3>
                <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                  <MapPin size={11} /> {formatDistance(distance)} · {business.totalReviews} reseñas
                </p>
              </div>
              {business.isVerified && <CheckCircle2 size={18} className="text-[#2563EB] shrink-0 mt-0.5" strokeWidth={2} />}
            </div>
            <div className="mt-2 flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-400 uppercase font-semibold block">Desde</span>
                <p className="text-xl font-extrabold text-[#2563EB]">S/{minPrice}</p>
              </div>
              <button onClick={() => navigate(`/carwash/${business.id}`)}
                className="bg-[#2563EB] text-white px-5 py-2.5 rounded-full text-sm font-bold shadow hover:bg-[#1D4ED8] transition-colors">
                Reservar
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* Bottom strip */}
      <div className="bg-gray-50 px-4 py-2.5 flex items-center justify-between border-t border-gray-100">
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          {nextSlot ? (
            <><Clock size={12} className="text-[#2563EB]" /> Próximo: <span className="font-semibold text-gray-700">{nextSlot}</span></>
          ) : (
            <><Clock size={12} /> {activeCount} servicio{activeCount !== 1 ? 's' : ''} disponible{activeCount !== 1 ? 's' : ''}</>
          )}
        </div>
        {business.membership !== 'free' && (
          <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-gray-200 flex items-center gap-1">
            {business.membership === 'max' ? <Crown size={10} /> : <Star size={10} />}
            Plan {business.membership.toUpperCase()}
          </span>
        )}
      </div>
      {/* Service chips */}
      <div className="px-4 py-2 flex gap-2 flex-wrap border-t border-gray-50">
        {business.services.filter(s => s.isActive).slice(0, 3).map(s => (
          <span key={s.id} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-medium">{s.name}</span>
        ))}
      </div>
    </motion.div>
  );
};
const FILTER_TYPES = ['Básico', 'Completo', 'Tapicería', 'Motor', 'Premium'];
const FILTER_TYPE_ICONS: Record<string, React.ElementType> = {
  'Básico': Car, 'Completo': Droplets, 'Tapicería': Wrench, 'Motor': Zap, 'Premium': Crown,
};

export const FiltersPage: React.FC = () => {
  const navigate = useNavigate();
  const { filters, setFilters, resetFilters } = useStore();
  const [selectedTypes, setSelectedTypes] = useState<string[]>(filters.types);
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice);
  const [minRating, setMinRating] = useState(filters.minRating);
  const [maxDistance, setMaxDistance] = useState(filters.maxDistance);
  const [category, setCategory] = useState<'all' | 'pro' | 'verified'>(filters.category);

  const toggleType = (t: string) => setSelectedTypes(s => s.includes(t) ? s.filter(x => x !== t) : [...s, t]);

  return (
    <div className="min-h-screen bg-white">
      <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
        <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-gray-100">
          <Search size={0} className="hidden" />
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <h1 className="text-lg font-bold text-gray-900">Filtros</h1>
      </div>

      <div className="px-4 py-4 space-y-7">
        {/* Tipo de servicio */}
        <div>
          <h2 className="font-bold text-gray-900 mb-3">Tipo de servicio</h2>
          <div className="flex flex-wrap gap-2">
            {FILTER_TYPES.map(t => {
              const Icon = FILTER_TYPE_ICONS[t];
              return (
                <button key={t} onClick={() => toggleType(t)}
                  className={cn('px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all flex items-center gap-1.5',
                    selectedTypes.includes(t) ? 'bg-[#2563EB] border-[#2563EB] text-white' : 'border-gray-200 text-gray-600 hover:border-gray-300')}>
                  <Icon size={13} /> {t}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rango de precio */}
        <div>
          <h2 className="font-bold text-gray-900 mb-3">Rango de precio (S/)</h2>
          <div className="text-center mb-2">
            <span className="text-[#2563EB] text-xl font-bold">S/ {maxPrice}</span>
            <span className="text-xs text-gray-400 block">MÁXIMO ESTIMADO</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">S/ 15</span>
            <input type="range" min={15} max={100} value={maxPrice} onChange={e => setMaxPrice(+e.target.value)}
              className="flex-1 accent-[#2563EB]" />
            <span className="text-xs text-gray-400">S/ 100</span>
          </div>
        </div>

        {/* Calificación mínima */}
        <div>
          <h2 className="font-bold text-gray-900 mb-3">Calificación mínima</h2>
          <div className="flex items-center gap-3 p-3 border border-gray-200 rounded-2xl">
            <div className="flex gap-1">
              {[1,2,3,4,5].map(i => (
                <button key={i} onClick={() => setMinRating(i === minRating ? 0 : i)}>
                  <Star size={24} className={i <= minRating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                </button>
              ))}
            </div>
            <span className="font-bold text-gray-800 ml-auto">{minRating > 0 ? `${minRating}.0+` : 'Cualquiera'}</span>
          </div>
        </div>

        {/* Distancia máxima */}
        <div>
          <h2 className="font-bold text-gray-900 mb-3">Distancia máxima</h2>
          <div className="flex items-center gap-2 mb-2">
            <MapPin size={14} className="text-gray-400" />
            <span className="text-gray-400 text-sm">Radio de búsqueda</span>
            <span className="ml-auto bg-gray-100 text-gray-700 font-bold text-sm px-3 py-1 rounded-full">{maxDistance} km</span>
          </div>
          <input type="range" min={1} max={20} value={maxDistance} onChange={e => setMaxDistance(+e.target.value)}
            className="w-full accent-[#2563EB]" />
        </div>

        {/* Categoría del negocio */}
        <div>
          <h2 className="font-bold text-gray-900 mb-3">Categoría del negocio</h2>
          <div className="space-y-2">
            {[
              { id: 'all', icon: Car, label: 'Mostrar todos', desc: 'Ver todos los negocios cercanos' },
              { id: 'pro', icon: Crown, label: 'Solo Pro & Max', desc: 'Negocios con beneficios exclusivos', badge: 'Premium' },
              { id: 'verified', icon: ShieldCheck, label: 'Solo verificados', desc: 'Filtro de confianza garantizada', checkbox: true },
            ].map(opt => {
              const Icon = opt.icon;
              return (
                <div key={opt.id} onClick={() => setCategory(opt.id as 'all' | 'pro' | 'verified')}
                  className={cn('flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition-all',
                    category === opt.id ? 'border-[#2563EB] bg-[#EFF6FF]' : 'border-gray-200')}>
                  <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                    <Icon size={16} className="text-gray-500" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-800">{opt.label}</span>
                      {opt.badge && <span className="bg-orange-100 text-orange-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full">{opt.badge}</span>}
                    </div>
                    <p className="text-xs text-gray-500">{opt.desc}</p>
                  </div>
                  {opt.checkbox ? (
                    <div className={cn('w-4 h-4 border-2 rounded flex items-center justify-center', category === opt.id ? 'bg-[#2563EB] border-[#2563EB]' : 'border-gray-300')}>
                      {category === opt.id && <Check size={10} className="text-white" />}
                    </div>
                  ) : (
                    <div className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center', category === opt.id ? 'border-[#2563EB]' : 'border-gray-300')}>
                      {category === opt.id && <div className="w-2.5 h-2.5 bg-[#2563EB] rounded-full" />}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom buttons */}
      <div className="sticky bottom-0 bg-white border-t border-gray-100 px-4 py-4 flex gap-3">
        <button onClick={() => { resetFilters(); setSelectedTypes([]); setMaxPrice(100); setMinRating(0); setMaxDistance(20); setCategory('all'); }}
          className="flex-1 flex items-center justify-center gap-2 py-3 border-2 border-gray-200 rounded-full text-sm font-semibold text-gray-600 hover:bg-gray-50">
          <RotateCcw size={14} /> Restablecer
        </button>
        <button onClick={() => { setFilters({ types: selectedTypes, maxPrice, minRating, maxDistance, category }); navigate('/home'); }}
          className="flex-1 py-3 bg-[#2563EB] text-white rounded-full text-sm font-bold hover:bg-[#1D4ED8]">
          Aplicar Filtros
        </button>
      </div>
    </div>
  );
};

// Check icon for filters
function Check({ size, className }: { size: number; className?: string }) {
  return <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
}

// Filtering logic
function serviceMatchesType(svc: { name: string; category: string }, type: string): boolean {
  const name = svc.name.toLowerCase();
  switch (type) {
    case 'Básico': return name.includes('básico') || name.includes('basico') || name.includes('express');
    case 'Completo': return name.includes('completo');
    case 'Tapicería': return svc.category === 'Detallado' || name.includes('tapicer');
    case 'Motor': return name.includes('motor');
    case 'Premium': return svc.category === 'Especial' || name.includes('premium');
    default: return false;
  }
}

// ─── Main Home page (PDF page 4) ──────────────────────────────────────────────
const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { businesses, filters } = useStore();
  const [userLat, setUserLat] = useState(DEFAULT_LAT);
  const [userLng, setUserLng] = useState(DEFAULT_LNG);
  const [search, setSearch] = useState('');
  const [selectedBiz, setSelectedBiz] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 600);
    navigator.geolocation?.getCurrentPosition(
      pos => { setUserLat(pos.coords.latitude); setUserLng(pos.coords.longitude); },
      () => {}
    );
  }, []);

  // Determinar si debemos reubicar los pines dinámicamente
  const shouldReposition = useMemo(() => {
    const distFromDefault = calcDistance(userLat, userLng, DEFAULT_LAT, DEFAULT_LNG);
    return distFromDefault > REPOSITION_THRESHOLD_KM;
  }, [userLat, userLng]);

  const activeFilterCount = useMemo(() => {
    let n = 0;
    if (filters.types.length > 0) n++;
    if (filters.maxPrice < 100) n++;
    if (filters.minRating > 0) n++;
    if (filters.maxDistance < 20) n++;
    if (filters.category !== 'all') n++;
    return n;
  }, [filters]);

  const approvedBiz = useMemo(() => businesses
    .filter(b => b.status === 'approved')
    .map((b, index) => {
      // Si el usuario está lejos de Lima (datos mock), reposicionar pines alrededor suyo
      const coords = shouldReposition
        ? generateNearbyCoords(userLat, userLng, b.id, index)
        : { lat: b.lat, lng: b.lng };
      return {
        ...b,
        lat: coords.lat,
        lng: coords.lng,
        distance: calcDistance(userLat, userLng, coords.lat, coords.lng),
      };
    })
    .filter(b => !search || b.name.toLowerCase().includes(search.toLowerCase()) || b.district.toLowerCase().includes(search.toLowerCase()))
    .filter(b => b.distance <= filters.maxDistance)
    .filter(b => b.rating >= filters.minRating)
    .filter(b => {
      const activeServices = b.services.filter(s => s.isActive);
      if (activeServices.length === 0) return filters.maxPrice >= 100;
      return activeServices.some(s => s.price <= filters.maxPrice);
    })
    .filter(b => {
      if (filters.category === 'pro') return b.membership !== 'free';
      if (filters.category === 'verified') return b.isVerified;
      return true;
    })
    .filter(b => {
      if (filters.types.length === 0) return true;
      const activeServices = b.services.filter(s => s.isActive);
      return filters.types.some(type => activeServices.some(s => serviceMatchesType(s, type)));
    })
    .sort((a, b) => a.distance - b.distance),
    [businesses, userLat, userLng, search, filters, shouldReposition]);

  return (
    <div className="relative h-screen flex flex-col">
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-20 px-3 pt-3 flex items-center gap-2">
        <button onClick={() => navigate('/home')}
          className="w-10 h-10 bg-[#1E293B] rounded-xl flex items-center justify-center shadow-lg shrink-0">
          <Droplets size={18} className="text-white" strokeWidth={2.25} />
        </button>
        <div className="flex-1 bg-white rounded-2xl shadow-lg flex items-center px-3 py-2.5 gap-2">
          <Search size={16} className="text-gray-400 shrink-0" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Nombre o distrito"
            className="flex-1 text-sm text-gray-700 outline-none placeholder-gray-400 bg-transparent" />
        </div>
        <button onClick={() => navigate('/filters')}
          className="relative w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg">
          <SlidersHorizontal size={18} className="text-gray-600" />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#2563EB] text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* No results message */}
      {!loading && approvedBiz.length === 0 && (
        <div className="absolute top-20 left-3 right-3 z-20 bg-white rounded-2xl shadow-lg p-4 text-center">
          <p className="text-sm font-bold text-gray-700">Sin resultados</p>
          <p className="text-xs text-gray-400 mt-1">Ningún carwash coincide con tus filtros actuales.</p>
          <button onClick={() => navigate('/filters')} className="mt-2 text-xs font-bold text-[#2563EB]">Ajustar filtros</button>
        </div>
      )}

      {/* Map - full height background */}
      <div className="flex-1 relative">
        {loading ? (
          <Skeleton className="w-full h-full rounded-none" />
        ) : (
          <MapContainer center={[userLat, userLng]} zoom={14} className="w-full h-full" style={{ zIndex: 1 }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MapRecenter lat={userLat} lng={userLng} />

            {/* User marker */}
            <Marker position={[userLat, userLng]}
              icon={L.divIcon({
                html: '<div style="background:#2563EB;width:14px;height:14px;border-radius:50%;border:3px solid white;box-shadow:0 0 0 3px rgba(37,99,235,0.3)"></div>',
                iconSize: [14, 14], iconAnchor: [7, 7], className: '',
              })}>
              <Popup><span className="text-xs font-medium">Tu ubicación</span></Popup>
            </Marker>

            {approvedBiz.map(b => (
              <Marker key={b.id} position={[b.lat, b.lng]}
                icon={b.membership !== 'free' ? premiumIcon : normalIcon}
                eventHandlers={{ click: () => setSelectedBiz(b) }}>
                <Popup>
                  <div className="min-w-[130px]">
                    <p className="font-bold text-sm">{b.name}</p>
                    <p className="text-xs text-gray-500">{formatDistance(b.distance)}</p>
                    <button onClick={() => navigate(`/carwash/${b.id}`)}
                      className="mt-1.5 w-full text-xs bg-[#2563EB] text-white px-2 py-1 rounded-lg font-semibold">
                      Ver detalle
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        )}

        {/* Selected business card — bottom-24 clears the 56px fixed nav with comfortable buffer */}
        {selectedBiz && !loading && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-24 left-4 right-4 z-10">
            <BusinessBottomCard
              business={selectedBiz}
              distance={calcDistance(userLat, userLng, selectedBiz.lat, selectedBiz.lng)}
            />
          </motion.div>
        )}
        {loading && (
          <div className="absolute bottom-24 left-4 right-4 z-10 bg-white rounded-2xl p-4 shadow-lg">
            <div className="flex gap-3 items-center">
              <BusinessCardSkeleton />
            </div>
          </div>
        )}

        {/* Compass button */}
        <button onClick={() => { navigator.geolocation?.getCurrentPosition(pos => { setUserLat(pos.coords.latitude); setUserLng(pos.coords.longitude); }); }}
          className="absolute top-20 right-4 z-10 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center">
          <Navigation size={18} className="text-[#2563EB]" />
        </button>
      </div>
    </div>
  );
};

export default HomePage;
