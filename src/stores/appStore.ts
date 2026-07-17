import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Business, Reservation, Review, FlashOffer, MembershipPlan, PlatformConfig, AppFilters, Vehicle, SavedPaymentMethod, BlockedSlot, Coupon } from '../types';
import { INITIAL_USERS, INITIAL_BUSINESSES, INITIAL_RESERVATIONS, INITIAL_REVIEWS, INITIAL_FLASH_OFFERS, INITIAL_PLATFORM_CONFIG, INITIAL_COUPONS } from '../mocks/initialData';

const DEFAULT_FILTERS: AppFilters = {
  search: '', types: [], maxPrice: 100, minRating: 0, maxDistance: 20, category: 'all',
};

/** Resultado de validar un cupón */
export interface CouponValidationResult {
  valid: boolean;
  coupon?: Coupon;
  discount: number;
  error?: string;
}

interface AppStore {
  users: User[];
  businesses: Business[];
  reservations: Reservation[];
  reviews: Review[];
  flashOffers: FlashOffer[];
  coupons: Coupon[];
  currentUserId: string | null;
  platformConfig: PlatformConfig;
  filters: AppFilters;
  hasSeenOnboarding: boolean;
  /** Tema del Partner Portal (negocio) — independiente del panel admin */
  businessTheme: 'light' | 'dark';
  /** Tema del panel de Administración — independiente del Partner Portal */
  adminTheme: 'light' | 'dark';

  // Auth
  login: (email: string, password: string) => User | null;
  logout: () => void;
  register: (data: Partial<User>) => User;
  getCurrentUser: () => User | null;
  updateUser: (id: string, data: Partial<User>) => void;

  // Business
  getBusiness: (id: string) => Business | undefined;
  getMyBusiness: () => Business | undefined;
  updateBusiness: (id: string, data: Partial<Business>) => void;
  addBusiness: (b: Business) => void;

  // Reservations
  addReservation: (r: Reservation) => void;
  updateReservation: (id: string, data: Partial<Reservation>) => void;
  getMyReservations: () => Reservation[];
  getBusinessReservations: (bId: string) => Reservation[];

  // Reviews
  addReview: (r: Review) => void;
  updateReview: (id: string, data: Partial<Review>) => void;
  getBusinessReviews: (bId: string) => Review[];

  // Membership
  upgradeMembership: (userId: string, plan: MembershipPlan) => void;
  upgradeBusinessMembership: (bizId: string, plan: MembershipPlan) => void;

  // Platform config
  setCommissions: (commissions: PlatformConfig['commissions']) => void;
  getCommissionRate: (plan: MembershipPlan) => number;

  // Filters
  setFilters: (f: Partial<AppFilters>) => void;
  resetFilters: () => void;

  // Vehicles & payment methods
  addVehicle: (userId: string, v: Omit<Vehicle, 'id'>) => void;
  removeVehicle: (userId: string, vehicleId: string) => void;
  addPaymentMethod: (userId: string, pm: Omit<SavedPaymentMethod, 'id'>) => void;
  removePaymentMethod: (userId: string, pmId: string) => void;

  // Blocked slots
  addBlockedSlot: (businessId: string, slot: Omit<BlockedSlot, 'id'>) => void;
  removeBlockedSlot: (businessId: string, slotId: string) => void;

  // Coupons
  validateCoupon: (code: string, userId: string, amount: number, serviceCategory?: string, businessId?: string) => CouponValidationResult;
  markCouponUsed: (couponId: string, userId: string) => void;
  addCoupon: (c: Omit<Coupon, 'id' | 'usedBy'>) => void;
  updateCoupon: (id: string, data: Partial<Coupon>) => void;
  deleteCoupon: (id: string) => void;
  getActiveCoupons: () => Coupon[];

  // Reset
  resetToInitialData: () => void;

  // Onboarding
  markOnboardingSeen: () => void;

  // Theming (scoped per dashboard)
  toggleBusinessTheme: () => void;
  toggleAdminTheme: () => void;
}

