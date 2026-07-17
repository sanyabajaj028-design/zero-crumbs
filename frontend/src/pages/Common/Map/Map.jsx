import { useState, useEffect, useCallback, useRef } from 'react';
import { useJsApiLoader, GoogleMap, Marker, InfoWindow } from '@react-google-maps/api';
import { Navigation, Map as MapIcon, RefreshCw, AlertCircle, Clock, Package } from 'lucide-react';
import Card from '../../../components/UI/Card';
import Badge from '../../../components/UI/Badge';

// Map styling constant
const containerStyle = {
  width: '100%',
  height: '100%',
  minHeight: '600px',
  borderRadius: '0.75rem' // 12px
};

export default function MapPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  
  const [donations, setDonations] = useState([]);
  const [radius, setRadius] = useState(25); // Default 25km radius
  const [activeMarker, setActiveMarker] = useState(null);
  const [filterMode, setFilterMode] = useState('all'); // 'all', 'restaurant', 'household'
  
  const mapRef = useRef(null);

  // Load Maps API
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  });

  const onLoad = useCallback(function callback(map) {
    if (userLocation) {
      map.setCenter({ lat: userLocation.lat, lng: userLocation.lng });
    }
    mapRef.current = map;
  }, [userLocation]);

  const onUnmount = useCallback(function callback() {
    mapRef.current = null;
  }, []);

  const fetchGlobalRadar = async (lat, lng, fetchRadius) => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('token');
      
      const res = await fetch(`/api/match/food?lat=${lat}&lng=${lng}&radius=${fetchRadius}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch proximity network.');
      }

      setDonations(data.data || []);
      setActiveMarker(null); // Reset popus when underlying data shifts

      // Optionally re-center map onto user when radius shifts
      if (mapRef.current && userLocation) { 
        mapRef.current.panTo({ lat: userLocation.lat, lng: userLocation.lng });
        
        // Dynamically adjust zoom based on radius (rough estimation mapping)
        let newZoom = 12;
        if (fetchRadius <= 5) newZoom = 14;
        else if (fetchRadius <= 25) newZoom = 11;
        else if (fetchRadius <= 50) newZoom = 10;
        else if (fetchRadius > 50) newZoom = 9;
        
        mapRef.current.setZoom(newZoom);
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const locateAndFetch = () => {
    setLoading(true);
    if (!navigator.geolocation) {
      setError('Geolocation is strictly required for the Global Radar to orient its coordinates.');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserLocation({ lat, lng });
        fetchGlobalRadar(lat, lng, radius);
      },
      (err) => {
        console.error("GPS Framework Error:", err);
        setError('Location pipeline denied. Ensure GPS permissions are explicitly enabled.');
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Initial Boot-up
  useEffect(() => {
    locateAndFetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handler for explicit radius changes decoupled from initial loads
  const handleRadiusChange = (e) => {
    const newRadius = Number(e.target.value);
    setRadius(newRadius);
    if (userLocation) {
      fetchGlobalRadar(userLocation.lat, userLocation.lng, newRadius);
    }
  };

  const mapOptions = {
    disableDefaultUI: false,
    zoomControl: true,
    streetViewControl: false,
    mapTypeControl: false,
    styles: [
      {
        featureType: "poi",
        elementType: "labels",
        stylers: [{ visibility: "off" }]
      }
    ]
  };

  if (!isLoaded) {
     return <div className="p-12 text-center text-surface-500 font-medium">Loading Google Maps Core Engine...</div>;
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] gap-4">
      {/* Control Navigation Header */}
      <Card className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-white/80 backdrop-blur-sm border border-surface-200 p-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-surface-900 tracking-tight">
            <MapIcon className="w-6 h-6 text-primary-600" />
            Active Radar
          </h1>
          <p className="text-surface-500 text-sm mt-0.5">Global view of raw unassigned surplus food nodes.</p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full xl:w-auto">
          {/* Identity Filter Switchboard */}
          <div className="flex bg-surface-100 p-1 rounded-xl">
            <button onClick={() => setFilterMode('all')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${filterMode === 'all' ? 'bg-white shadow-sm text-surface-900' : 'text-surface-500 hover:text-surface-700'}`}>All</button>
            <button onClick={() => setFilterMode('restaurant')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-1 ${filterMode === 'restaurant' ? 'bg-white shadow-sm text-emerald-600' : 'text-surface-500 hover:text-emerald-600/70'}`}><div className="w-2 h-2 rounded-full bg-emerald-500"/> Restaurants</button>
            <button onClick={() => setFilterMode('household')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-1 ${filterMode === 'household' ? 'bg-white shadow-sm text-blue-600' : 'text-surface-500 hover:text-blue-600/70'}`}><div className="w-2 h-2 rounded-full bg-blue-500"/> Citizens</button>
          </div>

          {/* Real-time Radius Engine */}
          <div className="flex flex-col gap-1 sm:min-w-[200px]">
            <div className="flex justify-between text-xs font-bold text-surface-600 px-1">
              <span>5km</span>
              <span className="text-primary-600">Scan: {radius} km</span>
              <span>100km</span>
            </div>
            <input 
              type="range" 
              min="5" 
              max="100" 
              step="5"
              value={radius} 
              onChange={handleRadiusChange}
              className="w-full h-2 bg-surface-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
            />
          </div>

          <button 
            onClick={locateAndFetch}
            disabled={loading}
            className={`flex items-center justify-center h-10 px-4 rounded-xl border border-surface-200 bg-white shadow-sm hover:bg-surface-50 text-surface-700 font-bold transition-colors ${loading ? 'opacity-75 cursor-not-allowed' : ''}`}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin text-primary-600' : 'text-surface-500'}`} />
            Refresh Nodes
          </button>
        </div>
      </Card>

      {/* Main Map Canvas Matrix */}
      <div className="flex-1 relative rounded-2xl overflow-hidden border border-surface-200 shadow-sm bg-surface-100">
        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center z-10 bg-red-50/90 backdrop-blur-sm">
            <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
            <h3 className="text-lg font-bold text-red-700">Radar Offline</h3>
            <p className="text-sm text-red-600 mt-2 max-w-sm">{error}</p>
          </div>
        ) : loading && !userLocation ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-white/50 backdrop-blur-sm">
             <Navigation className="w-10 h-10 text-primary-500 animate-bounce" />
             <p className="text-surface-600 font-bold mt-4 tracking-wide">Acquiring Lock...</p>
          </div>
        ) : (
          <GoogleMap
            mapContainerStyle={containerStyle}
            zoom={12}
            center={userLocation ? { lat: userLocation.lat, lng: userLocation.lng } : { lat: 40.7128, lng: -74.0060 }}
            options={mapOptions}
            onLoad={onLoad}
            onUnmount={onUnmount}
            onClick={() => setActiveMarker(null)} // Click anywhere to close InfoWindow 
          >
            {/* 1. Plot the User Node Marker natively */}
            {userLocation && (
              <Marker
                position={{ lat: userLocation.lat, lng: userLocation.lng }}
                icon={{
                  url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png',
                  scaledSize: new window.google.maps.Size(40, 40)
                }}
                title="Your Current Location"
              />
            )}

            {/* 2. Plot the Ecosystem Surplus Nodes natively */}
            {donations.filter(d => filterMode === 'all' ? true : d.providerID?.role === filterMode).map((donation) => {
               const coords = donation.location?.coordinates;
               if (!coords || coords.length !== 2) return null;

               const position = { lat: coords[1], lng: coords[0] };
               const isHousehold = donation.providerID?.role === 'household';

               return (
                 <Marker
                   key={donation._id}
                   position={position}
                   icon={{
                      url: isHousehold ? 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png' : 'http://maps.google.com/mapfiles/ms/icons/green-dot.png',
                      scaledSize: new window.google.maps.Size(35, 35)
                   }}
                   onClick={() => setActiveMarker(donation)}
                 >
                   {/* Bind InfoWindow directly to the active node */}
                   {activeMarker && activeMarker._id === donation._id && (
                     <InfoWindow 
                        position={position} 
                        onCloseClick={() => setActiveMarker(null)}
                        options={{ pixelOffset: new window.google.maps.Size(0, -30) }}
                     >
                        <div className="w-[260px] p-2 space-y-3 font-sans">
                           <div className="flex justify-between items-start gap-2 border-b border-surface-100 pb-2">
                             <h3 className="font-bold text-surface-900 text-[15px] leading-tight shrink-0 flex-1">{donation.foodName}</h3>
                             <Badge variant="success" className="text-[10px] uppercase shrink-0 px-2 h-5">Available</Badge>
                           </div>
                           
                           <div className="space-y-1.5 text-[13px] text-surface-600">
                             <p className="flex items-center gap-1.5 font-medium text-surface-900 bg-surface-50 p-1 rounded-md">
                                <Package className="w-4 h-4 text-primary-500" /> Qty: {donation.quantity}
                             </p>
                             <p className="flex items-center gap-1.5 text-red-600">
                                <Clock className="w-4 h-4" />
                                Exp: {new Date(donation.expiryTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                             </p>
                           </div>

                           {donation.providerID && (
                              <div className="pt-2 flex flex-col gap-1">
                                <div className="text-xs font-bold text-surface-500">
                                  Node: {donation.providerID.name}
                                </div>
                                {isHousehold && (
                                  <Badge variant="info" className="w-fit text-[10px]"><Navigation className="w-3 h-3 mr-1"/> Neighborhood Fast Pickup</Badge>
                                )}
                              </div>
                           )}
                           
                           {/* Quick Action button simulating deep link logic */}
                           {['ngo', 'ngo_receiver', 'volunteer', 'open_volunteer'].includes(localStorage.getItem('userRole')) && (
                              <div className="pt-1">
                                <a 
                                  href={`/user/available-food`} 
                                  className="w-full text-center block text-xs font-bold text-primary-700 bg-primary-50 py-1.5 rounded-lg hover:bg-primary-100 transition-colors"
                                >
                                  Claim In Dashboard
                                </a>
                              </div>
                           )}
                        </div>
                     </InfoWindow>
                   )}
                 </Marker>
               );
            })}
          </GoogleMap>
        )}
      </div>
    </div>
  );
}