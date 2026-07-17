import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Card from '../../components/UI/Card';
import Input from '../../components/UI/Input';
import Button from '../../components/UI/Button';
import { LogIn } from 'lucide-react';

export default function Login() {
  const [formData, setFormData] = useState({ 
    email: localStorage.getItem('savedEmail') || '', 
    password: localStorage.getItem('savedPassword') || '' 
  });
  const [rememberMe, setRememberMe] = useState(!!localStorage.getItem('savedEmail'));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please provide email and password.');
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Login failed');
      }

      // Store token and user
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('userRole', data.user.role); // Crucial fix for ProtectedRoute allowing mapped routing

      // Handle Remember Me credentials cache
      if (rememberMe) {
        localStorage.setItem('savedEmail', formData.email);
        localStorage.setItem('savedPassword', formData.password);
      } else {
        localStorage.removeItem('savedEmail');
        localStorage.removeItem('savedPassword');
      }

      // Redirect based on role
      const roleMap = { restaurant_donor: '/restaurant/dashboard', restaurant: '/restaurant/dashboard', household_donor: '/household/dashboard', household: '/household/dashboard', ngo_receiver: '/user/dashboard', ngo: '/user/dashboard', open_volunteer: '/user/dashboard', volunteer: '/user/dashboard', public_user: '/user/available-food', admin: '/admin/dashboard' };
      navigate(roleMap[data.user.role] || '/map');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <Card className="w-full max-w-md" padding="p-8">
        <div className="text-center mb-8">
          <div className="mx-auto w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center mb-4 border border-primary-100 shadow-sm">
            <LogIn className="w-6 h-6 text-primary-600" />
          </div>
          <h2 className="text-2xl font-bold text-surface-900">Welcome Back</h2>
          <p className="text-surface-500 mt-2 text-sm">Sign in to manage your food impact.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}
          <Input 
            id="email" 
            type="email" 
            label="Email Address" 
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <Input 
            id="password" 
            type="password" 
            label="Password" 
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input 
                 type="checkbox" 
                 checked={rememberMe}
                 onChange={(e) => setRememberMe(e.target.checked)}
                 className="rounded text-primary-500 focus:ring-primary-500 border-surface-300 cursor-pointer" 
              />
              <span className="text-surface-600 group-hover:text-surface-900 transition-colors">Remember me</span>
            </label>
            <a href="#" className="text-primary-600 hover:text-primary-700 font-medium transition-colors">Forgot password?</a>
          </div>

          <Button type="submit" className="w-full h-11 text-lg" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-surface-600">
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-primary-600 hover:text-primary-700 transition-colors">
            Sign up
          </Link>
        </p>
      </Card>
    </div>
  );
}