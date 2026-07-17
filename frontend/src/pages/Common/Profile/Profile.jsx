import { useState, useEffect } from 'react';
import { Camera, Mail, Phone, MapPin, User, Calendar, LogOut, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/UI/Card';

export default function Profile() {
  const [isHovering, setIsHovering] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    age: '',
    address: '',
    category: ''
  });
  
  const [joinDate, setJoinDate] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await fetch(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (data.success) {
        setFormData({
          fullName: data.data.name || '',
          email: data.data.email || '',
          phone: data.data.phone || '',
          age: data.data.age || '',
          address: data.data.address || '',
          category: data.data.role || ''
        });
        setJoinDate(new Date(data.data.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }));
      }
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch profile', err);
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      
      const res = await fetch(`${API_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          name: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          age: formData.age,
          address: formData.address,
          role: formData.category
        })
      });
      
      const data = await res.json();
      if (data.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
        // Sync local storage if role changed
        if (data.data.role) {
          localStorage.setItem('userRole', data.data.role);
        }
      }
    } catch (err) {
      console.error('Failed to update profile', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    navigate('/login');
  };

  if (loading) {
    return <div className="p-12 text-center text-surface-500 animate-pulse font-medium">Authenticating Identity...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto animate-fade-in-up">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-surface-900">Account Profile</h1>
        <p className="text-surface-500 mt-2">Manage your personal information, contact details, and platform category.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Avatar & Quick Actions */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="flex flex-col items-center text-center">
            <div 
              className="relative w-32 h-32 rounded-full mb-4 cursor-pointer overflow-hidden border-4 border-white shadow-soft group"
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
            >
              {/* Initials Generator */}
              <div className="w-full h-full bg-gradient-to-tr from-primary-400 to-secondary-400 flex items-center justify-center text-white text-4xl font-bold uppercase">
                {formData.fullName ? formData.fullName.substring(0,2) : 'U'}
              </div>
              
              {/* Hover Overlay for Upload */}
              <div className={`absolute inset-0 bg-surface-900/60 backdrop-blur-sm flex flex-col items-center justify-center text-white transition-opacity duration-300 ${isHovering ? 'opacity-100' : 'opacity-0'}`}>
                <Camera className="w-8 h-8 mb-1" />
                <span className="text-xs font-semibold">Update Photo</span>
              </div>
            </div>
            
            <h2 className="text-xl font-bold text-surface-900">{formData.fullName}</h2>
            <p className="text-primary-600 font-medium mb-1 capitalize">{formData.category}</p>
            <p className="text-surface-400 text-sm mb-6">Joined {joinDate}</p>
            
            <div className="w-full h-px bg-surface-200 mb-6"></div>
            
            <button 
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors font-medium border border-transparent"
            >
              <LogOut className="w-4 h-4" />
              Sign Out Securely
            </button>
          </Card>

          <Card className="bg-gradient-to-br from-surface-900 to-surface-800 text-white">
            <h3 className="font-bold flex items-center gap-2 mb-2">
              <span className="text-secondary-500">✦</span>
              Platform Impact
            </h3>
            <p className="text-surface-400 text-sm mb-4">Your contributions are reshaping the community's sustainability.</p>
            <div className="flex justify-between items-center bg-surface-800 p-3 rounded-lg border border-surface-700">
              <span className="text-surface-300">Meals Managed</span>
              <span className="font-bold text-white text-lg">145</span>
            </div>
          </Card>
        </div>

        {/* Right Column: Settings Form */}
        <div className="lg:col-span-2">
          <Card>
            <form onSubmit={handleSave} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-surface-700">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3.5 w-5 h-5 text-surface-400" />
                    <input 
                      type="text" 
                      required
                      value={formData.fullName}
                      onChange={e => setFormData({...formData, fullName: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 bg-surface-50 border border-surface-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-surface-700">Platform Category</label>
                  <select 
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                    className="w-full px-4 py-3 bg-surface-50 border border-surface-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-surface-900 capitalize"
                  >
                    <option value="admin">Platform Administrator</option>
                    <option value="restaurant">Restaurant (Food Provider)</option>
                    <option value="ngo">NGO (Distributor)</option>
                    <option value="volunteer">Volunteer Logistics</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-surface-700">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3.5 w-5 h-5 text-surface-400" />
                    <input 
                      type="email" 
                      required
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 bg-surface-50 border border-surface-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-surface-700">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3.5 w-5 h-5 text-surface-400" />
                    <input 
                      type="tel" 
                      required
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 bg-surface-50 border border-surface-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-surface-700">Age</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3.5 w-5 h-5 text-surface-400" />
                    <input 
                      type="number" 
                      value={formData.age}
                      onChange={e => setFormData({...formData, age: e.target.value})}
                      className="w-full pl-10 pr-4 py-3 bg-surface-50 border border-surface-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-surface-700">Full Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3.5 w-5 h-5 text-surface-400" />
                  <input 
                    type="text" 
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    placeholder="Enter your street address, city, and zip..."
                    className="w-full pl-10 pr-4 py-3 bg-surface-50 border border-surface-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-4 border-t border-surface-200">
                {saved && (
                  <span className="flex items-center gap-2 text-primary-600 font-semibold animate-fade-in">
                    <CheckCircle2 className="w-5 h-5" />
                    Database Synced ✓
                  </span>
                )}
                <button 
                  type="button" 
                  onClick={() => fetchProfile()} // Reload pristine data
                  className="px-6 py-3 text-surface-600 font-semibold hover:bg-surface-50 rounded-xl transition-colors"
                >
                  Discard Changes
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-3 bg-primary-500 text-white font-semibold rounded-xl hover:bg-primary-600 transition-all shadow-soft hover:shadow-glow hover:-translate-y-0.5"
                >
                  Save Profile Settings
                </button>
              </div>

            </form>
          </Card>
        </div>

      </div>
    </div>
  );
}