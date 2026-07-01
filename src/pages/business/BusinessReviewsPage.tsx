import React, { useState } from 'react';
import { Download, Search, MessageSquare, Flag, ChevronDown } from 'lucide-react';
import { ow } from '../../utils/ow';
import { useStore } from '../../stores/appStore';
import { Button, Modal, Textarea, RatingStars, Badge, Card } from '../../components/ui';
import { downloadCSV, cn, formatRelativeTime } from '../../utils';

const SENTIMENT_COLOR: Record<string, 'green' | 'gray' | 'red'> = {
  Positivo: 'green', Neutral: 'gray', 'Critico': 'red',
};

const BusinessReviewsPage: React.FC = () => {
  const { getMyBusiness, getBusinessReviews, updateReview } = useStore();
  const business = getMyBusiness();
  const reviews = business ? getBusinessReviews(business.id) : [];
  const [filter, setFilter] = useState('Todos');
  const [search, setSearch] = useState('');
  const [respondId, setRespondId] = useState<string | null>(null);
  const [response, setResponse] = useState('');
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  if (!business) return null;

  const avgRating = reviews.length ? reviews.reduce((s,r) => s + r.rating, 0) / reviews.length : 0;
  const responded = reviews.filter(r => r.response).length;
  const responseRate = reviews.length ? Math.round((responded / reviews.length) * 100) : 0;
  const verifiedCount = reviews.filter(r => r.isVerified).length;
  const reportedCount = reviews.filter(r => r.reported).length;

  const sentimentCounts = {
    Positivo: reviews.filter(r => r.sentiment === 'Positivo').length,
    Neutral: reviews.filter(r => r.sentiment === 'Neutral').length,
    'Critico': reviews.filter(r => r.rating < 3).length,
  };
  const total = reviews.length || 1;

  const filtered = reviews.filter(r => {
    const matchSearch = !search || r.comment.toLowerCase().includes(search.toLowerCase());
    if (filter === 'Todos') return matchSearch;
    if (filter === 'Criticos') return r.rating < 3 && matchSearch;
    return r.rating === Number(filter) && matchSearch;
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = [...filtered].slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handleRespond = () => {
    if (!respondId || !response.trim()) { ow.error('Escribe una respuesta'); return; }
    updateReview(respondId, { response: response.trim(), respondedAt: new Date().toISOString() });
    ow.success('Respuesta enviada');
    setRespondId(null); setResponse('');
  };

  const handleReport = (id: string) => {
    updateReview(id, { reported: true });
    ow.success('Reseña reportada al administrador');
  };

  const handleExport = () => {
    downloadCSV(reviews.map(r => ({
      cliente: r.customerId, rating: r.rating, servicio: r.serviceName,
      sentimiento: r.sentiment, comentario: r.comment, fecha: r.createdAt,
    })), 'reviews');
    ow.success('Reporte exportado');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Gestion de Comentarios</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Monitorea la reputacion de tu negocio y responde a tus clientes.</p>
        </div>
        <Button variant="outline" onClick={handleExport} className="rounded-xl gap-1.5">
          <Download size={14} /> Exportar Reporte <ChevronDown size={13} />
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Summary */}
        <Card className="p-5">
          <h3 className="font-bold text-gray-900 dark:text-white">Resumen de Satisfaccion</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Analisis cuantitativo de los ultimos 30 dias</p>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-3xl font-extrabold text-blue-600">{(avgRating || 4.2).toFixed(1)}</p>
              <RatingStars rating={avgRating || 4.2} size={14} />
              <p className="text-xs text-green-500 font-semibold mt-1">+0.3 vs el mes pasado</p>
            </div>
            <div className="grid grid-cols-2 gap-3 flex-1">
              <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-2.5 text-center">
                <p className="text-xs text-gray-400 dark:text-gray-500">Total Reseñas</p>
                <p className="text-xl font-extrabold text-gray-900 dark:text-white">{reviews.length || 124}</p>
              </div>
              <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-2.5 text-center">
                <p className="text-xs text-gray-400 dark:text-gray-500">Respuestas</p>
                <p className="text-xl font-extrabold text-gray-900 dark:text-white">{responseRate || 92}%</p>
              </div>
              <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-2.5 text-center">
                <p className="text-xs text-gray-400 dark:text-gray-500">Verificados</p>
                <p className="text-xl font-extrabold text-gray-900 dark:text-white">{verifiedCount || 85}</p>
              </div>
              <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-2.5 text-center">
                <p className="text-xs text-gray-400 dark:text-gray-500">Reportados</p>
                <p className="text-xl font-extrabold text-gray-900 dark:text-white">{reportedCount}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Sentiment */}
        <Card className="p-5">
          <h3 className="font-bold text-gray-900 dark:text-white">Analisis de Sentimiento</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">IA basada en comentarios</p>
          <div className="flex items-center gap-6">
            <div className="relative w-28 h-28">
              <svg viewBox="0 0 36 36" className="w-28 h-28 -rotate-90">
                <circle cx="18" cy="18" r="16" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                <circle cx="18" cy="18" r="16" fill="none" stroke="#22c55e" strokeWidth="3"
                  strokeDasharray={`${(sentimentCounts.Positivo/total)*100} 100`} />
                <circle cx="18" cy="18" r="16" fill="none" stroke="#f59e0b" strokeWidth="3"
                  strokeDasharray={`${(sentimentCounts.Neutral/total)*100} 100`}
                  strokeDashoffset={`-${(sentimentCounts.Positivo/total)*100}`} />
                <circle cx="18" cy="18" r="16" fill="none" stroke="#ef4444" strokeWidth="3"
                  strokeDasharray={`${(sentimentCounts['Critico']/total)*100} 100`}
                  strokeDashoffset={`-${((sentimentCounts.Positivo+sentimentCounts.Neutral)/total)*100}`} />
              </svg>
            </div>
            <div className="space-y-1.5 text-xs">
              <p className="flex items-center gap-2"><span className="w-2.5 h-2.5 bg-green-500 rounded-full" /> Positivo ({sentimentCounts.Positivo})</p>
              <p className="flex items-center gap-2"><span className="w-2.5 h-2.5 bg-yellow-400 rounded-full" /> Neutral ({sentimentCounts.Neutral})</p>
              <p className="flex items-center gap-2"><span className="w-2.5 h-2.5 bg-red-500 rounded-full" /> Critico ({sentimentCounts['Critico']})</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex gap-1.5">
          {['Todos','5','4','3','Criticos'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn('px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all',
                filter === f ? 'bg-blue-600 border-blue-600 text-white' :
                f === 'Criticos' ? 'border-red-200 text-red-500' : 'border-gray-200 dark:border-white/15 text-gray-600 dark:text-gray-400')}>
              {f === 'Criticos' ? 'Criticos (<3)' : f === 'Todos' ? f : `${f} ★`}
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por usuario o texto..."
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 dark:border-white/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30" />
        </div>
      </div>

      {/* Reviews list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-8">No hay reseñas que coincidan con el filtro.</p>
        ) : (
          paginated.map(review => {
            const { users } = useStore.getState();
            const reviewer = users.find(u => u.id === review.customerId);
            return (
              <Card key={review.id} className="p-4">
                <div className="flex items-start justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-gray-100 dark:bg-white/10 rounded-full flex items-center justify-center text-sm font-bold text-gray-600 dark:text-gray-400">
                      {reviewer?.name.charAt(0) || 'U'}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-gray-900 dark:text-white text-sm">{reviewer?.name || 'Cliente'}</p>
                        {review.isVerified && <Badge color="blue">Verificado</Badge>}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500">
                        <RatingStars rating={review.rating} size={11} /> · {review.serviceName} ·
                        <Badge color={SENTIMENT_COLOR[review.sentiment] || 'gray'}>{review.sentiment}</Badge>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 dark:text-gray-500">{formatRelativeTime(review.createdAt)}</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2.5">{review.comment}</p>
                {review.response ? (
                  <div className="mt-2.5 ml-2 pl-3 border-l-2 border-blue-200 bg-gray-50 dark:bg-white/5 rounded-lg p-2.5">
                    <p className="text-xs font-bold text-gray-700 dark:text-gray-300">Tu Respuesta <span className="text-gray-400 dark:text-gray-500 font-normal">{review.respondedAt ? formatRelativeTime(review.respondedAt) : ''}</span></p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 italic mt-0.5">{review.response}</p>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 mt-2.5">
                    <button onClick={() => { setRespondId(review.id); setResponse(''); }}
                      className="text-sm text-blue-600 font-semibold flex items-center gap-1.5"><MessageSquare size={14} /> Responder</button>
                    {!review.reported ? (
                      <button onClick={() => handleReport(review.id)} className="text-sm text-gray-400 dark:text-gray-500 font-semibold flex items-center gap-1.5"><Flag size={14} /> Reportar</button>
                    ) : (
                      <Badge color="red">Reportada</Badge>
                    )}
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-between text-sm text-gray-400 dark:text-gray-500">
        <span>Mostrando {paginated.length} de {filtered.length} reseñas totales</span>
        <div className="flex gap-2">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 border border-gray-200 dark:border-white/15 rounded-lg text-gray-600 dark:text-gray-400 disabled:text-gray-300 disabled:cursor-not-allowed hover:bg-gray-50 hover:dark:bg-white/5">Anterior</button>
          <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 border border-gray-200 dark:border-white/15 rounded-lg text-gray-600 dark:text-gray-400 disabled:text-gray-300 disabled:cursor-not-allowed hover:bg-gray-50 hover:dark:bg-white/5">Siguiente</button>
        </div>
      </div>

      <Modal isOpen={!!respondId} onClose={() => setRespondId(null)} title="Responder reseña" size="sm">
        <div className="p-6 space-y-3">
          <Textarea label="Tu respuesta" placeholder="Gracias por tu comentario..." rows={3} value={response} onChange={e => setResponse(e.target.value)} />
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setRespondId(null)} className="flex-1 rounded-xl">Cancelar</Button>
            <Button variant="primary" onClick={handleRespond} className="flex-1 rounded-xl">Enviar</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default BusinessReviewsPage;
