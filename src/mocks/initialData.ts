import type { User, Business, Reservation, Review, FlashOffer, PlatformConfig, Coupon } from '../types';

export const INITIAL_PLATFORM_CONFIG: PlatformConfig = {
  commissions: { free: 0.15, pro: 0.08, max: 0.03 },
};

const today = new Date().toISOString().split('T')[0];
const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
const d2 = new Date(Date.now() + 2*86400000).toISOString().split('T')[0];
const d3 = new Date(Date.now() + 3*86400000).toISOString().split('T')[0];
const w1ago = new Date(Date.now() - 7*86400000).toISOString().split('T')[0];
const w2ago = new Date(Date.now() - 14*86400000).toISOString().split('T')[0];
const m1ago = new Date(Date.now() - 30*86400000).toISOString().split('T')[0];
const daysAgo = (n: number) => new Date(Date.now() - n*86400000).toISOString().split('T')[0];

export const INITIAL_USERS: User[] = [
  {
    id: 'u1', name: 'Juan Pérez', email: 'cliente@test.com', phone: '+51 987 654 321',
    password: '123', role: 'customer', membership: 'free',
    referralCode: 'CLEAN50LIMA', createdAt: '2024-01-10', emailVerified: true,
    vehicles: [{ id: 'v1', plate: 'ABC-123', brand: 'Toyota', model: 'Yaris' }],
    paymentMethods: [{ id: 'pm1', brand: 'Visa', last4: '4242', expiry: '08/27', holderName: 'JUAN PEREZ', isDefault: true }],
  },
  {
    id: 'u2', name: 'María López', email: 'pro@test.com', phone: '+51 912 345 678',
    password: '123', role: 'customer', membership: 'pro',
    referralCode: 'MARIAL2024', createdAt: '2024-02-15', emailVerified: true,
    vehicles: [{ id: 'v2', plate: 'XYZ-789', brand: 'Hyundai', model: 'Tucson' }],
    paymentMethods: [{ id: 'pm2', brand: 'Mastercard', last4: '5511', expiry: '11/26', holderName: 'MARIA LOPEZ', isDefault: true }],
  },
  {
    id: 'u3', name: 'Pedro Soto', email: 'max@test.com', phone: '+51 999 888 777',
    password: '123', role: 'customer', membership: 'max',
    referralCode: 'PEDROMAX99', createdAt: '2024-03-01', emailVerified: true,
    vehicles: [
      { id: 'v3', plate: 'JKL-456', brand: 'BMW', model: 'X3' },
      { id: 'v4', plate: 'MNO-321', brand: 'Mini', model: 'Cooper' },
    ],
    paymentMethods: [
      { id: 'pm3', brand: 'Visa', last4: '1881', expiry: '02/28', holderName: 'PEDRO SOTO', isDefault: true },
      { id: 'pm4', brand: 'Amex', last4: '0007', expiry: '05/27', holderName: 'PEDRO SOTO' },
    ],
  },
  {
    id: 'u4', name: 'Carlos Quispe', email: 'owner@test.com', phone: '+51 987 654 321',
    password: '123', role: 'business', membership: 'pro',
    businessId: 'b1', referralCode: 'SPARKLE01', createdAt: '2024-01-01', emailVerified: true,
    vehicles: [], paymentMethods: [],
  },
  {
    id: 'u5', name: 'Rosa Mamani', email: 'owner2@test.com', phone: '+51 976 543 210',
    password: '123', role: 'business', membership: 'free',
    businessId: 'b2', referralCode: 'ECODETAIL', createdAt: '2024-02-01', emailVerified: true,
    vehicles: [], paymentMethods: [],
  },
  {
    id: 'u6', name: 'Admin CEO', email: 'admin@test.com', password: 'admin123',
    role: 'admin', membership: 'max', referralCode: 'ADMIN2024', createdAt: '2024-01-01', emailVerified: true,
    vehicles: [], paymentMethods: [],
  },
  {
    id: 'u7', name: 'Andrés Mendoza', email: 'andres@test.com', phone: '+51 911 222 333',
    password: '123', role: 'customer', membership: 'free',
    referralCode: 'ANDRES7', createdAt: '2024-03-10', emailVerified: true,
    vehicles: [{ id: 'v5', plate: 'PQR-654', brand: 'Nissan', model: 'Sentra' }],
    paymentMethods: [],
  },
  {
    id: 'u8', name: 'Valeria Rojas', email: 'valeria@test.com', phone: '+51 922 333 444',
    password: '123', role: 'customer', membership: 'pro',
    referralCode: 'VALE8', createdAt: '2024-02-20', emailVerified: true,
    vehicles: [{ id: 'v6', plate: 'STU-987', brand: 'Kia', model: 'Sportage' }],
    paymentMethods: [{ id: 'pm5', brand: 'Visa', last4: '9900', expiry: '07/26', holderName: 'CARLOS QUISPE', isDefault: true }],
  },
];

