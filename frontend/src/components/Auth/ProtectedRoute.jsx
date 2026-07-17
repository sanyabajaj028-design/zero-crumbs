import { Navigate, Outlet } from 'react-router-dom';

/**
 * ProtectedRoute rigidly enforces React application routing.
 * If a raw navigation call targets an `<Outlet />` without proper role scopes natively bound in localStorage, it rejects gracefully.
 */
export default function ProtectedRoute({ allowedRoles }) {
  const token = localStorage.getItem('token');
  const rawUserRole = localStorage.getItem('userRole');

  // Hard rejection: No authentication strings found.
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Normalize legacy roles to merge smoothly with new bifurcated roles
  const roleNormalizer = {
    'restaurant': 'restaurant_donor',
    'household': 'household_donor',
    'ngo': 'ngo_receiver',
    'volunteer': 'open_volunteer',
    'public': 'public_user',
    'admin': 'admin'
  };
  const userRole = roleNormalizer[rawUserRole] || rawUserRole;

  // Explicit check against the passed specific Array of valid scopes
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    // If they have a token but bad scope (e.g. Volunteer attempting /admin), dump them back to their native dashboard immediately.
    const failbackMap = {
       'admin': '/admin/dashboard',
       'restaurant_donor': '/restaurant/dashboard',
       'household_donor': '/household/dashboard',
       'ngo_receiver': '/user/dashboard',
       'open_volunteer': '/user/dashboard',
       'public_user': '/user/available-food'
    };
    return <Navigate to={failbackMap[userRole] || "/login"} replace />;
  }

  // Payload confirmed; grant visual rendering priority.
  return <Outlet />;
}
