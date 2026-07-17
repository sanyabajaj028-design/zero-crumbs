import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Card from '../../components/UI/Card';
import Input from '../../components/UI/Input';
import Button from '../../components/UI/Button';
import { UserPlus, MapPin, Navigation } from 'lucide-react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'restaurant_donor',
    location: '',
    agreedToTos: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Map settings
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  });
  const indiaCenter = { lat: 20.5937, lng: 78.9629 }; // Geographic center of India
  const [markerPosition, setMarkerPosition] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleRoleChange = (e) => {
    setFormData({ ...formData, role: e.target.value });
  };

  const handleCheckboxChange = (e) => {
    setFormData({ ...formData, agreedToTos: e.target.checked });
  };

  const handleMapClick = useCallback((e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setMarkerPosition({ lat, lng });
    setFormData(prev => ({ ...prev, location: `${lat.toFixed(6)}, ${lng.toFixed(6)}` }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (!formData.location) {
      setError('You must pinpoint your location on the map before registering.');
      return;
    }
    if (!formData.agreedToTos) {
      setError('You must agree to the Food Safety & Liability Terms of Service to register.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Registration failed');
      }

      // Store token and user
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('userRole', data.user.role);

      const roleMap = { restaurant_donor: '/restaurant/dashboard', restaurant: '/restaurant/dashboard', household_donor: '/household/dashboard', household: '/household/dashboard', ngo_receiver: '/user/dashboard', ngo: '/user/dashboard', open_volunteer: '/user/dashboard', volunteer: '/user/dashboard', public_user: '/user/available-food', admin: '/admin/dashboard' };
      navigate(roleMap[data.user.role] || '/map');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNativeGeolocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setMarkerPosition({ lat, lng });
        setFormData(prev => ({ ...prev, location: `${lat.toFixed(6)}, ${lng.toFixed(6)}` }));
      }, () => {
        alert("Please enable location permissions in your browser or click manually on the Map.");
      });
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 py-12">
      <Card className="w-full max-w-2xl" padding="p-8 sm:p-10">
        <div className="text-center mb-8">
          <div className="mx-auto w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center mb-4 border border-primary-100 shadow-sm">
            <UserPlus className="w-6 h-6 text-primary-600" />
          </div>
          <h2 className="text-2xl font-bold text-surface-900">Join the Movement</h2>
          <p className="text-surface-500 mt-2 text-sm">Create an account to start turning surplus into hopeful meals.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 font-bold rounded-xl text-sm animate-fade-in-up">
              {error}
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input id="name" label="Organization / Full Name" placeholder="Fresh Foods Ltd" value={formData.name} onChange={handleChange} required />
            <Input id="email" type="email" label="Email Address" placeholder="hello@example.com" value={formData.email} onChange={handleChange} required />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input id="password" type="password" label="Password" placeholder="••••••••" value={formData.password} onChange={handleChange} required />
            <Input id="phone" type="tel" label="Phone Number" placeholder="+91 99999 99999" value={formData.phone} onChange={handleChange} required />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="role" className="text-sm font-medium text-surface-700">Account Type (Role)</label>
            <select 
              id="role"
              className="w-full bg-surface-50 border border-surface-200 text-surface-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-3 outline-none hover:border-surface-300 transition-colors"
              value={formData.role}
              onChange={handleRoleChange}
            >
              <option value="restaurant_donor">Restaurant / Food Provider</option>
              <option value="household_donor">Household Donor</option>
              <option value="ngo_receiver">NGO / Food Receiver</option>
              <option value="open_volunteer">Volunteer / Transporter</option>
            </select>
            {formData.role === 'household_donor' && (
              <p className="text-xs text-primary-600 font-medium mt-1 animate-fade-in-up">
                Donate extra home-cooked food safely.
              </p>
            )}
          </div>

          {/* Map Geolocation Selector Box */}
          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-center">
               <label className="text-sm font-medium text-surface-700 flex items-center gap-2">
                 <MapPin className="w-4 h-4 text-primary-500" /> Exact Location (Required)
               </label>
               <button type="button" onClick={handleNativeGeolocation} className="text-xs text-primary-600 hover:text-primary-700 font-bold flex items-center gap-1 transition-colors">
                  <Navigation className="w-3 h-3" /> Auto-Detect via GPS
               </button>
            </div>
            
            <div className="h-64 rounded-xl overflow-hidden border border-surface-200 relative group">
               {isLoaded ? (
                  <GoogleMap
                    mapContainerStyle={{ width: '100%', height: '100%' }}
                    center={markerPosition || indiaCenter}
                    zoom={markerPosition ? 14 : 4}
                    onClick={handleMapClick}
                    options={{ disableDefaultUI: true, zoomControl: true }}
                  >
                    {markerPosition && <Marker position={markerPosition} />}
                  </GoogleMap>
               ) : (
                  <div className="w-full h-full bg-surface-100 animate-pulse flex items-center justify-center text-surface-400 font-medium">Loading Google Maps API...</div>
               )}
            </div>

            {formData.location ? (
               <p className="text-xs font-mono font-bold text-emerald-600 flex items-center gap-1">Coordinates Locked: {formData.location}</p>
            ) : (
               <p className="text-xs text-surface-500">Click anywhere on the map to accurately drop your organization's physical pin. Accuracy is mandatory.</p>
            )}
          </div>

          <div className="flex items-start gap-3 mt-4 bg-surface-50 p-4 border border-surface-200 rounded-xl">
             <input type="checkbox" id="agreedToTos" checked={formData.agreedToTos} onChange={handleCheckboxChange} className="mt-1 w-4 h-4 rounded text-primary-600 focus:ring-primary-500 border-surface-300" required />
             <label htmlFor="agreedToTos" className="text-sm text-surface-600 leading-relaxed">
               I agree to the <span className="text-primary-600 font-bold hover:underline cursor-pointer">Food Safety & Liability Terms of Service</span>. I certify that any food donated through this platform complies with local health regulations and is safe for human consumption. I accept full responsibility for the quality of the uploaded payload.
             </label>
          </div>

          <Button type="submit" className="w-full h-12 text-lg mt-4" disabled={loading}>
            {loading ? 'Creating Account & Generating Dashboard...' : 'Create Account'}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-surface-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary-600 hover:text-primary-700 transition-colors">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}