export const INITIAL_BUSINESSES: Business[] = [
  {
    id: 'b1',
    name: 'Sparkle Wash Miraflores',
    address: 'Av. Pardo 452, Miraflores',
    district: 'Miraflores',
    ruc: '20601234567',
    lat: -12.1191, lng: -77.0289,
    phone: '987 654 321',
    email: 'contacto@sparklewash.pe',
    photos: [
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
      'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=800',
      'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=800',
      'https://images.unsplash.com/photo-1572385375697-c09dd41aeaa4?w=800',
    ],
    description: 'El mejor servicio de lavado premium en Miraflores. Atendemos todo tipo de vehículos con productos de primera calidad. Certificados por la Asociación de Carwash del Perú.',
    schedule: [
      { day: 'Lunes', open: '08:00', close: '20:00', closed: false },
      { day: 'Martes', open: '08:00', close: '20:00', closed: false },
      { day: 'Miércoles', open: '08:00', close: '20:00', closed: false },
      { day: 'Jueves', open: '08:00', close: '20:00', closed: false },
      { day: 'Viernes', open: '08:00', close: '20:00', closed: false },
      { day: 'Sábado', open: '08:00', close: '20:00', closed: false },
      { day: 'Domingo', open: '09:00', close: '15:00', closed: false },
    ],
    services: [
      { id: 's1', name: 'Lavado Express', description: 'Exterior con jabón premium y secado manual.', price: 20, duration: 20, category: 'Lavado', isActive: true, order: 1 },
      { id: 's2', name: 'Lavado Básico', description: 'Exterior, aspirado simple y aromatizante.', price: 25, duration: 30, category: 'Lavado', isActive: true, order: 2 },
      { id: 's3', name: 'Lavado Completo', description: 'Exterior, encerado, limpieza profunda interior y vidrios.', price: 45, duration: 60, category: 'Lavado', isActive: true, order: 3 },
      { id: 's4', name: 'Limpieza de Tapicería', description: 'Tratamiento profundo para asientos y alfombras con vapor.', price: 85, duration: 120, category: 'Detallado', isActive: true, order: 4 },
      { id: 's5', name: 'Detallado Premium', description: 'Corrección de pintura, clay bar y protección cerámica.', price: 120, duration: 180, category: 'Detallado', isActive: true, order: 5 },
      { id: 's6', name: 'Pulido de Faros', description: 'Restauración de ópticas y faros con cristalizado.', price: 35, duration: 45, category: 'Especial', isActive: true, order: 6 },
      { id: 's7', name: 'Limpieza de Motor', description: 'Desengrasado y limpieza completa del compartimento del motor.', price: 50, duration: 60, category: 'Especial', isActive: true, order: 7 },
      { id: 's8', name: 'Encerado Orbital', description: 'Capa protectora de alta duración con máquina orbital.', price: 65, duration: 90, category: 'Especial', isActive: false, order: 8 },
    ],
    promotions: [
      {
        id: 'p1', title: 'Combo Lavado + Cera', description: 'Lavado completo con cera incluida por tiempo limitado',
        value: '-20%', type: 'percentage', discountAmount: 20,
        days: ['L','M','X','J','V'], startTime: '08:00', endTime: '14:00',
        couponsAvailable: 124, usedCount: 35, status: 'active', validUntil: '2099-12-31',
      },
      {
        id: 'p2', title: 'Madrugador — Lavado Interior', description: 'Limpieza interior a precio especial antes de las 10 AM',
        value: 'S/15', type: 'fixed', discountAmount: 15,
        days: ['L','M','X','J','V'], startTime: '08:00', endTime: '10:00',
        couponsAvailable: 50, usedCount: 8, status: 'scheduled', validUntil: '2099-12-31',
      },
    ],
    rating: 4.8, totalReviews: 124, membership: 'pro', status: 'approved', ownerId: 'u4',
    createdAt: '2024-01-01', cancellationPolicy: 'Penalización del 50% si cancelas en menos de 2 horas.',
    category: 'Car wash', isVerified: true, acceptedPayments: ['cash', 'card', 'yape', 'plin'], blockedSlots: [],
  },
  {
    id: 'b2',
    name: 'Eco-Detailing San Isidro',
    address: 'Av. Conquistadores 320, San Isidro',
    district: 'San Isidro',
    ruc: '20701234568',
    lat: -12.0966, lng: -77.0428,
    phone: '976 543 210',
    email: 'info@ecodetailing.pe',
    photos: [
      'https://images.unsplash.com/photo-1572385375697-c09dd41aeaa4?w=800',
      'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800',
      'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=800',
    ],
    description: 'Detailing ecológico de alta gama para vehículos de lujo en San Isidro. Usamos productos biodegradables y técnicas de bajo consumo de agua.',
    schedule: [
      { day: 'Lunes', open: '07:00', close: '19:00', closed: false },
      { day: 'Martes', open: '07:00', close: '19:00', closed: false },
      { day: 'Miércoles', open: '07:00', close: '19:00', closed: false },
      { day: 'Jueves', open: '07:00', close: '19:00', closed: false },
      { day: 'Viernes', open: '07:00', close: '19:00', closed: false },
      { day: 'Sábado', open: '08:00', close: '17:00', closed: false },
      { day: 'Domingo', open: '00:00', close: '00:00', closed: true },
    ],
    services: [
      { id: 's9', name: 'Lavado Express', description: 'Lavado rápido exterior con jabón ecológico.', price: 20, duration: 20, category: 'Lavado', isActive: true, order: 1 },
      { id: 's10', name: 'Lavado Premium', description: 'Lavado completo con aspirado interior.', price: 45, duration: 45, category: 'Lavado', isActive: true, order: 2 },
      { id: 's11', name: 'Limpieza de Tapicería', description: 'Profunda para asientos y alfombras con vapor ecológico.', price: 85, duration: 120, category: 'Detallado', isActive: true, order: 3 },
      { id: 's12', name: 'Detallado Full', description: 'Corrección completa de pintura y sellado cerámico.', price: 150, duration: 240, category: 'Detallado', isActive: true, order: 4 },
      { id: 's13', name: 'Encerado Alta Gama', description: 'Capa protectora de alta duración para pintura metálica.', price: 60, duration: 60, category: 'Especial', isActive: true, order: 5 },
      { id: 's14', name: 'Ozonización Interior', description: 'Eliminación de bacterias y malos olores con ozono.', price: 40, duration: 30, category: 'Especial', isActive: true, order: 6 },
    ],
    promotions: [],
    rating: 4.5, totalReviews: 88, membership: 'free', status: 'approved', ownerId: 'u5',
    createdAt: '2024-02-01', cancellationPolicy: 'Sin cancelaciones el mismo día.',
    category: 'Detailing', isVerified: true, acceptedPayments: ['card', 'yape'], blockedSlots: [],
  },
  {
    id: 'b3',
    name: 'Flash Wash Miraflores',
    address: 'Av. Larco 850, Miraflores',
    district: 'Miraflores',
    ruc: '20801234569',
    lat: -12.1310, lng: -77.0270,
    phone: '965 432 109',
    email: 'flash@flashwash.pe',
    photos: [
      'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=800',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800',
    ],
    description: 'Lavado express para conductores con poco tiempo. En 15 minutos tu auto brilla. Sin cita previa, sin esperas.',
    schedule: [
      { day: 'Lunes', open: '07:00', close: '21:00', closed: false },
      { day: 'Martes', open: '07:00', close: '21:00', closed: false },
      { day: 'Miércoles', open: '07:00', close: '21:00', closed: false },
      { day: 'Jueves', open: '07:00', close: '21:00', closed: false },
      { day: 'Viernes', open: '07:00', close: '21:00', closed: false },
      { day: 'Sábado', open: '07:00', close: '20:00', closed: false },
      { day: 'Domingo', open: '08:00', close: '18:00', closed: false },
    ],
    services: [
      { id: 's15', name: 'Lavado Express', description: 'En 15 minutos listo. Exterior con jabón y secado.', price: 15, duration: 15, category: 'Lavado', isActive: true, order: 1 },
      { id: 's16', name: 'Lavado Básico', description: 'Exterior con aspirado rápido.', price: 25, duration: 25, category: 'Lavado', isActive: true, order: 2 },
      { id: 's17', name: 'Lavado Premium + Encerado', description: 'Express con encerado y brillo garantizado.', price: 45, duration: 35, category: 'Lavado', isActive: true, order: 3 },
      { id: 's18', name: 'Desodorización', description: 'Eliminación de malos olores con aromatizante premium.', price: 20, duration: 15, category: 'Especial', isActive: true, order: 4 },
    ],
    promotions: [],
    rating: 4.3, totalReviews: 56, membership: 'free', status: 'approved', ownerId: 'u5',
    createdAt: '2024-03-01', cancellationPolicy: 'Penalización del 50% si cancelas en menos de 2 horas.',
    category: 'Car wash', isVerified: true, acceptedPayments: ['cash', 'card', 'yape'], blockedSlots: [],
  },
  {
    id: 'b4',
    name: 'Brilla Car Wash — San Isidro',
    address: 'Calle Los Libertadores 280, San Isidro',
    district: 'San Isidro',
    ruc: '20901234570',
    lat: -12.1022, lng: -77.0366,
    phone: '954 321 098',
    email: 'brilla@brillacarwash.pe',
    photos: [
      'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=800',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
    ],
    description: 'Carwash tradicional con calidad garantizada en San Isidro. Más de 10 años de experiencia lavando autos de la zona financiera.',
    schedule: [
      { day: 'Lunes', open: '08:00', close: '20:00', closed: false },
      { day: 'Martes', open: '08:00', close: '20:00', closed: false },
      { day: 'Miércoles', open: '08:00', close: '20:00', closed: false },
      { day: 'Jueves', open: '08:00', close: '20:00', closed: false },
      { day: 'Viernes', open: '08:00', close: '20:00', closed: false },
      { day: 'Sábado', open: '09:00', close: '18:00', closed: false },
      { day: 'Domingo', open: '00:00', close: '00:00', closed: true },
    ],
    services: [
      { id: 's19', name: 'Lavado Básico', description: 'Exterior con jabón y agua a presión.', price: 20, duration: 30, category: 'Lavado', isActive: true, order: 1 },
      { id: 's20', name: 'Lavado Completo', description: 'Interior y exterior con aspirado y vidrios.', price: 35, duration: 50, category: 'Lavado', isActive: true, order: 2 },
      { id: 's21', name: 'Lavado Premium + Encerado', description: 'Interior y exterior con encerado de carnauba.', price: 45, duration: 60, category: 'Lavado', isActive: true, order: 3 },
      { id: 's22', name: 'Pulido Básico', description: 'Pulido a máquina para recuperar el brillo de la pintura.', price: 80, duration: 120, category: 'Especial', isActive: true, order: 4 },
    ],
    promotions: [],
    rating: 4.2, totalReviews: 42, membership: 'free', status: 'approved', ownerId: 'u5',
    createdAt: '2024-02-15', cancellationPolicy: 'Sin reembolsos por cancelación.',
    category: 'Car wash', isVerified: false, acceptedPayments: ['cash'], blockedSlots: [],
  },
  {
    id: 'b5',
    name: 'Brillo Máximo Surco',
    address: 'Av. Primavera 320, Santiago de Surco',
    district: 'Surco',
    ruc: '21001234571',
    lat: -12.1400, lng: -76.9938,
    phone: '943 210 987',
    email: 'max@brillomaximo.pe',
    photos: [
      'https://images.unsplash.com/photo-1577473403731-a37a2bc827c3?w=800',
      'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=800',
      'https://images.unsplash.com/photo-1572385375697-c09dd41aeaa4?w=800',
    ],
    description: 'El carwash más completo de Surco. Plan MAX activo — posicionamiento TOP 1 en la zona, acceso a API y reportes avanzados. Especialistas en vehículos de alta gama.',
    schedule: [
      { day: 'Lunes', open: '08:00', close: '20:00', closed: false },
      { day: 'Martes', open: '08:00', close: '20:00', closed: false },
      { day: 'Miércoles', open: '08:00', close: '20:00', closed: false },
      { day: 'Jueves', open: '08:00', close: '20:00', closed: false },
      { day: 'Viernes', open: '08:00', close: '20:00', closed: false },
      { day: 'Sábado', open: '09:00', close: '18:00', closed: false },
      { day: 'Domingo', open: '10:00', close: '15:00', closed: false },
    ],
    services: [
      { id: 's23', name: 'Lavado Básico', description: 'Lavado exterior básico con champú premium.', price: 20, duration: 20, category: 'Lavado', isActive: true, order: 1 },
      { id: 's24', name: 'Lavado Completo', description: 'Interior y exterior, aspirado y aromatizante.', price: 40, duration: 50, category: 'Lavado', isActive: true, order: 2 },
      { id: 's25', name: 'Lavado Premium', description: 'Completo con encerado de carnauba y brillo total.', price: 55, duration: 75, category: 'Lavado', isActive: true, order: 3 },
      { id: 's26', name: 'Limpieza de Motor', description: 'Desengrasado y limpieza de compartimento motor.', price: 35, duration: 45, category: 'Especial', isActive: true, order: 4 },
      { id: 's27', name: 'Detallado Exterior', description: 'Clay bar, corrección de pintura y protección.', price: 100, duration: 150, category: 'Detallado', isActive: true, order: 5 },
      { id: 's28', name: 'Cobertura Cerámica', description: 'Protección cerámica profesional de larga duración.', price: 350, duration: 480, category: 'Detallado', isActive: true, order: 6 },
    ],
    promotions: [
      {
        id: 'p3', title: 'Pack Weekend MAX', description: 'Lavado completo + motor los fines de semana',
        value: '-25%', type: 'percentage', discountAmount: 25,
        days: ['S','D'], startTime: '09:00', endTime: '14:00',
        couponsAvailable: 30, usedCount: 12, status: 'active', validUntil: '2099-12-31',
      },
    ],
    rating: 4.9, totalReviews: 128, membership: 'max', status: 'approved', ownerId: 'u4',
    createdAt: '2024-01-15', cancellationPolicy: 'Cancelar hasta 1 hora antes sin penalización (Plan Max).',
    category: 'Car wash', isVerified: true, acceptedPayments: ['cash', 'card', 'yape', 'plin'], blockedSlots: [],
  },
  {
    id: 'b6',
    name: 'EcoWash Express — La Molina',
    address: 'Av. El Derby 254, La Molina',
    district: 'La Molina',
    ruc: '21101234572',
    lat: -12.0900, lng: -77.0100,
    phone: '932 109 876',
    email: 'ecowash@ecowashexpress.pe',
    photos: [
      'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=800',
      'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800',
    ],
    description: 'Lavado ecológico con mínimo consumo de agua. Usamos tecnología de vapor y productos biodegradables certificados. Ideal para familias y empresas con flota vehicular.',
    schedule: [
      { day: 'Lunes', open: '09:00', close: '19:00', closed: false },
      { day: 'Martes', open: '09:00', close: '19:00', closed: false },
      { day: 'Miércoles', open: '09:00', close: '19:00', closed: false },
      { day: 'Jueves', open: '09:00', close: '19:00', closed: false },
      { day: 'Viernes', open: '09:00', close: '19:00', closed: false },
      { day: 'Sábado', open: '09:00', close: '17:00', closed: false },
      { day: 'Domingo', open: '00:00', close: '00:00', closed: true },
    ],
    services: [
      { id: 's29', name: 'Lavado Premium + Encerado', description: 'Eco-friendly con cera de carnauba y brillo UV.', price: 45, duration: 45, category: 'Lavado', isActive: true, order: 1 },
      { id: 's30', name: 'Limpieza de Interiores', description: 'Interior profundo eco con vapor y ozono.', price: 60, duration: 90, category: 'Detallado', isActive: true, order: 2 },
      { id: 's31', name: 'Pack Familiar', description: 'Lavado básico para 2 autos al mismo tiempo.', price: 35, duration: 40, category: 'Lavado', isActive: true, order: 3 },
      { id: 's32', name: 'Lavado a Vapor', description: 'Limpieza profunda sin productos químicos.', price: 55, duration: 60, category: 'Especial', isActive: true, order: 4 },
    ],
    promotions: [
      {
        id: 'p4', title: 'Lavado Premium + Encerado', description: '35% OFF exclusivo para usuarios de la app',
        value: '35% OFF', type: 'percentage', discountAmount: 35,
        days: ['L','M','X','J','V','S'], startTime: '08:00', endTime: '20:00',
        couponsAvailable: 50, usedCount: 12, status: 'active', validUntil: '2099-12-31',
      },
    ],
    rating: 4.6, totalReviews: 73, membership: 'pro', status: 'pending', ownerId: 'u5',
    createdAt: '2024-05-01', cancellationPolicy: 'Cancelar hasta 2 horas antes.',
    category: 'Car wash', isVerified: false, acceptedPayments: ['cash', 'plin'], blockedSlots: [],
  },
  {
    id: 'b7',
    name: 'AutoSpa Premium — Barranco',
    address: 'Jr. Unión 145, Barranco',
    district: 'Barranco',
    ruc: '21201234573',
    lat: -12.1450, lng: -77.0200,
    phone: '921 098 765',
    email: 'autospa@autospabarranco.pe',
    photos: [
      'https://images.unsplash.com/photo-1577473403731-a37a2bc827c3?w=800',
      'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=800',
    ],
    description: 'El spa más exclusivo para tu auto en Barranco. Experiencia premium en un entorno artístico único. Atención personalizada y servicio a domicilio disponible.',
    schedule: [
      { day: 'Lunes', open: '09:00', close: '20:00', closed: false },
      { day: 'Martes', open: '09:00', close: '20:00', closed: false },
      { day: 'Miércoles', open: '09:00', close: '20:00', closed: false },
      { day: 'Jueves', open: '09:00', close: '20:00', closed: false },
      { day: 'Viernes', open: '09:00', close: '21:00', closed: false },
      { day: 'Sábado', open: '09:00', close: '21:00', closed: false },
      { day: 'Domingo', open: '10:00', close: '18:00', closed: false },
    ],
    services: [
      { id: 's33', name: 'Lavado Básico', description: 'Exterior con champú de alta espuma y secado en paño.', price: 25, duration: 25, category: 'Lavado', isActive: true, order: 1 },
      { id: 's34', name: 'Spa Completo', description: 'Lavado total con aromaterapia y ambientador de lujo.', price: 60, duration: 75, category: 'Lavado', isActive: true, order: 2 },
      { id: 's35', name: 'Detallado Interior VIP', description: 'Tapicería, cueros y plásticos con productos Meguiar\'s.', price: 120, duration: 150, category: 'Detallado', isActive: true, order: 3 },
      { id: 's36', name: 'Protección Cerámica', description: 'Recubrimiento cerámico de 2 años de durabilidad.', price: 400, duration: 600, category: 'Detallado', isActive: true, order: 4 },
    ],
    promotions: [],
    rating: 4.7, totalReviews: 95, membership: 'pro', status: 'approved', ownerId: 'u5',
    createdAt: '2024-03-15', cancellationPolicy: 'Cancelar hasta 2 horas antes. Plan Pro.',
    category: 'Premium', isVerified: true, acceptedPayments: ['card', 'yape'], blockedSlots: [],
  },
  {
    id: 'b8',
    name: 'CleanMotors — Lince',
    address: 'Av. Arequipa 2345, Lince',
    district: 'Lince',
    ruc: '21301234574',
    lat: -12.0850, lng: -77.0350,
    phone: '910 987 654',
    email: 'info@cleanmotors.pe',
    photos: [
      'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=800',
    ],
    description: 'Servicio de lavado rápido y económico en Lince. Ideal para el centro de Lima con precios accesibles y calidad garantizada.',
    schedule: [
      { day: 'Lunes', open: '07:30', close: '19:00', closed: false },
      { day: 'Martes', open: '07:30', close: '19:00', closed: false },
      { day: 'Miércoles', open: '07:30', close: '19:00', closed: false },
      { day: 'Jueves', open: '07:30', close: '19:00', closed: false },
      { day: 'Viernes', open: '07:30', close: '19:00', closed: false },
      { day: 'Sábado', open: '08:00', close: '16:00', closed: false },
      { day: 'Domingo', open: '00:00', close: '00:00', closed: true },
    ],
    services: [
      { id: 's37', name: 'Lavado Simple', description: 'Exterior rápido con agua a presión.', price: 12, duration: 15, category: 'Lavado', isActive: true, order: 1 },
      { id: 's38', name: 'Lavado Estándar', description: 'Exterior con jabón, aspirado y vidrios.', price: 20, duration: 25, category: 'Lavado', isActive: true, order: 2 },
      { id: 's39', name: 'Lavado Premium', description: 'Completo con encerado básico.', price: 30, duration: 40, category: 'Lavado', isActive: true, order: 3 },
    ],
    promotions: [],
    rating: 4.0, totalReviews: 38, membership: 'free', status: 'approved', ownerId: 'u5',
    createdAt: '2024-04-01', cancellationPolicy: 'Sin cancelaciones.',
    category: 'Car wash', isVerified: false, acceptedPayments: ['cash'], blockedSlots: [],
  },
];

