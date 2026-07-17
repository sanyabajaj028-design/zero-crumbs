import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import PublicLayout from './components/Layout/PublicLayout';
import DashboardLayout from './components/Layout/DashboardLayout';
import ProtectedRoute from './components/Auth/ProtectedRoute';

import Home from './pages/Home/Home';
import About from './pages/About/About';
import ErrorBoundary from './components/ErrorBoundary';
import DonorLogin from './pages/Auth/DonorLogin';
import DonorRegister from './pages/Auth/DonorRegister';
import UserLogin from './pages/Auth/UserLogin';
import UserRegister from './pages/Auth/UserRegister';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import GlobalNotifier from './components/UI/GlobalNotifier';

import ReceiverAvailableFood from './pages/Receiver/AvailableFood';
import DonationDetails from './pages/Receiver/DonationDetails';
import UserDashboard from './pages/Receiver/UserDashboard';

import RestaurantDashboard from './pages/Restaurant/Dashboard/Dashboard';
import UploadFood from './pages/Restaurant/UploadFood/UploadFood';
import MyDonations from './pages/Restaurant/MyDonations/MyDonations';
import WasteAnalytics from './pages/Restaurant/WasteAnalytics/WasteAnalytics';

import NGODashboard from './pages/NGO/Dashboard/Dashboard';
import AvailableFood from './pages/NGO/AvailableFood/AvailableFood';
import AcceptedDonations from './pages/NGO/AcceptedDonations/AcceptedDonations';

import VolunteerDashboard from './pages/Volunteer/Dashboard/Dashboard';
import Pickups from './pages/Volunteer/Pickups/Pickups';
import VolunteerHistory from './pages/Volunteer/History/History';

import MapPage from './pages/Common/Map/Map';
import ImpactDashboard from './pages/Common/ImpactDashboard/ImpactDashboard';
import Profile from './pages/Common/Profile/Profile';
import Notifications from './pages/Common/Notifications/Notifications';
import AIInsights from './pages/Common/AIInsights/AIInsights';

import AdminDashboard from './pages/Admin/Dashboard/Dashboard';
import AdminUsers from './pages/Admin/Users/Users';
import AdminDonations from './pages/Admin/Donations/Donations';
import AdminReports from './pages/Admin/Reports/Reports';

import HouseholdDashboard from './pages/Household/Dashboard/Dashboard';
import HouseholdDonateFood from './pages/Household/DonateFood/DonateFood';
import HouseholdMyDonations from './pages/Household/MyDonations/MyDonations';

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <GlobalNotifier />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/donor/login" element={<DonorLogin />} />
          <Route path="/donor/register" element={<DonorRegister />} />
          <Route path="/user/login" element={<UserLogin />} />
          <Route path="/user/register" element={<UserRegister />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* =========================================
            PROTECTED RESTAURANT ROUTING BLOCK
        =========================================== */}
        <Route element={<ProtectedRoute allowedRoles={['restaurant_donor']} />}>
          <Route element={<DashboardLayout role="restaurant_donor" />}>
            <Route path="/restaurant" element={<Navigate to="/restaurant/dashboard" replace />} />
            <Route path="/restaurant/dashboard" element={<RestaurantDashboard />} />
            <Route path="/restaurant/upload-food" element={<UploadFood />} />
            <Route path="/restaurant/my-donations" element={<MyDonations />} />
            <Route path="/restaurant/waste-analytics" element={<WasteAnalytics />} />
          </Route>
        </Route>

        {/* =========================================
            PROTECTED NGO ROUTING BLOCK
        =========================================== */}
        <Route element={<ProtectedRoute allowedRoles={['ngo_receiver']} />}>
          <Route element={<DashboardLayout role="ngo_receiver" />}>
            <Route path="/ngo" element={<Navigate to="/ngo/dashboard" replace />} />
            <Route path="/ngo/dashboard" element={<NGODashboard />} />
            <Route path="/ngo/available-food" element={<AvailableFood />} />
            <Route path="/ngo/accepted-donations" element={<AcceptedDonations />} />
          </Route>
        </Route>

        {/* =========================================
            PROTECTED VOLUNTEER ROUTING BLOCK
        =========================================== */}
        <Route element={<ProtectedRoute allowedRoles={['open_volunteer']} />}>
          <Route element={<DashboardLayout role="open_volunteer" />}>
            <Route path="/volunteer" element={<Navigate to="/volunteer/dashboard" replace />} />
            <Route path="/volunteer/dashboard" element={<VolunteerDashboard />} />
            <Route path="/volunteer/pickups" element={<Pickups />} />
            <Route path="/volunteer/history" element={<VolunteerHistory />} />
          </Route>
        </Route>

        {/* =========================================
            PROTECTED ADMIN ROUTING BLOCK
        =========================================== */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route element={<DashboardLayout role="admin" />}>
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/donations" element={<AdminDonations />} />
            <Route path="/admin/reports" element={<AdminReports />} />
          </Route>
        </Route>

        {/* =========================================
            PROTECTED HOUSEHOLD ROUTING BLOCK
        =========================================== */}
        <Route element={<ProtectedRoute allowedRoles={['household_donor']} />}>
          <Route element={<DashboardLayout role="household_donor" />}>
            <Route path="/household" element={<Navigate to="/household/dashboard" replace />} />
            <Route path="/household/dashboard" element={<HouseholdDashboard />} />
            <Route path="/household/donate-food" element={<HouseholdDonateFood />} />
            <Route path="/household/my-donations" element={<HouseholdMyDonations />} />
          </Route>
        </Route>

        {/* =========================================
            MULTI-ROLE RECEIVER FEED ROUTING
        =========================================== */}
        <Route element={<ProtectedRoute allowedRoles={['ngo_receiver', 'open_volunteer', 'public_user', 'admin']} />}>
          <Route element={<DashboardLayout role="receiver" />}>
            <Route path="/user/dashboard" element={<UserDashboard />} />
            <Route path="/user/available-food" element={<ReceiverAvailableFood />} />
            <Route path="/donation/:id" element={<DonationDetails />} />
          </Route>
        </Route>

        {/* =========================================
            COMMON SECURE ROUTING (Available to all 6 Native Scopes)
        =========================================== */}
        <Route element={<ProtectedRoute allowedRoles={['restaurant_donor', 'ngo_receiver', 'open_volunteer', 'admin', 'household_donor', 'public_user']} />}>
          <Route element={<DashboardLayout role="common" />}>
            <Route path="/map" element={<MapPage />} />
            <Route path="/impact-dashboard" element={<ImpactDashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/ai-insights" element={<AIInsights />} />
          </Route>
        </Route>
        <Route path="*" element={<div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-4 text-center"><h1 className="text-4xl font-bold text-surface-900 mb-4">404</h1><p className="text-surface-600 mb-6">The page you are looking for does not exist or you lack permission.</p></div>} />
      </Routes>
    </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
