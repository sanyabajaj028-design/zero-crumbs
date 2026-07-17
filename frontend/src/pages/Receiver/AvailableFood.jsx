import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/UI/Card';
import { MapPin, Clock, PackageOpen, LayoutGrid, Search, Leaf } from 'lucide-react';

export default function ReceiverAvailableFood() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      const token = localStorage.getItem('token');
      // Protect against missing city values
      const targetCity = user?.city || 'Indore'; 

      const res = await fetch(`/api/donations/city/${targetCity}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (!res.ok || !data.success) throw new Error(data.error);
      setDonations(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-surface-900 border-b-4 border-blue-500 pb-2 inline-block">City-Grid: {user?.city || 'Default Location'}</h1>
          <p className="text-surface-500 mt-2">Discover active surplus drops available natively in your sector.</p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg border border-blue-100 shadow-sm">
          <LayoutGrid className="w-5 h-5" /> Active Feeds: {donations.length}
        </div>
      </div>

      {error ? (
        <Card className="bg-red-50 border-red-200">
           <p className="p-4 text-red-600 font-bold text-center">{error}</p>
        </Card>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
           {[1, 2, 3].map(i => <div key={i} className="h-64 bg-surface-100 rounded-2xl"></div>)}
        </div>
      ) : donations.length === 0 ? (
        <Card className="text-center p-16 border-dashed border-2">
           <Search className="w-12 h-12 text-surface-300 mx-auto mb-4" />
           <p className="text-xl font-bold text-surface-500">No active surplus drops in your city right now.</p>
           <p className="text-surface-400 mt-2">Donors will appear here automatically when they post.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {donations.map((food) => (
            <Card key={food._id} className="hover:border-blue-300 transition-colors group cursor-pointer overflow-hidden flex flex-col h-full" onClick={() => navigate(`/donation/${food._id}`)}>
              {food.foodImage && (
                <div className="h-48 w-full block overflow-hidden">
                  <img src={food.foodImage} alt={food.foodName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              )}
              <div className="p-6 flex-1 flex flex-col">
                 <div className="flex justify-between items-start mb-4">
                   <h3 className="font-bold text-lg text-surface-900 line-clamp-1">{food.foodName}</h3>
                   <span className="px-3 py-1 bg-surface-100 text-surface-700 text-xs font-bold rounded-full">{food.quantity}</span>
                 </div>

                 <div className="space-y-3 mt-auto">
                    <div className="flex items-center gap-2 text-sm text-surface-600">
                      {food.providerID?.role === 'restaurant_donor' ? <PackageOpen className="w-4 h-4 text-orange-500" /> : <Leaf className="w-4 h-4 text-green-500" />}
                      <span className="font-medium truncate">{food.providerID?.name || 'Anonymous Donor'} ({food.providerID?.role?.split('_')[0]})</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-surface-600">
                       <MapPin className="w-4 h-4 text-red-500" /> <span className="truncate">{food.city} Sector</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-medium text-amber-600 bg-amber-50 p-2 rounded-lg border border-amber-100">
                       <Clock className="w-4 h-4" /> Expires: {new Date(food.expiryTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                 </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
