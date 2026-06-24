import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Business, Reservation, Review, FlashOffer, MembershipPlan, PlatformConfig, AppFilters, Vehicle, SavedPaymentMethod, BlockedSlot } from '../types';
import { INITIAL_USERS, INITIAL_BUSINESSES, INITIAL_RESERVATIONS, INITIAL_REVIEWS, INITIAL_FLASH_OFFERS, INITIAL_PLATFORM_CONFIG } from '../mocks/initialData';

const DEFAULT_FILTERS: AppFilters = {
  search: '', types: [], maxPrice: 100, minRating: 0, maxDistance: 20, category: 'all',
};

interface AppStore {
  users: User[];
  businesses: Business[];
  reservations: Reservation[];
  reviews: Review[];
  flashOffers: FlashOffer[];
  currentUserId: string | null;
  platformConfig: PlatformConfig;
  filters: AppFilters;
  /** true una vez que el dispositivo ya vio el Onboarding (Splash → Onboarding solo aparece la primera vez). */
  hasSeenOnboarding: boolean;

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

  // Reset
  resetToInitialData: () => void;

  // Onboarding
  markOnboardingSeen: () => void;
}

const INITIAL = {
  users: INITIAL_USERS,
  businesses: INITIAL_BUSINESSES,
  reservations: INITIAL_RESERVATIONS,
  reviews: INITIAL_REVIEWS,
  flashOffers: INITIAL_FLASH_OFFERS,
  currentUserId: null,
  platformConfig: INITIAL_PLATFORM_CONFIG,
  filters: DEFAULT_FILTERS,
  hasSeenOnboarding: false,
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

      resetToInitialData: () => set({ ...INITIAL }),

      markOnboardingSeen: () => set({ hasSeenOnboarding: true }),
    }),
    {
      name: 'optiwash_v2',
      version: 4,
      migrate: (persisted) => {
        const state = persisted as Partial<AppStore> & Record<string, unknown>;
        if (Array.isArray(state.users)) {
          state.users = (state.users as User[]).map(u => ({
            ...u,
            vehicles: u.vehicles ?? [],
            paymentMethods: (u.paymentMethods ?? []).map(pm => ({
              ...pm,
              brand: (pm.brand as string) === 'Amex' || pm.brand === 'Visa' || pm.brand === 'Mastercard' || pm.brand === 'Diners' ? pm.brand : 'Visa',
            })),
          }));
        }
        if (Array.isArray(state.businesses)) {
          state.businesses = (state.businesses as Business[]).map(b => ({
            ...b,
            blockedSlots: b.blockedSlots ?? [],
            // Las versiones anteriores usaban 'app' como método genérico de billetera digital; lo migramos a Yape.
            acceptedPayments: (b.acceptedPayments as string[]).map(p => (p === 'app' ? 'yape' : p)) as Business['acceptedPayments'],
          }));
        }
        if (Array.isArray(state.reservations)) {
          state.reservations = (state.reservations as Reservation[]).map(r => ({
            ...r,
            paymentMethod: (r.paymentMethod as string) === 'app' ? 'yape' : r.paymentMethod,
          }));
        }
        if (!state.platformConfig) state.platformConfig = INITIAL_PLATFORM_CONFIG;
        if (!state.filters) state.filters = DEFAULT_FILTERS;
        if (typeof state.hasSeenOnboarding !== 'boolean') state.hasSeenOnboarding = true;
        return state;
      },
    }
  )
);
