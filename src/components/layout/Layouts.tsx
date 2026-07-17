import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Map, Calendar, Tag, Search, User, Menu, X, LogOut } from 'lucide-react';
import { useStore } from '../../stores/appStore';
import { cn } from '../../utils';
import { getMockNotifications } from '../../utils';
import { ConfirmModal, NotificationsDropdown, Logo } from '../ui';
import { ThemeToggle } from '../ThemeToggle';

// ─── MobilePage: centers app-like screens on larger viewports ────────────────
export const MobilePage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen w-full bg-gray-100 flex justify-center">
    <div className="w-full max-w-md min-h-screen relative">
      {children}
    </div>
  </div>
);

// ─── Customer bottom nav layout (mobile-first, PDF page 8) ───────────────────
const CUSTOMER_NAV = [
  { path: '/home', icon: Map, label: 'Explorar' },
  { path: '/my-reservations', icon: Calendar, label: 'Reservas' },
  { path: '/promos', icon: Tag, label: 'Promos' },
  { path: '/profile', icon: User, label: 'Perfil' },
];

export const CustomerLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useStore();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen w-full bg-gray-100 flex justify-center">
      <div className="w-full max-w-md bg-gray-50 min-h-screen flex flex-col relative">
        {/* Content */}
        <main className="flex-1 pb-20 overflow-y-auto">
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} key={location.pathname}>
            {children}
          </motion.div>
        </main>

        {/* Bottom Navigation (PDF page 8, +Salir for logout) */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-100 z-30 shadow-lg">
          <div className="flex items-center justify-around py-2 px-1">
            {CUSTOMER_NAV.map(({ path, icon: Icon, label }) => {
              const active = location.pathname === path;
              return (
                <button key={path} onClick={() => navigate(path)}
                  className="flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition-all min-w-0 flex-1">
                  <Icon size={21} className={active ? 'text-[#2563EB]' : 'text-gray-400'} strokeWidth={active ? 2.5 : 1.8} />
                  <span className={`text-[10px] font-semibold ${active ? 'text-[#2563EB]' : 'text-gray-400'}`}>{label}</span>
                </button>
              );
            })}
            <button onClick={() => setLogoutOpen(true)}
              className="flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition-all min-w-0 flex-1">
              <LogOut size={21} className="text-gray-400" strokeWidth={1.8} />
              <span className="text-[10px] font-semibold text-gray-400">Salir</span>
            </button>
          </div>
        </nav>

        <ConfirmModal
          isOpen={logoutOpen} onClose={() => setLogoutOpen(false)} onConfirm={handleLogout}
          title="Cerrar sesión" message="¿Seguro que deseas cerrar tu sesión en OptiWash?"
          confirmLabel="Cerrar sesión" cancelLabel="Cancelar" danger icon={<LogOut size={24} />}
        />
      </div>
    </div>
  );
};

// ─── Business sidebar layout (desktop, PDF pages 14-20) ─────────────────────
import { LayoutDashboard, Wrench, Star, BarChart2, Settings, ChevronRight } from 'lucide-react';

const BUSINESS_NAV = [
  { path: '/business/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/business/calendar', icon: Calendar, label: 'Calendar' },
  { path: '/business/services', icon: Wrench, label: 'Services' },
  { path: '/business/promotions', icon: Tag, label: 'Promotions' },
  { path: '/business/reviews', icon: Star, label: 'Reviews' },
  { path: '/business/analytics', icon: BarChart2, label: 'Analytics' },
  { path: '/business/settings', icon: Settings, label: 'Settings' },
];

