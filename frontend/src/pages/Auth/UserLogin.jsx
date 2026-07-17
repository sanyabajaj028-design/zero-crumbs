import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Card from '../../components/UI/Card';
import Input from '../../components/UI/Input';
import Button from '../../components/UI/Button';
import { UserCheck } from 'lucide-react';

export default function UserLogin() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.id]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) return setError('Please provide email and password.');
    setError(null); setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Login failed');
      
      const allowedRoles = ['ngo_receiver', 'open_volunteer', 'public_user', 'admin'];
      if(!allowedRoles.includes(data.user.role)) {
         throw new Error('Unauthorized Network Entry: You listed this account as a Donor. Please login via the Donor portal.');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('userRole', data.user.role);
      
      const roleMap = { restaurant_donor: '/restaurant/dashboard', restaurant: '/restaurant/dashboard', household_donor: '/household/dashboard', household: '/household/dashboard', ngo_receiver: '/user/dashboard', ngo: '/user/dashboard', open_volunteer: '/user/dashboard', volunteer: '/user/dashboard', public_user: '/user/available-food', admin: '/admin/dashboard' };
      navigate(roleMap[data.user.role] || '/map');
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-blue-50/20">
      <Card className="w-full max-w-md border-blue-100" padding="p-8">
        <div className="text-center mb-8">
          <div className="mx-auto w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mb-4 border border-blue-100 shadow-sm">
            <UserCheck className="w-6 h-6 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-surface-900">Receiver / Logistics Login</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">{error}</div>}
          <Input id="email" type="email" label="Email Address" placeholder="you@example.com" value={formData.email} onChange={handleChange} required />
          <Input id="password" type="password" label="Password" placeholder="••••••••" value={formData.password} onChange={handleChange} required />
          <Button type="submit" className="w-full h-11 text-lg bg-blue-600 hover:bg-blue-700" disabled={loading}>
            {loading ? 'Authenticating...' : 'Engage Systems'}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-surface-600">
          Want to receive food? <Link to="/user/register" className="font-medium text-blue-600">Join the network</Link>
        </p>
      </Card>
    </div>
  );
}
