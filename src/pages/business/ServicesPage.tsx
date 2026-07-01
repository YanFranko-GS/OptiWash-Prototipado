import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Search, Filter, Download, Plus, GripVertical, Edit2, Trash2, X, Wrench, EyeOff, Tag, Clock } from 'lucide-react';
import { ow } from '../../utils/ow';
import { useStore } from '../../stores/appStore';
import { Button, Input, Textarea, Modal, Toggle, Card, EmptyState, Badge } from '../../components/ui';
import { downloadCSV, cn, formatCurrency } from '../../utils';
import { useApiCall } from '../../hooks/useApiCall';
import type { Service, ServiceCategory } from '../../types';

const CATEGORIES: ServiceCategory[] = ['Lavado', 'Detallado', 'Especial', 'Otros'];

const serviceSchema = z.object({
  name: z.string().min(2, 'Nombre requerido'),
  description: z.string().min(5, 'Descripción requerida'),
  price: z.coerce.number().min(0.01, 'Precio inválido'),
  duration: z.coerce.number().min(5, 'Mínimo 5 min'),
  category: z.enum(['Lavado', 'Detallado', 'Especial', 'Otros']),
  activateNow: z.boolean(),
});

const ServicesPage: React.FC = () => {
  const { getMyBusiness, updateBusiness } = useStore();
  const business = getMyBusiness();
  const [modalOpen, setModalOpen] = useState(false);
  const [editService, setEditService] = useState<Service | null>(null);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const { run: runSave, loading: saving } = useApiCall<void>();

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(serviceSchema),
    defaultValues: { category: 'Lavado' as ServiceCategory, activateNow: true },
  });

  if (!business) return null;

  const filtered = business.services.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory === 'all' || s.category === filterCategory;
    return matchesSearch && matchesCategory;
  });
  const activeCount = business.services.filter(s => s.isActive).length;
  const inactiveCount = business.services.length - activeCount;
  const categoriesCount = new Set(business.services.map(s => s.category)).size;
  
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginated = [...filtered].sort((a,b) => a.order - b.order).slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const openNew = () => {
    setEditService(null);
    reset({ name: '', description: '', price: undefined, duration: 30, category: 'Lavado', activateNow: true });
    setModalOpen(true);
  };

  const openEdit = (s: Service) => {
    setEditService(s);
    setValue('name', s.name); setValue('description', s.description);
    setValue('price', s.price); setValue('duration', s.duration);
    setValue('category', s.category); setValue('activateNow', s.isActive);
    setModalOpen(true);
  };

  const onSubmit = handleSubmit(data => {
    runSave(
      () => {
        if (editService) {
          const updated = business.services.map(s => s.id === editService.id ? { ...s, ...data, isActive: data.activateNow } : s);
          updateBusiness(business.id, { services: updated });
        } else {
          const newService: Service = {
            id: `s${Date.now()}`, name: data.name, description: data.description,
            price: data.price, duration: data.duration, category: data.category,
            isActive: data.activateNow, order: business.services.length + 1,
          };
          updateBusiness(business.id, { services: [...business.services, newService] });
        }
        setModalOpen(false);
      },
      { loadingMsg: editService ? 'Actualizando servicio…' : 'Creando servicio…',
        successMsg: editService ? 'Servicio actualizado' : 'Servicio creado',
        minMs: 750 }
    );
  });

  const toggleActive = (id: string, current: boolean) => {
    const updated = business.services.map(s => s.id === id ? { ...s, isActive: !current } : s);
    updateBusiness(business.id, { services: updated });
  };

  const handleDelete = (id: string) => {
    updateBusiness(business.id, { services: business.services.filter(s => s.id !== id) });
    ow.success('Servicio eliminado');
  };

  const handleExport = () => {
    downloadCSV(business.services.map(s => ({ nombre: s.name, precio: s.price, duracion: s.duration, categoria: s.category, activo: s.isActive })), 'servicios');
    ow.success('CSV exportado');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Gestión de Servicios</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Administra los servicios que aparecerán en tu perfil de CleanSpot.</p>
        </div>
        <Button variant="primary" onClick={openNew} className="rounded-xl gap-1.5"><Plus size={16} /> Añadir Servicio</Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-[#EFF6FF] rounded-xl flex items-center justify-center">
            <Wrench size={18} className="text-[#2563EB]" />
          </div>
          <div><p className="text-xs text-gray-400 dark:text-gray-500">Totales</p><p className="text-xl font-extrabold text-gray-900 dark:text-white">{business.services.length}</p></div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-red-50 dark:bg-red-500/10 rounded-xl flex items-center justify-center">
            <EyeOff size={18} className="text-red-400" />
          </div>
          <div><p className="text-xs text-gray-400 dark:text-gray-500">Inactivos</p><p className="text-xl font-extrabold text-gray-900 dark:text-white">{inactiveCount}</p></div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-50 dark:bg-purple-500/10 rounded-xl flex items-center justify-center">
            <Tag size={18} className="text-purple-500" />
          </div>
          <div><p className="text-xs text-gray-400 dark:text-gray-500">Categorías</p><p className="text-xl font-extrabold text-gray-900 dark:text-white">{categoriesCount}</p></div>
        </Card>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar servicio..."
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 dark:border-white/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30" />
        </div>
        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="text-sm font-semibold border border-gray-200 dark:border-white/15 text-gray-700 dark:text-gray-300 rounded-xl px-3 py-2 bg-white dark:bg-[#0F172A] outline-none focus:ring-2 focus:ring-[#2563EB]/30">
          <option value="all">Todas las categorías</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <Button variant="outline" size="sm" className="rounded-xl gap-1.5" onClick={handleExport}><Download size={14} /> Exportar</Button>
      </div>

      {business.services.length === 0 ? (
        <EmptyState icon={<GripVertical size={28} />} title="Sin servicios" desc="Añade tu primer servicio para comenzar."
          action={<Button size="sm" onClick={openNew} className="rounded-xl">Añadir Servicio</Button>} />
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/10">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase">Nombre del Servicio</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase">Precio</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase">Duración Est.</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase">Visibilidad</th>
                <th className="text-left px-4 py-3 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-white/5">
              {paginated.map(svc => (
                <tr key={svc.id} className="hover:bg-gray-50 hover:dark:bg-white/5">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <GripVertical size={14} className="text-gray-300" />
                    <div>
                        <div className="flex items-center gap-1.5">
                          <p className="font-semibold text-gray-800 dark:text-gray-100">{svc.name}</p>
                          <Badge color={svc.category === 'Lavado' ? 'blue' : svc.category === 'Detallado' ? 'purple' : svc.category === 'Especial' ? 'green' : 'gray'} className="text-[9px]">{svc.category}</Badge>
                        </div>
                        <p className="text-xs text-gray-400 dark:text-gray-500">{svc.description.slice(0, 45)}{svc.description.length > 45 ? '…' : ''}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-bold text-[#2563EB]">{formatCurrency(svc.price)}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                    <span className="flex items-center gap-1.5"><Clock size={12} className="text-gray-400 dark:text-gray-500" />{svc.duration} min</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Toggle checked={svc.isActive} onChange={() => toggleActive(svc.id, svc.isActive)} />
                      <span className={cn('text-xs font-bold', svc.isActive ? 'text-green-600' : 'text-gray-400 dark:text-gray-500')}>{svc.isActive ? 'Activo' : 'Inactivo'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <button onClick={() => openEdit(svc)} className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-[#2563EB] rounded-lg hover:bg-gray-100 hover:dark:bg-white/10"><Edit2 size={14} /></button>
                      <button onClick={() => handleDelete(svc.id)} className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-red-500 rounded-lg hover:bg-red-50 hover:dark:bg-red-500/10"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-3 text-xs text-gray-400 dark:text-gray-500 flex items-center justify-between border-t border-gray-100 dark:border-white/10">
            <span>Mostrando {paginated.length} de {filtered.length} servicios</span>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 border border-gray-200 dark:border-white/15 rounded-lg text-gray-600 dark:text-gray-400 disabled:text-gray-300 disabled:cursor-not-allowed hover:bg-gray-50 hover:dark:bg-white/5">Anterior</button>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1 border border-gray-200 dark:border-white/15 rounded-lg text-gray-600 dark:text-gray-400 disabled:text-gray-300 disabled:cursor-not-allowed hover:bg-gray-50 hover:dark:bg-white/5">Siguiente</button>
            </div>
          </div>
        </Card>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} size="md">
        <div className="p-6">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{editService ? 'Editar Servicio' : 'Añadir Nuevo Servicio'}</h2>
            <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 hover:dark:bg-white/10"><X size={18} className="text-gray-400 dark:text-gray-500" /></button>
          </div>
          <p className="text-sm text-gray-400 dark:text-gray-500 mb-5">Completa los detalles del servicio que aparecerán en tu perfil de CleanSpot.</p>

          <form onSubmit={onSubmit} className="space-y-4">
            <Input label="Nombre del Servicio" placeholder="Ej. Lavado Integral con Ozono" error={errors.name?.message} {...register('name')} />
            <Textarea label="Descripción" placeholder="Describe brevemente qué incluye este servicio..." rows={3} error={errors.description?.message} {...register('description')} />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Precio (S/)" type="number" step="0.5" placeholder="0.00" error={errors.price?.message} {...register('price')} />
              <Input label="Duración (minutos)" type="number" step="5" placeholder="30" error={errors.duration?.message} {...register('duration')} />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Categoría</label>
              <div className="flex gap-2 flex-wrap">
                {CATEGORIES.map(c => (
                  <button key={c} type="button" onClick={() => setValue('category', c)}
                    className={cn('px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all',
                      watch('category') === c ? 'bg-[#2563EB] border-[#2563EB] text-white' : 'border-gray-200 dark:border-white/15 text-gray-600 dark:text-gray-400')}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" className="accent-[#2563EB] w-4 h-4" {...register('activateNow')} />
              <span className="text-sm text-gray-600 dark:text-gray-400">Activar inmediatamente en el mapa</span>
            </label>

            <div className="flex gap-3 pt-2 border-t border-gray-100 dark:border-white/10 mt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="flex-1 rounded-xl">Cancelar</Button>
              <Button type="submit" variant="primary" loading={saving || isSubmitting} disabled={saving} className="flex-1 rounded-xl">Guardar Servicio</Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
};

export default ServicesPage;