export const BusinessLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { getCurrentUser, logout, businessTheme, toggleBusinessTheme } = useStore();
  const user = getCurrentUser();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [notifications, setNotifications] = useState(() => getMockNotifications('business'));
  const isDark = businessTheme === 'dark';

  const handleLogout = () => { logout(); navigate('/login'); };

  const Sidebar = (
    <div className="w-52 bg-white dark:bg-[#0F172A] border-r border-gray-100 dark:border-white/10 flex flex-col h-full transition-colors">
      {/* Logo */}
      <div className="px-5 py-4 border-b border-gray-100 dark:border-white/10">
        <div className="flex items-center gap-2">
          <Logo size="md" />
          <span className="font-extrabold text-gray-800 dark:text-white">CleanSpot</span>
        </div>
        <span className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 block">Partner Portal</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5">
        {BUSINESS_NAV.map(({ path, icon: Icon, label }) => {
          const active = location.pathname === path;
          return (
            <button key={path} onClick={() => { navigate(path); setMobileOpen(false); }}
              className={cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                active ? 'bg-[#2563EB] text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-800 dark:hover:text-white')}>
              <Icon size={17} />
              <span>{label}</span>
              {active && <ChevronRight size={13} className="ml-auto opacity-70" />}
            </button>
          );
        })}
      </nav>

      {/* User info + Logout */}
      <div className="p-3 border-t border-gray-100 dark:border-white/10 space-y-2">
        <div className="flex items-center gap-2 px-2">
          <div className="w-8 h-8 bg-[#2563EB]/10 dark:bg-[#2563EB]/20 rounded-full flex items-center justify-center text-sm font-bold text-[#2563EB] dark:text-blue-300 shrink-0">
            {user?.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-gray-800 dark:text-white truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={() => setLogoutOpen(true)}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
          <LogOut size={17} /> Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <div className={cn('min-h-screen flex bg-gray-50 dark:bg-[#0B1220] transition-colors', isDark && 'dark')}>
      {/* Desktop sidebar */}
      <div className="hidden md:flex md:sticky md:top-0 md:h-screen md:shrink-0">{Sidebar}</div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative z-50 flex h-full">{Sidebar}</div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white dark:bg-[#0F172A] border-b border-gray-100 dark:border-white/10 px-3 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-20 gap-2 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <button className="md:hidden p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 shrink-0 text-gray-700 dark:text-gray-300" onClick={() => setMobileOpen(true)}>
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <Logo size="sm" />
              <span className="font-extrabold text-gray-800 dark:text-white text-sm truncate">CleanSpot</span>
            </div>
            <span className="text-gray-300 dark:text-gray-700 hidden lg:block">|</span>
            <span className="text-sm text-gray-500 dark:text-gray-400 hidden lg:block">Partner Portal</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative hidden lg:block">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
              <input placeholder="Search..." className="pl-8 pr-4 py-2 text-sm border border-gray-200 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder-gray-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 w-52 transition-colors" />
            </div>
            <ThemeToggle isDark={isDark} onToggle={toggleBusinessTheme} />
            <NotificationsDropdown notifications={notifications}
              onMarkAllRead={() => setNotifications(ns => ns.map(n => ({ ...n, read: true })))}
              onItemClick={(id) => setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n))} />
            <div className="w-8 h-8 bg-[#2563EB]/10 dark:bg-[#2563EB]/20 rounded-full flex items-center justify-center text-sm font-bold text-[#2563EB] dark:text-blue-300 shrink-0">
              {user?.name.charAt(0)}
            </div>
            <button onClick={() => setLogoutOpen(true)} className="hidden md:flex p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 text-red-500 dark:text-red-400" title="Cerrar sesión">
              <LogOut size={17} />
            </button>
          </div>
        </header>

        <main className="flex-1 p-3 sm:p-6 overflow-y-auto bg-gray-50 dark:bg-[#0B1220] transition-colors">
          <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} key={location.pathname}>
            {children}
          </motion.div>
        </main>

        <footer className="bg-white dark:bg-[#0F172A] border-t border-gray-100 dark:border-white/10 px-3 sm:px-6 py-3 text-xs text-gray-400 dark:text-gray-500 flex flex-col sm:flex-row items-center justify-between gap-2 text-center transition-colors">
          <span>© 2026 CleanSpot Lima. All rights reserved.</span>
          <div className="flex gap-4">
            <a href="#" className="hover:text-gray-600 dark:hover:text-gray-300">Privacy</a>
            <a href="#" className="hover:text-gray-600 dark:hover:text-gray-300">Terms</a>
            <a href="#" className="hover:text-gray-600 dark:hover:text-gray-300">Help</a>
          </div>
        </footer>
      </div>

      <ConfirmModal
        isOpen={logoutOpen} onClose={() => setLogoutOpen(false)} onConfirm={handleLogout}
        title="Cerrar sesión" message="¿Seguro que deseas cerrar sesión del Partner Portal?"
        confirmLabel="Cerrar sesión" cancelLabel="Cancelar" danger icon={<LogOut size={24} />}
      />
    </div>
  );
};

// ─── Admin Layout ─────────────────────────────────────────────────────────────
import { Building2, Users, FileText, HeadphonesIcon, CreditCard } from 'lucide-react';

