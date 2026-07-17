import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Clock, Phone, AlertCircle, RefreshCw, Navigation } from 'lucide-react';
import Card from '../../../components/UI/Card';
import Button from '../../../components/UI/Button';

// Utility for formatting distances
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return (R * c).toFixed(1); 
}

export default function AvailableFood() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [claimingId, setClaimingId] = useState(null);
  const navigate = useNavigate();

  const fetchNearbyFood = async (lat, lng) => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('token');
      const radius = 25; // Fetching within a 25km radius

      const res = await fetch(`/api/match/food?lat=${lat}&lng=${lng}&radius=${radius}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch nearby food listings.');
      }

      setDonations(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const locateAndFetch = () => {
    setLoading(true);
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserLocation({ lat, lng });
        fetchNearbyFood(lat, lng);
      },
      (err) => {
        console.error("GPS Error:", err);
        setError('Location access denied. Please enable GPS permissions to view nearby food listings.');
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    locateAndFetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleClaim = async (foodId) => {
    if (!window.confirm("Are you ready to immediately pick up this food listing? This will officially lock the donation for your NGO.")) return;
    
    setClaimingId(foodId);
    try {
      const token = localStorage.getItem('token');
      // POST mapping to the active reservation structure inside pickupRoutes.js
      const res = await fetch(`/api/pickups/${foodId}/reserve`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to reserve listing.');
      }

      // Automatically navigate to accepted log
      navigate('/ngo/accepted-donations');
    } catch (err) {
      alert(`Error reserving food: ${err.message}`);
    } finally {
      setClaimingId(null);
    }
  };

  if (loading && !donations.length) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <Navigation className="w-10 h-10 text-primary-500 animate-bounce" />
        <p className="text-surface-500 font-medium">Triangulating available surplus near you...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Nearby Surplus Food</h1>
          <p className="text-surface-500 text-sm mt-1">Live feed of unreserved donations instantly available in your area.</p>
        </div>
        <Button variant="outline" onClick={locateAndFetch} className="shadow-sm bg-white" disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 text-surface-500 ${loading ? 'animate-spin' : ''}`} />
          Refresh Radar
        </Button>
      </div>

      {error ? (
        <Card className="bg-red-50 border-red-200">
          <div className="flex items-start gap-4 text-red-700">
            <AlertCircle className="w-6 h-6 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold">Cannot Access Location Data</h3>
              <p className="text-sm mt-1 text-red-600">{error}</p>
              <Button onClick={() => window.location.reload()} variant="primary" className="mt-4 bg-red-600 hover:bg-red-700 h-9">Retry Location Pipeline</Button>
            </div>
          </div>
        </Card>
      ) : donations.length === 0 ? (
        <Card className="text-center p-12 flex flex-col items-center justify-center">
          <MapPin className="w-12 h-12 text-surface-300 mb-4" />
          <h3 className="text-lg font-bold text-surface-900">Nothing nearby at this time.</h3>
          <p className="text-surface-500 max-w-sm mt-2">Zero Crumbs tracks local restaurant networks instantly. No restaurants within a 25km radius currently hold unclaimed surplus. Try expanding your check later!</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {donations.map(donation => {
            const hasCoords = donation.location?.coordinates?.length === 2;
            const distance = (userLocation && hasCoords)
              ? calculateDistance(userLocation.lat, userLocation.lng, donation.location.coordinates[1], donation.location.coordinates[0])
              : 'Unknown ';
            
            return (
              <Card key={donation._id} className="flex flex-col justify-between hover:border-primary-200 transition-colors h-full p-5 sm:p-6" padding="p-0">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <h2 className="text-xl font-bold text-surface-900 tracking-tight leading-tight">{donation.foodName}</h2>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-bold shrink-0">
                      <MapPin className="w-3.5 h-3.5" />
                      {distance} km
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 text-sm text-surface-600">
                      <div className="flex items-center font-semibold text-surface-900 bg-surface-100 rounded-md px-2 py-1">
                        Quantity: {donation.quantity}
                      </div>
                      <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-surface-400" /> Exp: {new Date(donation.expiryTime).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>

                    {donation.notes && (
                      <p className="text-sm text-surface-500 italic border-l-2 border-surface-200 pl-3">"{donation.notes}"</p>
                    )}
                  </div>
                  
                  {/* Provider Snapshot */}
                  {donation.providerID && (
                    <div className="pt-3 border-t border-surface-100 flex flex-wrap items-center justify-between text-sm gap-2">
                      <span className="font-medium text-surface-800 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        {donation.providerID.name}
                      </span>
                      {donation.providerID.phone && (
                        <span className="text-surface-500 flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5" />
                          {donation.providerID.phone}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <Button 
                  className="w-full mt-6 h-11 shadow-sm font-semibold" 
                  onClick={() => handleClaim(donation._id)}
                  disabled={claimingId === donation._id}
                >
                  {claimingId === donation._id ? 'Securing Registration...' : 'Accept Donation & Claim Pickup'}
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}