// ─── Historial realista de reservas (generado) ──────────────────────────────
// En vez de usar arrays de cifras "mágicas" para los gráficos del dashboard del
// negocio, generamos un historial de reservas coherente con patrones reales de
// demanda (más tráfico viernes-domingo, clientes recurrentes con peso variable,
// servicios económicos más frecuentes que los premium). El dashboard del negocio
// calcula TODAS sus métricas a partir de este historial — nada queda hardcodeado.

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function weightedPick<T>(rng: () => number, items: T[], weights: number[]): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

interface HistoryConfig {
  businessId: string;
  seed: number;
  days: number;
  startId: number;
  commissionRate: number;
  customerIds: string[];
  customerWeights: number[];
  services: { id: string; price: number }[];
  serviceWeights: number[];
  hourPoolByWeekday: Record<number, number[]>; // 0=domingo … 6=sábado, vacío = cerrado
  countRangeByWeekday: Record<number, [number, number]>;
  paymentMethods: ('cash' | 'card' | 'yape' | 'plin')[];
  paymentWeights: number[];
  cardBrands: ('Visa' | 'Mastercard' | 'Amex')[];
}

function generateHistory(cfg: HistoryConfig): Reservation[] {
  const rng = seededRandom(cfg.seed);
  const out: Reservation[] = [];
  let idCounter = cfg.startId;

  for (let dayOffset = cfg.days; dayOffset >= 2; dayOffset--) {
    const d = new Date(Date.now() - dayOffset * 86400000);
    const weekday = d.getDay();
    const hours = cfg.hourPoolByWeekday[weekday];
    if (!hours || hours.length === 0) continue; // cerrado ese día

    const [minCount, maxCount] = cfg.countRangeByWeekday[weekday] ?? [0, 1];
    const count = minCount + Math.floor(rng() * (maxCount - minCount + 1));
    const dateStr = d.toISOString().split('T')[0];
    const usedHours = new Set<string>();

    for (let i = 0; i < count; i++) {
      let hour = hours[Math.floor(rng() * hours.length)];
      let tries = 0;
      while (usedHours.has(String(hour)) && tries < 5) {
        hour = hours[Math.floor(rng() * hours.length)];
        tries++;
      }
      usedHours.add(String(hour));
      const minute = rng() > 0.5 ? '00' : '30';
      const time = `${String(hour).padStart(2, '0')}:${minute}`;

      const customerId = weightedPick(rng, cfg.customerIds, cfg.customerWeights);
      const service = weightedPick(rng, cfg.services, cfg.serviceWeights);
      const paymentMethod = weightedPick(rng, cfg.paymentMethods, cfg.paymentWeights);
      const totalAmount = service.price;
      const commission = Math.round(totalAmount * cfg.commissionRate * 100) / 100;

      const base: Reservation = {
        id: `gen${cfg.businessId}${idCounter++}`,
        customerId, businessId: cfg.businessId, serviceId: service.id,
        date: dateStr, time, status: 'completed',
        totalAmount, commission, paymentMethod,
        createdAt: dateStr,
      };

      if (paymentMethod === 'card') {
        base.cardBrand = cfg.cardBrands[Math.floor(rng() * cfg.cardBrands.length)];
        base.paymentReference = String(1000 + Math.floor(rng() * 9000));
      } else if (paymentMethod === 'cash') {
        base.paymentReference = `CS-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      } else {
        base.paymentReference = String(100000000 + Math.floor(rng() * 900000000));
      }

      out.push(base);
    }
  }
  return out;
}

// Sparkle Wash Miraflores (b1) — negocio Pro, establecido, alta recurrencia.
// Abierto 08:00–20:00 todos los días, domingo 09:00–15:00.
const B1_HISTORY = generateHistory({
  businessId: 'b1', seed: 4271, days: 42, startId: 1,
  commissionRate: 0.08,
  customerIds: ['u1', 'u2', 'u3', 'u7', 'u8'],
  customerWeights: [30, 25, 20, 15, 10],
  services: [
    { id: 's1', price: 20 }, { id: 's2', price: 25 }, { id: 's3', price: 45 },
    { id: 's4', price: 85 }, { id: 's5', price: 120 }, { id: 's6', price: 35 },
  ],
  serviceWeights: [25, 30, 22, 10, 6, 7],
  hourPoolByWeekday: {
    0: [9, 10, 11, 12, 13],                          // domingo (09–15)
    1: [8, 9, 10, 14, 15, 16, 17, 18],                // lunes
    2: [8, 9, 10, 14, 15, 16, 17, 18],                // martes
    3: [8, 9, 10, 14, 15, 16, 17, 18],                // miércoles
    4: [8, 9, 10, 11, 14, 15, 16, 17, 18, 19],        // jueves
    5: [8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19],    // viernes
    6: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19],// sábado
  },
  countRangeByWeekday: { 0: [2, 4], 1: [1, 3], 2: [1, 3], 3: [2, 3], 4: [2, 4], 5: [3, 6], 6: [4, 8] },
  paymentMethods: ['cash', 'card', 'yape', 'plin'],
  paymentWeights: [25, 30, 30, 15],
  cardBrands: ['Visa', 'Mastercard', 'Amex'],
});

// Eco-Detailing San Isidro (b2) — negocio Free, más joven, menor volumen.
// Abierto 07:00–19:00 L-V, 08:00–17:00 sábado, cerrado domingo.
const B2_HISTORY = generateHistory({
  businessId: 'b2', seed: 8842, days: 30, startId: 1,
  commissionRate: 0.15,
  customerIds: ['u1', 'u3', 'u7'],
  customerWeights: [45, 35, 20],
  services: [{ id: 's9', price: 20 }, { id: 's10', price: 45 }],
  serviceWeights: [55, 45],
  hourPoolByWeekday: {
    0: [],
    1: [7, 8, 9, 13, 14, 15, 16], 2: [7, 8, 9, 13, 14, 15, 16], 3: [7, 8, 9, 13, 14, 15, 16],
    4: [7, 8, 9, 13, 14, 15, 16], 5: [7, 8, 9, 10, 13, 14, 15, 16, 17],
    6: [8, 9, 10, 11, 13, 14, 15],
  },
  countRangeByWeekday: { 1: [0, 2], 2: [0, 2], 3: [0, 2], 4: [0, 2], 5: [1, 3], 6: [1, 3] },
  paymentMethods: ['cash', 'card', 'yape'],
  paymentWeights: [30, 35, 35],
  cardBrands: ['Visa', 'Mastercard'],
});

export const INITIAL_RESERVATIONS: Reservation[] = [
  { id: 'r1', customerId: 'u1', businessId: 'b3', serviceId: 's17', date: today, time: '14:30', status: 'confirmed', totalAmount: 45, commission: 6.75, paymentMethod: 'card', cardBrand: 'Visa', paymentReference: '4242', createdAt: today },
  { id: 'r2', customerId: 'u1', businessId: 'b2', serviceId: 's11', date: tomorrow, time: '09:00', status: 'confirmed', totalAmount: 85, commission: 12.75, paymentMethod: 'yape', paymentReference: '847291036', createdAt: today },
  { id: 'r3', customerId: 'u1', businessId: 'b4', serviceId: 's21', date: '2023-10-15', time: '10:00', status: 'completed', totalAmount: 45, commission: 6.75, paymentMethod: 'cash', paymentReference: 'CS-7K2QX', createdAt: '2023-10-15' },
  { id: 'r4', customerId: 'u1', businessId: 'b1', serviceId: 's3', date: m1ago, time: '11:00', status: 'completed', totalAmount: 45, commission: 3.60, paymentMethod: 'card', cardBrand: 'Visa', paymentReference: '4242', createdAt: m1ago },
  { id: 'r5', customerId: 'u1', businessId: 'b5', serviceId: 's25', date: w2ago, time: '10:00', status: 'completed', totalAmount: 55, commission: 1.65, paymentMethod: 'plin', paymentReference: '562038174', createdAt: w2ago },
  { id: 'r6', customerId: 'u2', businessId: 'b1', serviceId: 's3', date: today, time: '11:00', status: 'confirmed', totalAmount: 40.50, commission: 3.24, paymentMethod: 'card', cardBrand: 'Mastercard', paymentReference: '5511', createdAt: today },
  { id: 'r7', customerId: 'u3', businessId: 'b5', serviceId: 's27', date: yesterday, time: '15:00', status: 'completed', totalAmount: 80, commission: 2.40, paymentMethod: 'yape', paymentReference: '193847562', createdAt: yesterday },
  { id: 'r8', customerId: 'u7', businessId: 'b1', serviceId: 's2', date: d2, time: '09:00', status: 'confirmed', totalAmount: 25, commission: 2.00, paymentMethod: 'cash', paymentReference: 'CS-3M8VN', createdAt: today },
  { id: 'r9', customerId: 'u8', businessId: 'b1', serviceId: 's5', date: d3, time: '10:00', status: 'confirmed', totalAmount: 120, commission: 9.60, paymentMethod: 'card', cardBrand: 'Visa', paymentReference: '9900', createdAt: today },
  { id: 'r10', customerId: 'u2', businessId: 'b1', serviceId: 's4', date: tomorrow, time: '14:00', status: 'confirmed', totalAmount: 76.50, commission: 6.12, paymentMethod: 'plin', paymentReference: '720461839', createdAt: today },
  { id: 'r11', customerId: 'u7', businessId: 'b1', serviceId: 's6', date: today, time: '09:00', status: 'checkin', totalAmount: 35, commission: 2.80, paymentMethod: 'cash', paymentReference: 'CS-9D4HT', createdAt: today },
  { id: 'r12', customerId: 'u3', businessId: 'b1', serviceId: 's3', date: w1ago, time: '11:00', status: 'completed', totalAmount: 45, commission: 3.60, paymentMethod: 'card', cardBrand: 'Visa', paymentReference: '1881', createdAt: w1ago },
  ...B1_HISTORY,
  ...B2_HISTORY,
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rv1', reservationId: 'r3', customerId: 'u1', businessId: 'b1',
    rating: 5, comment: 'Excelente servicio. El personal fue muy amable y el acabado del encerado es de otro nivel. ¡Recomendado sin dudarlo!',
    serviceName: 'Lavado Completo', recommend: true, photos: [],
    sentiment: 'Positivo', reported: false, createdAt: daysAgo(2), isVerified: true,
  },
  {
    id: 'rv2', reservationId: 'r4', customerId: 'u2', businessId: 'b1',
    rating: 4, comment: 'Muy puntuales con la cita. El lavado básico es bastante completo. Solo faltó un poco más de detalle en las llantas.',
    serviceName: 'Lavado Básico', recommend: true, photos: [],
    sentiment: 'Positivo', reported: false, createdAt: daysAgo(9), isVerified: true,
  },
  {
    id: 'rv3', reservationId: 'r12', customerId: 'u3', businessId: 'b1',
    rating: 5, comment: 'Excelente servicio. El personal fue muy detallista con el interior del vehículo. Definitivamente volveré la próxima semana.',
    serviceName: 'Lavado Completo', recommend: true, photos: [],
    response: '¡Gracias por tu comentario, Pedro! Nos alegra mucho que hayas quedado satisfecho. Te esperamos pronto.',
    respondedAt: daysAgo(3),
    sentiment: 'Positivo', reported: false, createdAt: daysAgo(4), isVerified: true,
  },
  {
    id: 'rv4', reservationId: 'r4', customerId: 'u8', businessId: 'b1',
    rating: 4, comment: 'Muy buen lavado, aunque tardaron 15 minutos más de lo acordado. El resultado final vale la pena, el auto quedó impecable.',
    serviceName: 'Lavado de Salón', recommend: true, photos: [],
    response: '¡Gracias por tu comentario, Valeria! Trabajamos para mejorar nuestros tiempos. Te compensamos con 10% de descuento en tu próxima visita.',
    respondedAt: daysAgo(4),
    sentiment: 'Positivo', reported: false, createdAt: daysAgo(5), isVerified: true,
  },
  {
    id: 'rv5', reservationId: 'r3', customerId: 'u7', businessId: 'b1',
    rating: 2, comment: 'No secaron bien los espejos y quedaron manchas de agua. Esperaba más por el precio. La próxima vez lo pensaré mejor.',
    serviceName: 'Lavado Express', recommend: false, photos: [],
    sentiment: 'Crítico', reported: false, createdAt: daysAgo(7), isVerified: true,
  },
  {
    id: 'rv6', reservationId: 'r4', customerId: 'u1', businessId: 'b1',
    rating: 3, comment: 'Servicio promedio. Ni bueno ni malo, cumplieron con lo básico. El precio es justo para lo que ofrecen.',
    serviceName: 'Lavado Exterior', recommend: false, photos: [],
    sentiment: 'Neutral', reported: false, createdAt: daysAgo(10), isVerified: false,
  },
  {
    id: 'rv7', reservationId: 'r7', customerId: 'u3', businessId: 'b5',
    rating: 5, comment: 'Increíble detallado exterior. La pintura quedó como nueva después del clay bar y la corrección. Vale cada centavo.',
    serviceName: 'Detallado Exterior', recommend: true, photos: [],
    sentiment: 'Positivo', reported: false, createdAt: daysAgo(6), isVerified: true,
  },
  {
    id: 'rv8', reservationId: 'r6', customerId: 'u2', businessId: 'b2',
    rating: 4, comment: 'Me gustó mucho el enfoque ecológico. Precios razonables y personal atento. El encerado quedó perfecto.',
    serviceName: 'Lavado Premium', recommend: true, photos: [],
    sentiment: 'Positivo', reported: false, createdAt: daysAgo(3), isVerified: true,
  },
];

export const INITIAL_FLASH_OFFERS: FlashOffer[] = [
  {
    id: 'fo1', businessId: 'b6', businessName: 'EcoWash Express',
    serviceTitle: 'Lavado Premium + Encerado',
    discountPct: 35, originalPrice: 45, finalPrice: 29.25,
    expiresAt: new Date(Date.now() + 4 * 3600000 + 22 * 60000 + 15000).toISOString(),
    isBestSeller: true,
    photo: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200',
  },
  {
    id: 'fo2', businessId: 'b2', businessName: 'Eco-Detailing San Isidro',
    serviceTitle: 'Limpieza de Interiores',
    discountPct: 50, originalPrice: 60, finalPrice: 30,
    expiresAt: new Date(Date.now() + 12 * 3600000).toISOString(),
    isBestSeller: false,
    photo: 'https://images.unsplash.com/photo-1572385375697-c09dd41aeaa4?w=200',
  },
  {
    id: 'fo3', businessId: 'b5', businessName: 'Brillo Máximo Surco',
    serviceTitle: 'Lavado Completo',
    discountPct: 20, originalPrice: 40, finalPrice: 32,
    expiresAt: new Date(Date.now() + 23 * 3600000 + 59 * 60000 + 59000).toISOString(),
    isBestSeller: false,
    photo: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=200',
  },
  {
    id: 'fo4', businessId: 'b7', businessName: 'AutoSpa Premium',
    serviceTitle: 'Spa Completo',
    discountPct: 30, originalPrice: 60, finalPrice: 42,
    expiresAt: new Date(Date.now() + 2 * 3600000 + 30 * 60000).toISOString(),
    isBestSeller: false,
    photo: 'https://images.unsplash.com/photo-1577473403731-a37a2bc827c3?w=200',
  },
  {
    id: 'fo5', businessId: 'b1', businessName: 'Sparkle Wash Miraflores',
    serviceTitle: 'Detallado Premium',
    discountPct: 15, originalPrice: 120, finalPrice: 102,
    expiresAt: new Date(Date.now() + 8 * 3600000).toISOString(),
    isBestSeller: false,
    photo: 'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=200',
  },
];

// ─── Cupones ─────────────────────────────────────────────────────────────────

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'cp1',
    code: 'CLEAN20',
    title: '20%',
    subtitle: 'DESCUENTO',
    description: 'En cualquier servicio de lavado exterior o completo',
    discountType: 'percent',
    discountValue: 20,
    minAmount: 25,
    maxDiscountAmount: 30,
    expiresAt: new Date(Date.now() + 2 * 86400000).toISOString(),
    applicableCategories: ['Lavado'],
    usedBy: [],
    maxUses: 200,
    maxUsesPerUser: 1,
    createdBy: 'system',
    isActive: true,
    gradient: 'from-[#1D4ED8] via-[#2563EB] to-[#7C3AED]',
    badge: 'Por vencer',
  },
  {
    id: 'cp2',
    code: 'PROWEEK',
    title: 'S/15',
    subtitle: 'DESCUENTO',
    description: 'Descuento directo en tu siguiente servicio (mín. S/ 40)',
    discountType: 'fixed',
    discountValue: 15,
    minAmount: 40,
    expiresAt: new Date(Date.now() + 5 * 86400000).toISOString(),
    applicableCategories: [],
    usedBy: [],
    maxUsesPerUser: 1,
    createdBy: 'system',
    isActive: true,
    gradient: 'from-emerald-500 via-teal-500 to-cyan-600',
  },
  {
    id: 'cp3',
    code: 'NEWUSER',
    title: 'S/25',
    subtitle: 'GRATIS',
    description: 'Hasta S/ 25 en tu primer servicio de lavado básico',
    discountType: 'fixed',
    discountValue: 25,
    minAmount: 0,
    maxDiscountAmount: 25,
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
    applicableCategories: [],
    usedBy: [],
    maxUsesPerUser: 1,
    createdBy: 'system',
    isActive: true,
    gradient: 'from-orange-500 via-rose-500 to-pink-600',
    badge: 'Bienvenida',
  },
  {
    id: 'cp4',
    code: 'VERANO25',
    title: '25%',
    subtitle: 'VERANO',
    description: 'Promo de verano: 25% OFF en servicios Detallado y Premium',
    discountType: 'percent',
    discountValue: 25,
    minAmount: 60,
    maxDiscountAmount: 50,
    expiresAt: new Date(Date.now() + 10 * 86400000).toISOString(),
    applicableCategories: ['Detallado', 'Especial'],
    usedBy: [],
    maxUses: 100,
    maxUsesPerUser: 2,
    createdBy: 'admin',
    isActive: true,
    gradient: 'from-amber-400 via-orange-500 to-red-500',
    badge: 'Temporada',
  },
  {
    id: 'cp5',
    code: 'REFERIDO10',
    title: 'S/10',
    subtitle: 'REFERIDO',
    description: 'Premio por referir a un amigo que completó su primer servicio',
    discountType: 'fixed',
    discountValue: 10,
    minAmount: 20,
    expiresAt: new Date(Date.now() + 15 * 86400000).toISOString(),
    applicableCategories: [],
    usedBy: [],
    maxUsesPerUser: 1,
    createdBy: 'system',
    isActive: true,
    gradient: 'from-violet-500 via-purple-500 to-indigo-600',
    badge: 'Referido',
  },
  {
    id: 'cp6',
    code: 'LAVADOVIP',
    title: '15%',
    subtitle: 'LAVADO',
    description: 'Descuento en lavado completo o premium con encerado incluido',
    discountType: 'percent',
    discountValue: 15,
    minAmount: 35,
    maxDiscountAmount: 20,
    expiresAt: new Date(Date.now() + 8 * 86400000).toISOString(),
    applicableCategories: ['Lavado'],
    usedBy: [],
    maxUses: 150,
    maxUsesPerUser: 1,
    createdBy: 'admin',
    isActive: true,
    gradient: 'from-sky-500 via-blue-500 to-indigo-500',
    badge: 'Lavado',
  },
  {
    id: 'cp7',
    code: 'INVIERNO30',
    title: '30%',
    subtitle: 'INVIERNO',
    description: 'Promo de invierno: 30% OFF en lavado completo + protección cerámica',
    discountType: 'percent',
    discountValue: 30,
    minAmount: 40,
    maxDiscountAmount: 45,
    expiresAt: new Date(Date.now() + 20 * 86400000).toISOString(),
    applicableCategories: ['Lavado', 'Detallado'],
    usedBy: [],
    maxUses: 80,
    maxUsesPerUser: 1,
    createdBy: 'admin',
    isActive: true,
    gradient: 'from-cyan-400 via-blue-500 to-indigo-600',
    badge: 'Temporada',
  },
  {
    id: 'cp8',
    code: 'DETALLPRO',
    title: 'S/30',
    subtitle: 'DETALLADO',
    description: 'S/ 30 de descuento en cualquier servicio de detallado o especial',
    discountType: 'fixed',
    discountValue: 30,
    minAmount: 80,
    expiresAt: new Date(Date.now() + 12 * 86400000).toISOString(),
    applicableCategories: ['Detallado', 'Especial'],
    usedBy: [],
    maxUses: 60,
    maxUsesPerUser: 1,
    createdBy: 'admin',
    isActive: true,
    gradient: 'from-fuchsia-500 via-purple-600 to-violet-700',
  },
  {
    id: 'cp9',
    code: 'AMIGO15',
    title: 'S/15',
    subtitle: 'REFERIDO',
    description: 'Bono extra por referir 3 amigos — aplica en cualquier servicio',
    discountType: 'fixed',
    discountValue: 15,
    minAmount: 30,
    expiresAt: new Date(Date.now() + 25 * 86400000).toISOString(),
    applicableCategories: [],
    usedBy: [],
    maxUsesPerUser: 1,
    createdBy: 'system',
    isActive: true,
    gradient: 'from-pink-500 via-rose-500 to-red-500',
    badge: 'Referido',
  },
  {
    id: 'cp10',
    code: 'FLASH10',
    title: '10%',
    subtitle: 'FLASH',
    description: 'Descuento relámpago válido en cualquier servicio esta semana',
    discountType: 'percent',
    discountValue: 10,
    minAmount: 15,
    maxDiscountAmount: 15,
    expiresAt: new Date(Date.now() + 4 * 86400000).toISOString(),
    applicableCategories: [],
    usedBy: [],
    maxUses: 300,
    maxUsesPerUser: 1,
    createdBy: 'system',
    isActive: true,
    gradient: 'from-emerald-400 via-green-500 to-teal-600',
  },
];
