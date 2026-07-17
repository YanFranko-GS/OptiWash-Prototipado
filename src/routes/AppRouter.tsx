import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useStore } from '../stores/appStore';
import { CustomerLayout, BusinessLayout, AdminLayout, MobilePage } from '../components/layout/Layouts';
import { NetworkStatusBar } from '../components/NetworkStatusBar';

import { SplashPage, OnboardingPage, RegisterPage, LoginPage } from '../pages/auth/AuthPages';
import BusinessLandingPage from '../pages/auth/BusinessLanding';
import QrRedirectPage from '../pages/QrRedirect';

import HomePage, { FiltersPage } from '../pages/customer/HomePage';
import CarWashDetailPage from '../pages/customer/CarWashDetail';
import ReservationFlowPage from '../pages/customer/ReservationFlow';
import MyReservationsPage from '../pages/customer/MyReservations';
import LeaveReviewPage from '../pages/customer/LeaveReview';
import ProfilePage from '../pages/customer/ProfilePage';
import PlansPage from '../pages/customer/PlansPage';
import PromosPage from '../pages/customer/PromosPage';

import BusinessDashboardPage from '../pages/business/BusinessDashboard';
import CalendarPage from '../pages/business/CalendarPage';
import ServicesPage from '../pages/business/ServicesPage';
import PromotionsPage from '../pages/business/PromotionsPage';
import BusinessReviewsPage from '../pages/business/BusinessReviewsPage';
import AnalyticsPage from '../pages/business/AnalyticsPage';
import BusinessSettingsPage from '../pages/business/BusinessSettingsPage';

import { AdminDashboardPage, AdminBusinessesPage, AdminUsersPage, AdminPlansPage, AdminReportsPage, AdminSupportPage, AdminCouponsPage } from '../pages/admin/AdminPages';

const ProtectedRoute: React.FC<{ children: React.ReactNode; role?: 'customer' | 'business' | 'admin' }> = ({ children, role }) => {
  const { getCurrentUser } = useStore();
  const user = getCurrentUser();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (role && user.role !== role) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'business') return <Navigate to="/business/dashboard" replace />;
    return <Navigate to="/home" replace />;
  }
  return <>{children}</>;
};

const ResetButton: React.FC = () => {
  const { resetToInitialData } = useStore();
  return (
    <button onClick={() => { resetToInitialData(); window.location.href = '/login'; }}
      className="fixed bottom-24 right-3 z-50 bg-gray-800 text-white text-xs px-3 py-1.5 rounded-full opacity-30 hover:opacity-100 transition-opacity">
      Reset
    </button>
  );
};

const NotFound: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
    <h1 className="text-6xl font-extrabold text-gray-200">404</h1>
    <p className="text-gray-500 mt-2">Pagina no encontrada</p>
    <a href="/" className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm">Volver al inicio</a>
  </div>
);

const AppRouter: React.FC = () => {
  const { getCurrentUser, hasSeenOnboarding } = useStore();
  const user = getCurrentUser();

  return (
    <BrowserRouter>
      <NetworkStatusBar />
      <ResetButton />
      <Routes>
        <Route path="/" element={
          user ? (
            user.role === 'admin' ? <Navigate to="/admin/dashboard" replace /> :
            user.role === 'business' ? <Navigate to="/business/dashboard" replace /> :
            <Navigate to="/home" replace />
          ) : hasSeenOnboarding ? <Navigate to="/login" replace /> : <Navigate to="/splash" replace />
        } />
        <Route path="/splash" element={<MobilePage><SplashPage /></MobilePage>} />
        <Route path="/onboarding" element={<MobilePage><OnboardingPage /></MobilePage>} />
        <Route path="/register" element={<MobilePage><RegisterPage /></MobilePage>} />
        <Route path="/login" element={<MobilePage><LoginPage /></MobilePage>} />
        <Route path="/business-landing" element={<BusinessLandingPage />} />

        <Route path="/home" element={<ProtectedRoute role="customer"><CustomerLayout><HomePage /></CustomerLayout></ProtectedRoute>} />
        <Route path="/filters" element={<ProtectedRoute role="customer"><MobilePage><FiltersPage /></MobilePage></ProtectedRoute>} />
        <Route path="/carwash/:id" element={<ProtectedRoute><MobilePage><CarWashDetailPage /></MobilePage></ProtectedRoute>} />
        <Route path="/reserve/:id" element={<ProtectedRoute role="customer"><MobilePage><ReservationFlowPage /></MobilePage></ProtectedRoute>} />
        <Route path="/my-reservations" element={<ProtectedRoute role="customer"><CustomerLayout><MyReservationsPage /></CustomerLayout></ProtectedRoute>} />
        <Route path="/review/:reservationId" element={<ProtectedRoute role="customer"><MobilePage><LeaveReviewPage /></MobilePage></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute role="customer"><CustomerLayout><ProfilePage /></CustomerLayout></ProtectedRoute>} />
        <Route path="/plans" element={<ProtectedRoute role="customer"><MobilePage><PlansPage /></MobilePage></ProtectedRoute>} />
        <Route path="/promos" element={<ProtectedRoute role="customer"><CustomerLayout><PromosPage /></CustomerLayout></ProtectedRoute>} />

        <Route path="/business/dashboard" element={<ProtectedRoute role="business"><BusinessLayout><BusinessDashboardPage /></BusinessLayout></ProtectedRoute>} />
        <Route path="/business/calendar" element={<ProtectedRoute role="business"><BusinessLayout><CalendarPage /></BusinessLayout></ProtectedRoute>} />
        <Route path="/business/services" element={<ProtectedRoute role="business"><BusinessLayout><ServicesPage /></BusinessLayout></ProtectedRoute>} />
        <Route path="/business/promotions" element={<ProtectedRoute role="business"><BusinessLayout><PromotionsPage /></BusinessLayout></ProtectedRoute>} />
        <Route path="/business/reviews" element={<ProtectedRoute role="business"><BusinessLayout><BusinessReviewsPage /></BusinessLayout></ProtectedRoute>} />
        <Route path="/business/analytics" element={<ProtectedRoute role="business"><BusinessLayout><AnalyticsPage /></BusinessLayout></ProtectedRoute>} />
        <Route path="/business/settings" element={<ProtectedRoute role="business"><BusinessLayout><BusinessSettingsPage /></BusinessLayout></ProtectedRoute>} />

        <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminLayout><AdminDashboardPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/businesses" element={<ProtectedRoute role="admin"><AdminLayout><AdminBusinessesPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute role="admin"><AdminLayout><AdminUsersPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/plans" element={<ProtectedRoute role="admin"><AdminLayout><AdminPlansPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute role="admin"><AdminLayout><AdminReportsPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/support" element={<ProtectedRoute role="admin"><AdminLayout><AdminSupportPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/coupons" element={<ProtectedRoute role="admin"><AdminLayout><AdminCouponsPage /></AdminLayout></ProtectedRoute>} />

        <Route path="/qr" element={<QrRedirectPage />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
