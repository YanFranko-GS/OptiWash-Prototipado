import React from 'react';
import { Skeleton } from './ui';

/** Tarjeta skeleton genérica — imita la forma de una BusinessCard del Home */
export const BusinessCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
    <Skeleton className="w-full h-44" />
    <div className="p-4 space-y-2">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <div className="flex gap-2 mt-3">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
    </div>
  </div>
);

/** Skeleton para la lista de reservas */
export const ReservationCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm space-y-3">
    <div className="flex items-center gap-3">
      <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2">
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-full" />
    </div>
    <div className="flex gap-2 pt-1">
      <Skeleton className="h-8 flex-1 rounded-full" />
      <Skeleton className="h-8 flex-1 rounded-full" />
    </div>
  </div>
);

/** Skeleton para el detalle de un carwash */
export const CarWashDetailSkeleton: React.FC = () => (
  <div className="min-h-screen bg-gray-50">
    <Skeleton className="w-full h-56" />
    <div className="bg-white px-4 py-5 space-y-3">
      <Skeleton className="h-6 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex gap-2 mt-2">
        <Skeleton className="h-7 w-20 rounded-full" />
        <Skeleton className="h-7 w-24 rounded-full" />
      </div>
    </div>
    <div className="px-4 mt-4 space-y-3">
      {[0,1,2].map(i => (
        <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 flex items-center justify-between">
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-3/4" />
          </div>
          <Skeleton className="h-8 w-20 rounded-full ml-4" />
        </div>
      ))}
    </div>
  </div>
);

/** Skeleton para el dashboard del negocio */
export const DashboardSkeleton: React.FC = () => (
  <div className="space-y-5">
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-36" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-9 w-28 rounded-xl" />
        <Skeleton className="h-9 w-24 rounded-xl" />
      </div>
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {[0,1,2,3].map(i => (
        <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 space-y-3">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <Skeleton className="h-3 w-2/3" />
          <Skeleton className="h-7 w-1/2" />
        </div>
      ))}
    </div>
    <div className="bg-white rounded-2xl p-5 border border-gray-100 space-y-4">
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="w-full h-48 rounded-xl" />
    </div>
  </div>
);

/** Skeleton para la página de perfil */
export const ProfileSkeleton: React.FC = () => (
  <div className="min-h-screen bg-gray-50">
    <div className="bg-gradient-to-br from-[#1D4ED8] to-[#2563EB] px-4 pt-12 pb-20">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="w-20 h-20 rounded-full bg-white/20" />
        <Skeleton className="h-5 w-36 bg-white/20" />
        <Skeleton className="h-4 w-28 bg-white/20" />
      </div>
    </div>
    <div className="px-4 -mt-10 space-y-3 pb-10">
      <div className="bg-white rounded-2xl p-4 border border-gray-100 space-y-3">
        {[0,1,2,3].map(i => (
          <div key={i} className="flex items-center gap-3 py-2">
            <Skeleton className="w-9 h-9 rounded-xl" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-4 rounded" />
          </div>
        ))}
      </div>
    </div>
  </div>
);