const ADMIN_NAV = [
  { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/admin/businesses', icon: Building2, label: 'Negocios' },
  { path: '/admin/users', icon: Users, label: 'Usuarios' },
  { path: '/admin/plans', icon: CreditCard, label: 'Planes' },
  { path: '/admin/reports', icon: FileText, label: 'Reportes' },
  { path: '/admin/coupons', icon: Tag, label: 'Cupones' },
  { path: '/admin/support', icon: HeadphonesIcon, label: 'Soporte' },
];

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, getCurrentUser, adminTheme, toggleAdminTheme } = useStore();
  const user = getCurrentUser();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [notifications, setNotifications] = useState(() => getMockNotifications('admin'));
  const isDark = adminTheme === 'dark';

  const handleLogout = () => { logout(); navigate('/login'); };

  const Sidebar = (
    <div className="w-52 bg-gray-900 dark:bg-[#05070C] text-white flex flex-col h-full transition-colors">
      <div className="px-5 py-4 border-b border-gray-800 dark:border-white/5 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Logo size="md" />
            <span className="font-extrabold">CleanSpot</span>
          </div>
          <span className="text-xs text-gray-500 mt-0.5 block">Admin Panel</span>
        </div>
        <button className="md:hidden p-1 rounded-lg hover:bg-gray-800 dark:hover:bg-white/10" onClick={() => setMobileOpen(false)}>
          <X size={18} />
        </button>
      </div>
      <nav className="flex-1 p-3 space-y-0.5">
        {ADMIN_NAV.map(({ path, icon: Icon, label }) => {
          const active = location.pathname.startsWith(path);
          return (
            <button key={path} onClick={() => { navigate(path); setMobileOpen(false); }}
              className={cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                active ? 'bg-[#2563EB] text-white' : 'text-gray-400 hover:bg-gray-800 dark:hover:bg-white/5 hover:text-white')}>
              <Icon size={16} /> {label}
            </button>
          );
        })}
      </nav>
      <div className="p-3 border-t border-gray-800 dark:border-white/5 space-y-2">
        <div className="flex items-center gap-2 px-2">
          <div className="w-8 h-8 bg-[#2563EB]/20 rounded-full flex items-center justify-center text-sm font-bold text-blue-300 shrink-0">
            {user?.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={() => setLogoutOpen(true)}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm text-red-400 hover:bg-gray-800 dark:hover:bg-white/5">
          <LogOut size={16} /> Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <div className={cn('min-h-screen flex bg-gray-50 dark:bg-[#0B1220] transition-colors', isDark && 'dark')}>
      {/* Desktop sidebar */}
      <div className="hidden md:flex md:sticky md:top-0 md:h-screen">{Sidebar}</div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative z-50 flex h-full">{Sidebar}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="md:hidden bg-white dark:bg-[#0F172A] border-b border-gray-100 dark:border-white/10 px-3 py-3 flex items-center justify-between sticky top-0 z-20 transition-colors">
          <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300" onClick={() => setMobileOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <Logo size="sm" />
            <span className="font-extrabold text-gray-800 dark:text-white text-sm">CleanSpot Admin</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle isDark={isDark} onToggle={toggleAdminTheme} />
            <NotificationsDropdown notifications={notifications}
              onMarkAllRead={() => setNotifications(ns => ns.map(n => ({ ...n, read: true })))}
              onItemClick={(id) => setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n))} />
          </div>
        </header>

        {/* Desktop top bar */}
        <header className="hidden md:flex bg-white dark:bg-[#0F172A] border-b border-gray-100 dark:border-white/10 px-6 py-3 items-center justify-between sticky top-0 z-20 transition-colors">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <input placeholder="Buscar negocios, usuarios..." className="pl-8 pr-4 py-2 text-sm border border-gray-200 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder-gray-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 w-64 transition-colors" />
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle isDark={isDark} onToggle={toggleAdminTheme} />
            <NotificationsDropdown notifications={notifications}
              onMarkAllRead={() => setNotifications(ns => ns.map(n => ({ ...n, read: true })))}
              onItemClick={(id) => setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n))} />
            <button onClick={() => setLogoutOpen(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10">
              <LogOut size={15} /> Cerrar sesión
            </button>
          </div>
        </header>

        <main className="flex-1 p-3 sm:p-6 overflow-y-auto bg-gray-50 dark:bg-[#0B1220] transition-colors">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={location.pathname}>
            {children}
          </motion.div>
        </main>
      </div>

      <ConfirmModal
        isOpen={logoutOpen} onClose={() => setLogoutOpen(false)} onConfirm={handleLogout}
        title="Cerrar sesión" message="¿Seguro que deseas cerrar sesión del panel de administración?"
        confirmLabel="Cerrar sesión" cancelLabel="Cancelar" danger icon={<LogOut size={24} />}
      />
    </div>
  );
};
