import { useState, useEffect } from 'react';
import { Package, Clock, Phone, MapPin, CheckCircle } from 'lucide-react';
import { useJsApiLoader, GoogleMap, Marker } from '@react-google-maps/api';
import Card from '../../../components/UI/Card';
import Button from '../../../components/UI/Button';
import Badge from '../../../components/UI/Badge';

export default function Pickups() {
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  // Load Maps API strictly for rendering individual pickup markers
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  });

  const fetchPickups = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/pickups', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch assigned pickups');
      }

      setPickups(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickups();
  }, []);

  const handleComplete = async (foodId) => {
    if (!window.confirm("Are you sure you want to mark this pickup as COMPLETED? This notifies the restaurant that the food was successfully transferred.")) return;

    setProcessingId(foodId);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/pickups/${foodId}/complete`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to complete pickup');
      }

      // Automatically update the local array status to bypass a hard refresh requirement
      setPickups(prev => prev.map(p => {
        if (p.donationID._id === foodId) {
           return { ...p, status: 'completed', donationID: { ...p.donationID, status: 'completed' } };
        }
        return p;
      }));

    } catch (err) {
      alert(`Error completing route: ${err.message}`);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-surface-500 font-medium">
        <Package className="w-8 h-8 animate-bounce mb-3 text-primary-500" />
        Loading assigned logistical pickups...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">My Pickups</h1>
          <p className="text-surface-500 text-sm mt-1">Manage and execute your active surplus delivery routes.</p>
        </div>
      </div>

      {error ? (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm">{error}</div>
      ) : pickups.length === 0 ? (
        <Card className="text-center p-12 flex flex-col items-center justify-center">
          <Package className="w-12 h-12 text-surface-300 mb-4" />
          <h3 className="text-lg font-bold text-surface-900">No assigned pickups right now.</h3>
          <p className="text-surface-500 max-w-sm mt-2">Check the 'Available Food' dashboard to claim an active surplus listing.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {pickups.map(pickup => {
            const donation = pickup.donationID;
            if (!donation) return null; // Defensive check for corrupted arrays

            const isCompleted = pickup.status === 'completed' || donation.status === 'completed';
            const coords = donation.location?.coordinates;
            const hasLocation = coords && coords.length === 2;
            const isHousehold = donation.providerID?.role === 'household' || donation.notes?.includes('[SMALL_BATCH]');

            return (
              <Card key={pickup._id} className="flex flex-col h-full overflow-hidden hover:border-surface-300 transition-colors" padding="p-0">
                <div className="p-5 sm:p-6 flex-1 space-y-4">
                  <div className="flex justify-between items-start">
                    <h2 className="text-xl font-bold text-surface-900 tracking-tight">{donation.foodName}</h2>
                    <div className="flex flex-col gap-2 items-end">
                      <Badge variant={isCompleted ? 'success' : 'warning'}>
                        {isCompleted ? 'COMPLETED' : 'RESERVED'}
                      </Badge>
                      {isHousehold && !isCompleted && (
                        <span className="text-[10px] uppercase font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full flex gap-1 items-center border border-amber-200">
                          🔥 High Priority
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm text-surface-600 bg-surface-50 p-4 rounded-xl border border-surface-100">
                     <span className="font-semibold text-surface-900 col-span-2">Quantity: {donation.quantity}</span>
                     
                     {donation.providerID && (
                       <>
                         <span className="flex items-center gap-1.5 col-span-2 truncate font-medium"><MapPin className="w-4 h-4 shrink-0 text-primary-600" /> {donation.providerID.name}</span>
                         {donation.providerID.phone && (
                           <span className="flex items-center gap-1.5 col-span-2"><Phone className="w-4 h-4 shrink-0 text-primary-600" /> {donation.providerID.phone}</span>
                         )}
                       </>
                     )}
                     <span className="flex items-center gap-1.5 col-span-2"><Clock className="w-4 h-4 shrink-0 text-red-500" /> Exp: {new Date(donation.expiryTime).toLocaleString()}</span>
                  </div>

                  {donation.notes && (
                    <p className="text-sm text-surface-600 italic border-l-2 border-primary-200 pl-3">Note: {donation.notes}</p>
                  )}
                </div>

                {/* Map Interface strictly locking coordinates */}
                {hasLocation && (
                  <div className="w-full h-[220px] bg-surface-100 border-t border-surface-100 relative">
                     {!isLoaded ? (
                        <div className="absolute inset-0 flex items-center justify-center text-sm font-medium text-surface-500">
                           Loading secure map nodes...
                        </div>
                     ) : (
                        <GoogleMap
                          mapContainerStyle={{ width: '100%', height: '100%' }}
                          center={{ lat: coords[1], lng: coords[0] }}
                          zoom={14}
                          options={{
                            disableDefaultUI: true,
                            zoomControl: true,
                          }}
                        >
                          <Marker position={{ lat: coords[1], lng: coords[0] }} />
                        </GoogleMap>
                     )}
                  </div>
                )}
                
                {/* Fixed Control Bar At Bottom */}
                <div className="p-4 bg-surface-50 border-t border-surface-100">
                  {isCompleted ? (
                    <div className="w-full h-11 flex items-center justify-center text-emerald-700 bg-emerald-50 rounded-lg font-bold gap-2">
                      <CheckCircle className="w-5 h-5" /> Pickup Finalized
                    </div>
                  ) : (
                    <Button 
                      className="w-full h-11 shadow-sm font-bold text-[15px]" 
                      onClick={() => handleComplete(donation._id)}
                      disabled={processingId === donation._id}
                    >
                      {processingId === donation._id ? 'Processing Completion...' : 'Mark as Collected'}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}