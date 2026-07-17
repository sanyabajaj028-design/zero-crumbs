import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Card from '../../components/UI/Card';
import Input from '../../components/UI/Input';
import Button from '../../components/UI/Button';
import { Leaf, MapPin, Navigation } from 'lucide-react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

export default function DonorRegister() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    city: '',
    role: 'restaurant_donor',
    location: '',
    agreedToTos: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { isLoaded } = useJsApiLoader({ id: 'google-map-script', googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY });
  const indiaCenter = { lat: 20.5937, lng: 78.9629 };
  const [markerPosition, setMarkerPosition] = useState(null);

  const handleChange = (e) => setFormData({ ...formData, [e.target.id]: e.target.value });
  const handleRoleChange = (e) => setFormData({ ...formData, role: e.target.value });
  const handleCheckboxChange = (e) => setFormData({ ...formData, agreedToTos: e.target.checked });

  const handleMapClick = useCallback((e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setMarkerPosition({ lat, lng });
    setFormData(prev => ({ ...prev, location: `${lat.toFixed(6)}, ${lng.toFixed(6)}` }));
  }, []);

  const handleNativeGeolocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setMarkerPosition({ lat, lng });
        setFormData(prev => ({ ...prev, location: `${lat.toFixed(6)}, ${lng.toFixed(6)}` }));
      }, () => alert("Enable location permissions."));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password.length < 6) return setError('Password must be 6+ chars.');
    if (!formData.location) return setError('Pinpoint your location on the map.');
    if (!formData.agreedToTos) return setError('You must agree to the Terms of Service.');
    setError(null); setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Registration failed');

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

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 py-12 bg-emerald-50/30">
      <Card className="w-full max-w-2xl border-emerald-100" padding="p-8 sm:p-10">
        <div className="text-center mb-8">
          <div className="mx-auto w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mb-4 border border-emerald-200 shadow-sm">
            <Leaf className="w-6 h-6 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-surface-900">Become a Food Donor</h2>
          <p className="text-surface-500 mt-2 text-sm">Create a pipeline to feed your city.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <div className="p-3 bg-red-50 border border-red-200 text-red-600 font-bold rounded-xl text-sm">{error}</div>}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input id="name" label="Organization / Household Name" placeholder="Fresh Foods Ltd" value={formData.name} onChange={handleChange} required />
            <Input id="email" type="email" label="Email Address" placeholder="hello@example.com" value={formData.email} onChange={handleChange} required />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input id="password" type="password" label="Password" placeholder="••••••••" value={formData.password} onChange={handleChange} required />
            <Input id="phone" type="tel" label="Phone Number" placeholder="+91 99999 99999" value={formData.phone} onChange={handleChange} required />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="role" className="text-sm font-medium text-surface-700">Donor Type</label>
              <select id="role" className="w-full bg-surface-50 border border-surface-200 text-surface-900 text-sm rounded-lg p-3 outline-none" value={formData.role} onChange={handleRoleChange}>
                <option value="restaurant_donor">Restaurant / Commercial</option>
                <option value="household_donor">Household Citizen</option>
              </select>
            </div>
            <Input id="city" label="City Hub (e.g. Mumbai)" placeholder="Mumbai" value={formData.city} onChange={handleChange} required />
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-center">
               <label className="text-sm font-medium text-surface-700 flex items-center gap-2">
                 <MapPin className="w-4 h-4 text-emerald-500" /> Exact Location (Required)
               </label>
               <button type="button" onClick={handleNativeGeolocation} className="text-xs text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1 transition-colors">
                  <Navigation className="w-3 h-3" /> Auto-Detect via GPS
               </button>
            </div>
            
            <div className="h-64 rounded-xl overflow-hidden border border-surface-200 relative">
               {isLoaded ? (
                  <GoogleMap mapContainerStyle={{ width: '100%', height: '100%' }} center={markerPosition || indiaCenter} zoom={markerPosition ? 14 : 4} onClick={handleMapClick} options={{ disableDefaultUI: true, zoomControl: true }}>
                    {markerPosition && <Marker position={markerPosition} />}
                  </GoogleMap>
               ) : <div className="w-full h-full bg-surface-100 animate-pulse flex items-center justify-center">Loading Maps...</div>}
            </div>
          </div>

          <div className="flex items-start gap-3 mt-4 bg-surface-50 p-4 border border-surface-200 rounded-xl">
             <input type="checkbox" id="agreedToTos" checked={formData.agreedToTos} onChange={handleCheckboxChange} className="mt-1 w-4 h-4 rounded" required />
             <label htmlFor="agreedToTos" className="text-sm text-surface-600">
               I agree to the Food Safety Terms. I accept full responsibility for the quality of the uploaded payload.
             </label>
          </div>

          <Button type="submit" className="w-full h-12 text-lg bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
            {loading ? 'Booting Portal...' : 'Create Donor Account'}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-surface-600">
          Already a Donor? <Link to="/donor/login" className="font-bold text-emerald-600">Sign in</Link>
        </p>
      </Card>
    </div>
  );
}
