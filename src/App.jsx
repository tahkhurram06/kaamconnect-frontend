import { lazy, Suspense } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import Role from './components/Role.jsx';
import { Skeleton } from './components/ui.jsx';
import Home from './pages/public/Home.jsx';
import { About, HowItWorks, Services, Pricing } from './pages/public/Pages.jsx';
import { LabourBooking, TransportBooking } from './pages/public/QuickBook.jsx';
import Contact from './pages/public/Contact.jsx';
import { Privacy, Terms } from './pages/public/Legal.jsx';
import { Login, Signup, ForgotPassword, ResetPassword } from './pages/public/Auth.jsx';

// Lazy-loaded: these pull in the heavy, role-specific chunks (Mapbox for
// booking/tracking, Recharts for dashboards) that most visitors never need,
// so they're split out of the main bundle instead of shipped to everyone.
const PlannerPage = lazy(() => import('./pages/public/PlannerPage.jsx'));
const CustomerDashboard = lazy(() => import('./pages/customer/CustomerDashboard.jsx'));
const BookingFlow = lazy(() => import('./pages/customer/BookingFlow.jsx'));
const MyBookings = lazy(() => import('./pages/customer/MyBookings.jsx'));
const QRPage = lazy(() => import('./pages/customer/QRPage.jsx'));
const WorkerDashboard = lazy(() => import('./pages/worker/WorkerDashboard.jsx'));
const DriverDashboard = lazy(() => import('./pages/driver/DriverDashboard.jsx'));
const Admin = lazy(() => import('./pages/admin/Admin.jsx'));
const BookingDetails = lazy(() => import('./pages/shared/BookingDetails.jsx'));
const Profile = lazy(() => import('./pages/shared/Profile.jsx'));
const Notifications = lazy(() => import('./pages/shared/Notifications.jsx'));
const Help = lazy(() => import('./pages/shared/Help.jsx'));

const NotFound = () => (
  <div className="grid min-h-[60vh] place-items-center px-4 text-center">
    <div><p className="text-6xl font-extrabold text-brand">404</p><h1 className="mt-2 text-xl font-extrabold">Page not found</h1><p className="text-muted">The page you are looking for does not exist.</p><Link to="/" className="btn btn-primary mt-4">Back to home</Link></div>
  </div>
);
const only = (r, el) => <Role allow={[r]}>{el}</Role>;

export default function App() {
  return (
    <Suspense fallback={<Skeleton />}>
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="how-it-works" element={<HowItWorks />} />
        <Route path="services" element={<Services />} />
        <Route path="labour-booking" element={<LabourBooking />} />
        <Route path="transport-booking" element={<TransportBooking />} />
        <Route path="inventory-planner" element={<PlannerPage />} />
        <Route path="pricing" element={<Pricing />} />
        <Route path="contact" element={<Contact />} />
        <Route path="terms" element={<Terms />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route element={<Role><DashboardLayout /></Role>}>
        <Route path="customer" element={only('customer', <CustomerDashboard />)} />
        <Route path="customer/book" element={only('customer', <BookingFlow />)} />
        <Route path="customer/bookings" element={only('customer', <MyBookings />)} />
        <Route path="customer/qr" element={only('customer', <QRPage />)} />
        <Route path="worker" element={only('worker', <WorkerDashboard />)} />
        <Route path="driver" element={only('driver', <DriverDashboard />)} />
        <Route path="admin" element={<Navigate to="/admin/overview" replace />} />
        <Route path="admin/:tab" element={only('admin', <Admin />)} />
        <Route path="booking/:id" element={<BookingDetails />} />
        <Route path="profile" element={<Profile />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="help" element={<Help />} />
      </Route>
    </Routes>
    </Suspense>
  );
}
