export type UserRole = 'customer' | 'business' | 'admin';
export type MembershipPlan = 'free' | 'pro' | 'max';
export type ReservationStatus = 'pending' | 'confirmed' | 'checkin' | 'completed' | 'cancelled';
export type BusinessStatus = 'pending' | 'approved' | 'suspended';
export type ServiceCategory = 'Lavado' | 'Detallado' | 'Especial' | 'Otros';

/** Métodos de pago reales del mercado peruano: efectivo, tarjeta, y billeteras móviles Yape/Plin. */
export type PaymentMethod = 'cash' | 'card' | 'yape' | 'plin';
export type CardBrand = 'Visa' | 'Mastercard' | 'Amex' | 'Diners';

export interface Vehicle {
  id: string;
  plate: string;
  brand: string;
  model: string;
}

export interface SavedPaymentMethod {
  id: string;
  brand: CardBrand;
  last4: string;
  expiry: string;
  holderName?: string;
  isDefault?: boolean;
}

export interface BlockedSlot {
  id: string;
  date: string;
  time: string;
  reason: string;
}

export interface PlatformConfig {
  commissions: { free: number; pro: number; max: number };
}

export interface AppFilters {
  search: string;
  types: string[];
  maxPrice: number;
  minRating: number;
  maxDistance: number;
  category: 'all' | 'pro' | 'verified';
}

export type NotificationIconType = 'reservation' | 'review' | 'promo' | 'report' | 'business' | 'flash' | 'payment';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  icon?: NotificationIconType;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: UserRole;
  membership: MembershipPlan;
  avatar?: string;
  referralCode: string;
  createdAt: string;
  emailVerified: boolean;
  businessId?: string;
  vehicles: Vehicle[];
  paymentMethods: SavedPaymentMethod[];
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  category: ServiceCategory;
  isActive: boolean;
  order: number;
}

export interface WeeklySchedule {
  day: string;
  open: string;
  close: string;
  closed: boolean;
}

export interface Promotion {
  id: string;
  title: string;
  description: string;
  value: string;        // e.g. "-20%" or "S/15"
  type: 'percentage' | 'fixed' | 'free';
  discountAmount: number;
  days: string[];       // ['L','M','X','J','V','S','D']
  startTime: string;
  endTime: string;
  couponsAvailable: number;
  usedCount: number;
  status: 'active' | 'scheduled' | 'finished';
  validUntil: string;
}

export interface Business {
  id: string;
  name: string;
  address: string;
  district: string;
  ruc: string;
  lat: number;
  lng: number;
  phone: string;
  email: string;
  photos: string[];
  logo?: string;
  description: string;
  schedule: WeeklySchedule[];
  services: Service[];
  promotions: Promotion[];
  rating: number;
  totalReviews: number;
  membership: MembershipPlan;
  status: BusinessStatus;
  ownerId: string;
  createdAt: string;
  cancellationPolicy: string;
  category: string;
  isVerified: boolean;
  acceptedPayments: PaymentMethod[];
  /** Número de celular afiliado a Yape/Plin para recibir pagos por QR (suele ser el mismo de contacto). */
  walletPhone?: string;
  blockedSlots: BlockedSlot[];
}

export interface Reservation {
  id: string;
  customerId: string;
  businessId: string;
  serviceId: string;
  date: string;
  time: string;
  status: ReservationStatus;
  totalAmount: number;
  commission: number;
  paymentMethod: PaymentMethod;
  /** Número de operación (Yape/Plin), código de presentación (efectivo) o últimos 4 dígitos (tarjeta). */
  paymentReference?: string;
  cardBrand?: CardBrand;
  createdAt: string;
  cancelReason?: string;
  cancelledBy?: 'customer' | 'business';
  penaltyApplied?: boolean;
}

export interface Review {
  id: string;
  reservationId: string;
  customerId: string;
  businessId: string;
  rating: number;
  comment: string;
  serviceName: string;
  recommend: boolean;
  photos: string[];
  response?: string;
  respondedAt?: string;
  sentiment: 'Positivo' | 'Neutral' | 'Crítico';
  reported: boolean;
  createdAt: string;
  isVerified: boolean;
}

export interface FlashOffer {
  id: string;
  businessId: string;
  businessName: string;
  serviceTitle: string;
  discountPct: number;
  originalPrice: number;
  finalPrice: number;
  expiresAt: string;
  isBestSeller: boolean;
  photo: string;
}
