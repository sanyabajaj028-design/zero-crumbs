import { useState, useEffect } from 'react';
import { MapPin, Clock, Phone, Navigation, CheckCircle2, ChevronRight, HandHeart } from 'lucide-react';
import Card from '../../../components/UI/Card';
import Button from '../../../components/UI/Button';
import { useNavigate } from 'react-router-dom';

export default function AcceptedDonations() {
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAcceptedLog();
  }, []);

  const fetchAcceptedLog = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/pickups`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      if (!res.ok || !data.success) throw new Error(data.error);
      setPickups(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (foodId) => {
    if (!window.confirm("Confirm that this food has been successfully retrieved from the donor?")) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/pickups/${foodId}/complete`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);

      // Refresh log
      fetchAcceptedLog();
    } catch (err) {
      alert(`Error completing pickup: ${err.message}`);
    }
  };

  if (loading && !pickups.length) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <Navigation className="w-10 h-10 text-primary-500 animate-bounce" />
        <p className="text-surface-500 font-medium">Loading Accepted Log...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 border-b-4 border-primary-500 pb-2 inline-block">Accepted Log</h1>
          <p className="text-surface-500 text-sm mt-2">Track and manage your reserved food batches. Complete the pipeline natively here upon successful retrieval.</p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-50 text-primary-700 font-bold rounded-lg shadow-sm border border-primary-100">
           <HandHeart className="w-5 h-5" /> Secured Batches: {pickups.filter(p => p.status !== 'completed').length}
        </div>
      </div>

      {error ? (
        <Card className="bg-red-50 text-red-700 p-6 text-center font-bold">{error}</Card>
      ) : pickups.length === 0 ? (
        <Card className="text-center p-16 border-dashed border-2">
           <CheckCircle2 className="w-12 h-12 text-surface-300 mx-auto mb-4" />
           <p className="text-xl font-bold text-surface-500">Your log is currently empty.</p>
           <p className="text-surface-400 mt-2">When you accept available food, it will be securely locked to your NGO and appear here.</p>
           <Button onClick={() => navigate('/ngo/available-food')} className="mt-6">Browse Available Surplus</Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {pickups.map(pickup => {
            const food = pickup.donationID;
            const isCompleted = pickup.status === 'completed';

            return (
              <Card key={pickup._id} className={`flex flex-col sm:flex-row gap-6 p-6 transition-colors ${isCompleted ? 'bg-surface-50 opacity-75' : 'hover:border-primary-200'}`}>
                {food.foodImage && (
                   <div className="w-full sm:w-48 h-32 rounded-lg overflow-hidden shrink-0 bg-surface-100 flex items-center justify-center">
                     <img src={food.foodImage} alt={food.foodName} className="w-full h-full object-cover" />
                   </div>
                )}
                <div className="flex-1 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                       <h2 className="text-xl font-bold text-surface-900 flex items-center gap-2">
                         {food.foodName}
                         {isCompleted && <span className="text-[10px] uppercase font-black bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full tracking-wider">Completed</span>}
                       </h2>
                       <p className="text-surface-500 font-medium mt-1">Quantity: <span className="text-surface-700">{food.quantity}</span></p>
                    </div>
                  </div>
                  
                  {food.providerID && (
                    <div className="bg-surface-50 p-4 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-4 border border-surface-200">
                      <div>
                        <span className="text-xs uppercase tracking-wider font-bold text-surface-500 block mb-1">Donor Node</span>
                        <div className="font-bold text-surface-900">{food.providerID.name}</div>
                        <div className="text-sm text-surface-600 truncate">{food.providerID.address || food.city}</div>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-sm bg-white px-3 py-1.5 rounded-md shadow-sm border border-surface-200">
                         <Phone className="w-4 h-4 text-primary-500" /> {food.providerID.phone}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 text-sm font-medium text-amber-600">
                     <Clock className="w-4 h-4" /> Expires: {new Date(food.expiryTime).toLocaleString()}
                  </div>
                </div>

                {!isCompleted && (
                  <div className="flex flex-col justify-center border-t sm:border-t-0 sm:border-l border-surface-200 pt-4 sm:pt-0 sm:pl-6 shrink-0">
                    <Button onClick={() => handleComplete(food._id)} variant="primary" className="w-full sm:w-auto mt-4 sm:mt-0 shadow-sm font-bold bg-emerald-600 hover:bg-emerald-700 border border-emerald-700">
                      Mark Retrieved <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}