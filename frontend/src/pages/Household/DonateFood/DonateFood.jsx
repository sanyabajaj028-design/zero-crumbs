import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../../components/UI/Card';
import Input from '../../../components/UI/Input';
import Button from '../../../components/UI/Button';
import { PackagePlus, Info, MapPin, Navigation, Map as MapIcon, UploadCloud, CheckCircle, AlertTriangle, Thermometer } from 'lucide-react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

export default function DonateFood() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    foodType: 'Home Cooked',
    foodName: '',
    quantity: '',
    cookingTime: '',
    location: '',
    foodImage: '',
    notes: '',
    storageType: 'room_temperature',
    imageFile: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [nearbyFridges, setNearbyFridges] = useState([]);
  const [fridgeDropEnabled, setFridgeDropEnabled] = useState(false);
  
  // Map logic
  const { isLoaded } = useJsApiLoader({ id: 'google-map-script', googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY });
  const indiaCenter = { lat: 20.5937, lng: 78.9629 };
  const [markerPosition, setMarkerPosition] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id || e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, imageFile: e.target.files[0] });
    }
  };

  const handleMapClick = useCallback((e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setMarkerPosition({ lat, lng });
    setFormData(prev => ({ ...prev, location: `${lat.toFixed(6)}, ${lng.toFixed(6)}` }));
    
    // Auto-discover nearest fridges
    fetch(`/api/fridges/nearby?lat=${lat}&lng=${lng}`)
       .then(res => res.json())
       .then(data => {
          if(data.success) setNearbyFridges(data.data);
       })
       .catch(err => console.error('Fridge fetch error:', err));
  }, []);

  const handleNativeGeolocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setMarkerPosition({ lat, lng });
        setFormData(prev => ({ ...prev, location: `${lat.toFixed(6)}, ${lng.toFixed(6)}` }));
      }, () => alert("Please enable GPS/Location permissions or drop a pin manually."));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.location) {
      setError('Please provide a physical pickup location on the map.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let imageUrl = null;
      const token = localStorage.getItem('token');

      // Async Image Upload via external CDN First
      if (formData.imageFile) {
         const imgData = new FormData();
         imgData.append('image', formData.imageFile);
         
         const uploadRes = await fetch('/api/upload', {
           method: 'POST',
           headers: { 'Authorization': `Bearer ${token}` },
           body: imgData
         });
         const uploadData = await uploadRes.json();
         if (uploadData.success) {
           imageUrl = uploadData.url;
         } else {
           throw new Error(uploadData.error || 'Failed to establish CDN Image connection.');
         }
      }

      // Overwrite the payload map
      const payload = {
        ...formData,
        foodImage: imageUrl,
        fridgeDrop: fridgeDropEnabled
      };

      const res = await fetch('/api/household/donate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to submit donation.');
      
      // Success
      alert('Your extreme small batch listing was successfully processed!');
      navigate('/household/my-donations');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getSafetyBadge = () => {
    if (!formData.cookingTime || formData.foodType !== 'Home Cooked') return null;
    const hoursOld = (Date.now() - new Date(formData.cookingTime).getTime()) / (1000 * 60 * 60);
    if (hoursOld < 0) return null; 
    
    if (hoursOld <= 12) {
      return (
        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200 mt-2">
          <CheckCircle className="w-3.5 h-3.5" />
          SAFE BATCH: Within 12-hour safe consumption window
        </div>
      );
    } else {
      return (
        <div className="flex items-start gap-1.5 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1.5 rounded-lg border border-amber-200 mt-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          WARNING: Home-cooked food older than 12 hours naturally degrades. Volunteers may skip this.
        </div>
      );
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner border border-emerald-200 flex-shrink-0">
          <PackagePlus className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-surface-900 tracking-tight">Offer Food</h1>
          <p className="text-surface-500 text-base mt-2 max-w-xl leading-relaxed">List a small batch of safely packaged surplus meals. The system auto-calculates safe consumption limits!</p>
        </div>
      </div>

      <Card padding="p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
             <div className="p-4 bg-red-50 border border-red-200 text-red-600 font-bold rounded-xl text-sm animate-fade-in-up">
               {error}
             </div>
          )}

          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 flex gap-4 text-emerald-800 shadow-sm items-center">
            <Info className="w-8 h-8 flex-shrink-0 text-emerald-500" />
            <p className="font-medium text-sm">Don't worry about expiry times. Just tell us when you cooked/packed it, and our algorithm prevents unsafe distributions inherently.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="foodType" className="text-sm font-bold text-surface-700">Food Type</label>
              <select 
                id="foodType"
                name="foodType"
                className="w-full bg-surface-50 border border-surface-200 text-surface-900 text-base rounded-xl focus:ring-emerald-500 focus:border-emerald-500 block p-3.5 outline-none hover:border-surface-300 transition-colors shadow-sm"
                value={formData.foodType}
                onChange={handleChange}
                required
              >
                <option value="Home Cooked">Home Cooked Meal</option>
                <option value="Packed">Commercially Packed/Sealed</option>
              </select>
            </div>
            
            <Input id="foodName" label="What's on the menu?" placeholder="e.g. Lentil Curry and Rice" value={formData.foodName} onChange={handleChange} required />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input id="quantity" type="number" step="1" label="Quantity (How many Servings?)" placeholder="e.g. 4" value={formData.quantity} onChange={handleChange} required />
            
            <div className="flex flex-col gap-1.5">
              <label htmlFor="cookingTime" className="text-sm font-bold text-surface-700">When was this Prepared/Packed?</label>
              <input 
                id="cookingTime"
                type="datetime-local"
                className="w-full bg-surface-50 border border-surface-200 text-surface-900 text-base rounded-xl focus:ring-emerald-500 focus:border-emerald-500 block p-3.5 outline-none hover:border-surface-300 transition-colors shadow-sm"
                value={formData.cookingTime}
                onChange={handleChange}
                required
              />
              {getSafetyBadge()}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
               <label htmlFor="storageType" className="text-sm font-bold text-surface-700 flex items-center gap-1.5"><Thermometer className="w-4 h-4"/> Transport Climate Control</label>
               <select 
                 id="storageType"
                 name="storageType"
                 className="w-full bg-surface-50 border border-surface-200 text-surface-900 text-base rounded-xl focus:ring-emerald-500 focus:border-emerald-500 block p-3.5 outline-none hover:border-surface-300 transition-colors shadow-sm"
                 value={formData.storageType}
                 onChange={handleChange}
               >
                 <option value="room_temperature">Ambient Room Temperature</option>
                 <option value="cold">Refrigerated (Cold)</option>
                 <option value="frozen">Deep Freeze (Frozen)</option>
                 <option value="hot">Heated Storage (Hot)</option>
               </select>
            </div>
          </div>
          
          {/* Decoupled CDN Upload Zone */}
          <div className="flex flex-col gap-1.5 border-2 border-dashed border-emerald-200 bg-emerald-50/50 rounded-2xl p-6 items-center justify-center text-center hover:bg-emerald-50 transition-colors">
             <UploadCloud className="w-10 h-10 text-emerald-400 mb-2" />
             <label htmlFor="imageFile" className="text-sm font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer">
               Upload Visual Verification Image (Optional)
             </label>
             <input type="file" id="imageFile" accept="image/*" onChange={handleImageChange} className="hidden" />
             <p className="text-xs text-emerald-600/70 mt-1 font-medium">{formData.imageFile ? formData.imageFile.name : 'Tap to select JPEG, PNG (Max 5MB)'}</p>
          </div>

           {/* Location Selector */}
           <div className="space-y-3 pt-4 border-t border-surface-100">
             <div className="flex justify-between items-end">
                <div>
                   <label className="text-sm font-bold text-surface-700 flex items-center gap-2">
                     <MapPin className="w-4 h-4 text-emerald-500" /> Exact Pickup Location
                   </label>
                   <p className="text-xs text-surface-500 mt-1">Tap the map to drop your pickup pin securely.</p>
                </div>
                <button type="button" onClick={handleNativeGeolocation} className="text-xs bg-emerald-100 text-emerald-700 hover:bg-emerald-200 px-3 py-2 rounded-lg font-bold flex items-center gap-1.5 transition-colors shadow-sm">
                   <Navigation className="w-3.5 h-3.5" /> Auto-Detect GPS
                </button>
             </div>
             
             <div className="h-64 rounded-2xl overflow-hidden border-2 border-surface-200 relative group shadow-inner">
                {isLoaded ? (
                   <GoogleMap
                     mapContainerStyle={{ width: '100%', height: '100%' }}
                     center={markerPosition || indiaCenter}
                     zoom={markerPosition ? 16 : 4}
                     onClick={handleMapClick}
                     options={{ disableDefaultUI: true, zoomControl: true }}
                   >
                     {markerPosition && <Marker position={markerPosition} />}
                   </GoogleMap>
                ) : (
                   <div className="w-full h-full bg-surface-100 animate-pulse flex items-center justify-center flex-col gap-3 text-surface-400 font-medium"><MapIcon className="w-8 h-8 opacity-50" />Loading map infrastructure...</div>
                )}
             </div>

             {formData.location ? (
                <p className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 p-2 rounded-lg inline-flex items-center gap-1"><MapPin className="w-3 h-3"/> Pin Locked: {formData.location}</p>
             ) : (
                <p className="text-xs text-red-500 font-bold bg-red-50 p-2 rounded-lg inline-flex items-center gap-1">Location is strictly mandatory for volunteer routing.</p>
             )}
             
            {/* Phase 4 Fridge Logic */}
            {nearbyFridges.length > 0 && formData.location && (
               <div className="mt-4 p-4 rounded-xl border border-blue-200 bg-blue-50 text-left shadow-sm animate-fade-in-up">
                  <h4 className="font-bold text-sm text-blue-800 mb-2.5 flex items-center gap-1.5"><Thermometer className="w-4 h-4 text-blue-500" /> Community Fridges Detected Nearby</h4>
                  <div className="space-y-2 mb-3">
                     {nearbyFridges.slice(0, 2).map(fridge => (
                        <div key={fridge._id} className="flex justify-between items-center text-xs bg-white p-2 rounded border border-blue-100">
                           <span className="font-bold text-surface-800">{fridge.name}</span>
                           <span className="text-surface-500">{fridge.address}</span>
                        </div>
                     ))}
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer border-t border-blue-100 pt-3">
                     <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4" checked={fridgeDropEnabled} onChange={(e) => setFridgeDropEnabled(e.target.checked)} />
                     <span className="text-sm font-bold text-blue-700">Self-Drop Payload to Community Fridge</span>
                  </label>
                  <p className="text-xs text-blue-500 mt-1 pl-6">Skip volunteer matching entirely. You will drop this off at the nearest verified hardware fridge manually.</p>
               </div>
            )}
           </div>

          <div className="flex flex-col gap-1.5 pt-4 border-t border-surface-100">
            <label htmlFor="notes" className="text-sm font-bold text-surface-700">Allergens / Optional Notes</label>
            <textarea
              id="notes"
              rows={3}
              className="w-full bg-surface-50 border border-surface-200 text-surface-900 text-base rounded-xl focus:ring-emerald-500 focus:border-emerald-500 block p-3.5 outline-none hover:border-surface-300 transition-colors resize-none shadow-sm"
              placeholder="e.g. Contains peanuts. Ring the bell twice upon arrival."
              value={formData.notes}
              onChange={handleChange}
            />
          </div>

          <div className="pt-6 flex justify-end gap-4">
             <Button type="button" variant="outline" className="px-6 border-surface-200 text-surface-600 hover:bg-surface-50" onClick={() => navigate('/household/dashboard')}>Cancel</Button>
             <Button type="submit" size="lg" className="px-10 bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200 flex gap-2 items-center" disabled={loading}>
                <PackagePlus className="w-5 h-5" /> 
                {loading ? 'Encrypting & Offering...' : 'Broadcast Food Availability'}
             </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