const INITIAL = {
  users: INITIAL_USERS,
  businesses: INITIAL_BUSINESSES,
  reservations: INITIAL_RESERVATIONS,
  reviews: INITIAL_REVIEWS,
  flashOffers: INITIAL_FLASH_OFFERS,
  coupons: INITIAL_COUPONS,
  currentUserId: null,
  platformConfig: INITIAL_PLATFORM_CONFIG,
  filters: DEFAULT_FILTERS,
  hasSeenOnboarding: false,
  businessTheme: 'light' as const,
  adminTheme: 'light' as const,
};

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...INITIAL,

      login: (email, password) => {
        const user = get().users.find(u => u.email === email && u.password === password);
        if (user) { set({ currentUserId: user.id }); return user; }
        return null;
      },

      logout: () => set({ currentUserId: null }),

      register: (data) => {
        const newUser: User = {
          id: `u${Date.now()}`, name: data.name || '', email: data.email || '',
          password: data.password || '', role: data.role || 'customer',
          membership: 'free', referralCode: `USER${Date.now().toString().slice(-6)}`,
          createdAt: new Date().toISOString().split('T')[0],
          emailVerified: true, businessId: data.businessId,
          vehicles: [], paymentMethods: [],
        };
        set(s => ({ users: [...s.users, newUser] }));
        return newUser;
      },

      getCurrentUser: () => {
        const { users, currentUserId } = get();
        return users.find(u => u.id === currentUserId) || null;
      },

      updateUser: (id, data) => set(s => ({ users: s.users.map(u => u.id === id ? { ...u, ...data } : u) })),

      getBusiness: (id) => get().businesses.find(b => b.id === id),

      getMyBusiness: () => {
        const user = get().getCurrentUser();
        if (!user?.businessId) return undefined;
        return get().businesses.find(b => b.id === user.businessId);
      },

      updateBusiness: (id, data) => set(s => ({ businesses: s.businesses.map(b => b.id === id ? { ...b, ...data } : b) })),

      addBusiness: (b) => set(s => ({ businesses: [...s.businesses, b] })),

      addReservation: (r) => set(s => ({ reservations: [...s.reservations, r] })),

      updateReservation: (id, data) => set(s => ({
        reservations: s.reservations.map(r => r.id === id ? { ...r, ...data } : r)
      })),

      getMyReservations: () => {
        const user = get().getCurrentUser();
        return user ? get().reservations.filter(r => r.customerId === user.id) : [];
      },

      getBusinessReservations: (bId) => get().reservations.filter(r => r.businessId === bId),

      addReview: (r) => {
        set(s => ({ reviews: [...s.reviews, r] }));
        const allReviews = [...get().reviews];
        const bizReviews = allReviews.filter(rv => rv.businessId === r.businessId);
        const avg = bizReviews.reduce((s, rv) => s + rv.rating, 0) / bizReviews.length;
        get().updateBusiness(r.businessId, { rating: Math.round(avg * 10) / 10, totalReviews: bizReviews.length });
      },

      updateReview: (id, data) => set(s => ({ reviews: s.reviews.map(r => r.id === id ? { ...r, ...data } : r) })),

      getBusinessReviews: (bId) => get().reviews.filter(r => r.businessId === bId),

      upgradeMembership: (userId, plan) => get().updateUser(userId, { membership: plan }),

      upgradeBusinessMembership: (bizId, plan) => get().updateBusiness(bizId, { membership: plan }),

      setCommissions: (commissions) => set(s => ({ platformConfig: { ...s.platformConfig, commissions } })),

      getCommissionRate: (plan) => get().platformConfig.commissions[plan],

      setFilters: (f) => set(s => ({ filters: { ...s.filters, ...f } })),

      resetFilters: () => set({ filters: DEFAULT_FILTERS }),

      addVehicle: (userId, v) => set(s => ({
        users: s.users.map(u => u.id === userId ? { ...u, vehicles: [...u.vehicles, { ...v, id: `v${Date.now()}` }] } : u)
      })),

      removeVehicle: (userId, vehicleId) => set(s => ({
        users: s.users.map(u => u.id === userId ? { ...u, vehicles: u.vehicles.filter(v => v.id !== vehicleId) } : u)
      })),

      addPaymentMethod: (userId, pm) => set(s => ({
        users: s.users.map(u => u.id === userId ? { ...u, paymentMethods: [...u.paymentMethods, { ...pm, id: `pm${Date.now()}` }] } : u)
      })),

      removePaymentMethod: (userId, pmId) => set(s => ({
        users: s.users.map(u => u.id === userId ? { ...u, paymentMethods: u.paymentMethods.filter(p => p.id !== pmId) } : u)
      })),

      addBlockedSlot: (businessId, slot) => set(s => ({
        businesses: s.businesses.map(b => b.id === businessId ? { ...b, blockedSlots: [...b.blockedSlots, { ...slot, id: `bl${Date.now()}` }] } : b)
      })),

      removeBlockedSlot: (businessId, slotId) => set(s => ({
        businesses: s.businesses.map(b => b.id === businessId ? { ...b, blockedSlots: b.blockedSlots.filter(sl => sl.id !== slotId) } : b)
      })),

      // ─── Coupons ────────────────────────────────────────────────────────────

      validateCoupon: (code, userId, amount, serviceCategory, businessId) => {
        const coupon = get().coupons.find(c => c.code.toUpperCase() === code.toUpperCase());

        if (!coupon)           return { valid: false, discount: 0, error: 'Código de cupón no válido' };
        if (!coupon.isActive)  return { valid: false, discount: 0, error: 'Este cupón ya no está disponible' };
        if (new Date(coupon.expiresAt) < new Date())
                               return { valid: false, discount: 0, error: 'Este cupón ha expirado' };
        if (amount < coupon.minAmount)
                               return { valid: false, discount: 0, error: `Monto mínimo para este cupón: ${coupon.minAmount > 0 ? `S/ ${coupon.minAmount.toFixed(2)}` : 'sin mínimo'}` };

        const userUses = coupon.usedBy.filter(id => id === userId).length;
        if (userUses >= coupon.maxUsesPerUser)
                               return { valid: false, discount: 0, error: userUses === 1 ? 'Ya usaste este cupón' : `Ya usaste este cupón ${userUses} veces (máximo ${coupon.maxUsesPerUser})` };

        if (coupon.maxUses != null && coupon.usedBy.length >= coupon.maxUses)
                               return { valid: false, discount: 0, error: 'Este cupón ya alcanzó el límite de usos' };

        if (coupon.applicableCategories.length > 0 && serviceCategory && !coupon.applicableCategories.includes(serviceCategory))
                               return { valid: false, discount: 0, error: `Solo aplica a: ${coupon.applicableCategories.join(', ')}` };

        if (coupon.applicableBusinessId && businessId && coupon.applicableBusinessId !== businessId)
                               return { valid: false, discount: 0, error: 'Este cupón no aplica a este negocio' };

        // Calcular descuento
        let discount = coupon.discountType === 'percent'
          ? amount * (coupon.discountValue / 100)
          : coupon.discountValue;

        if (coupon.maxDiscountAmount != null) discount = Math.min(discount, coupon.maxDiscountAmount);
        discount = Math.min(discount, amount); // no puede superar el total
        discount = Math.round(discount * 100) / 100;

        return { valid: true, coupon, discount };
      },

      markCouponUsed: (couponId, userId) => set(s => ({
        coupons: s.coupons.map(c => c.id === couponId ? { ...c, usedBy: [...c.usedBy, userId] } : c)
      })),

      addCoupon: (c) => set(s => ({
        coupons: [...s.coupons, { ...c, id: `cp${Date.now()}`, usedBy: [] }]
      })),

      updateCoupon: (id, data) => set(s => ({
        coupons: s.coupons.map(c => c.id === id ? { ...c, ...data } : c)
      })),

      deleteCoupon: (id) => set(s => ({ coupons: s.coupons.filter(c => c.id !== id) })),

      getActiveCoupons: () => get().coupons.filter(c => c.isActive && new Date(c.expiresAt) > new Date()),

      resetToInitialData: () => set({ ...INITIAL }),

      markOnboardingSeen: () => set({ hasSeenOnboarding: true }),

      toggleBusinessTheme: () => set(s => ({ businessTheme: s.businessTheme === 'dark' ? 'light' : 'dark' })),
      toggleAdminTheme: () => set(s => ({ adminTheme: s.adminTheme === 'dark' ? 'light' : 'dark' })),
    }),
    {
      name: 'optiwash_v2',
      version: 7,
      migrate: (persisted) => {
        const state = persisted as Partial<AppStore> & Record<string, unknown>;
        if (state.businessTheme !== 'light' && state.businessTheme !== 'dark') state.businessTheme = 'light';
        if (state.adminTheme !== 'light' && state.adminTheme !== 'dark') state.adminTheme = 'light';
        if (Array.isArray(state.users)) {
          state.users = (state.users as User[]).map(u => ({
            ...u, vehicles: u.vehicles ?? [], paymentMethods: u.paymentMethods ?? [],
          }));
        }
        if (Array.isArray(state.businesses)) {
          state.businesses = (state.businesses as Business[]).map(b => ({
            ...b, blockedSlots: b.blockedSlots ?? [],
            acceptedPayments: (b.acceptedPayments as string[]).map(p => (p === 'app' ? 'yape' : p)) as Business['acceptedPayments'],
          }));
        }
        if (Array.isArray(state.reservations)) {
          state.reservations = (state.reservations as Reservation[]).map(r => ({
            ...r, paymentMethod: (r.paymentMethod as string) === 'app' ? 'yape' : r.paymentMethod,
          }));
        }
        // Mergear cupones nuevos que no existan en el estado persistido
        if (!Array.isArray(state.coupons) || (state.coupons as Coupon[]).length === 0) {
          state.coupons = INITIAL_COUPONS;
        } else {
          const existingIds = new Set((state.coupons as Coupon[]).map(c => c.id));
          const newCoupons = INITIAL_COUPONS.filter(c => !existingIds.has(c.id));
          if (newCoupons.length > 0) {
            state.coupons = [...(state.coupons as Coupon[]), ...newCoupons];
          }
        }
        if (!state.platformConfig) state.platformConfig = INITIAL_PLATFORM_CONFIG;
        if (!state.filters) state.filters = DEFAULT_FILTERS;
        if (typeof state.hasSeenOnboarding !== 'boolean') state.hasSeenOnboarding = true;
        return state;
      },
    }
  )
);
