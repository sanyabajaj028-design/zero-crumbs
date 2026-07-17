import { Navigate } from 'react-router-dom';
import NGODashboard from '../NGO/Dashboard/Dashboard';
import VolunteerDashboard from '../Volunteer/Dashboard/Dashboard';

export default function UserDashboard() {
  const role = localStorage.getItem('userRole');
  const roleNormalizer = {
    'ngo': 'ngo_receiver',
    'volunteer': 'open_volunteer'
  };
  const normalizedRole = roleNormalizer[role] || role;

  if (normalizedRole === 'ngo_receiver') {
    return <NGODashboard />;
  } else if (normalizedRole === 'open_volunteer') {
    return <VolunteerDashboard />;
  } else {
    return (
      <div className="p-8 text-center text-surface-600">
        <h2 className="text-2xl font-bold mb-4">Receiver Hub</h2>
        <p>Welcome to the consolidated logistic ecosystem.</p>
      </div>
    );
  }
}
