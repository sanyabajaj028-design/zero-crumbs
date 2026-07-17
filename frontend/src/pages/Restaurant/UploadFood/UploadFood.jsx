import { useState, useCallback } from 'react';
import { MapPin, Info, CheckCircle2, UploadCloud, Hourglass, Thermometer } from 'lucide-react';
import { useJsApiLoader, GoogleMap, Marker } from '@react-google-maps/api';
import Card from '../../../components/UI/Card';
import Input from '../../../components/UI/Input';
import Button from '../../../components/UI/Button';

// Default map center (e.g., somewhere central or user-detected later)
const defaultCenter = { lat: 37.7749, lng: -122.4194 };

export default function UploadFood() {
  const [formData, setFormData] = useState({
    foodName: '',
    quantity: '',
    expiryTime: '',
    notes: '',
    latitude: '',
    longitude: '',
    shelfLife: '',
    storageType: 'room_temperature',
    imageFile: null
  });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);
  
  const [nearbyFridges, setNearbyFridges] = useState([]);
  const [fridgeDropEnabled, setFridgeDropEnabled] = useState(false);

  // Load Google Maps API via environment variable key
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, imageFile: e.target.files[0] });
    }
  };

  const handleLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setFormData(prev => ({
          ...prev,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        }));
      }, (err) => {
        setStatus({ type: 'error', message: 'Could not fetch location. Please grant browser permissions or tap the map directly.' });
      });
    }
  };

  const handleMapClick = useCallback((e) => {
    const lat = e.latLng.lat();
    const lng = e.latLng.lng();
    setFormData(prev => ({
      ...prev,
      latitude: lat,
      longitude: lng
    }));
    
    // Auto-discover nearest fridges
    fetch(`/api/fridges/nearby?lat=${lat}&lng=${lng}`)
       .then(res => res.json())
       .then(data => {
          if(data.success) setNearbyFridges(data.data);
       })
       .catch(err => console.error('Fridge fetch error:', err));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    if (!formData.latitude || !formData.longitude) {
      setStatus({ type: 'error', message: 'Please drop a pin on the map or detect pickup coordinates first.' });
      setLoading(false);
      return;
    }

    try {
      let imageUrl = null;
      const token = localStorage.getItem('token');

      // 1. Decoupled Cloudinary Upload
      if (formData.imageFile) {
         setStatus({ type: 'info', message: 'Uploading securely to CDN...' });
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

      setStatus({ type: 'info', message: 'Encrypting and logging transaction...' });

      // 2. Commit Core Schema
      const payload = {
        foodName: formData.foodName,
        quantity: formData.quantity,
        expiryTime: new Date(formData.expiryTime).toISOString(),
        notes: formData.notes,
        shelfLife: parseInt(formData.shelfLife) || 0,
        storageType: formData.storageType,
        foodImage: imageUrl,
        coordinates: [parseFloat(formData.longitude), parseFloat(formData.latitude)],
        fridgeDrop: fridgeDropEnabled
      };

      const res = await fetch('/api/restaurant/donations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to list donation');
      }
      
      setStatus({ type: 'success', message: 'Surplus food has been listed as AVAILABLE directly to nearby NGOs!' });
      setFormData({ foodName: '', quantity: '', expiryTime: '', notes: '', latitude: '', longitude: '', shelfLife: '', storageType: 'room_temperature', imageFile: null });
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to upload food.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Upload Surplus Food</h1>
          <p className="text-surface-500 text-sm mt-1">List your extra food so NGOs can claim and pick it up immediately.</p>
        </div>
      </div>

      <Card padding="p-6 sm:p-8">
        {status.message && (
          <div className={`p-4 rounded-xl mb-6 flex items-start gap-3 ${status.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-primary-50 text-primary-700 border border-primary-200'}`}>
            {status.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" /> : <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />}
            <p className="text-sm font-medium">{status.message}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input 
            id="foodName" 
            label="Food Description" 
            placeholder="e.g. 15 Assorted Sandwiches, 5 kg Rice" 
            value={formData.foodName} 
            onChange={handleChange} 
            required 
            autoFocus
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Input 
              id="quantity" 
              label="Quantity Amount" 
              placeholder="e.g. 15 meals, 5 kgs" 
              value={formData.quantity} 
              onChange={handleChange} 
              required 
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="expiryTime" className="text-sm font-medium text-surface-700">Expiry Time / Consume By</label>
              <input 
                type="datetime-local" 
                id="expiryTime"
                className="w-full bg-surface-50 border border-surface-200 text-surface-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2.5 outline-none hover:border-surface-300 transition-colors"
                value={formData.expiryTime}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
               <label htmlFor="shelfLife" className="text-sm font-medium text-surface-700 flex items-center gap-1.5"><Hourglass className="w-4 h-4"/> Certified Shelf Life (Hours)</label>
               <input 
                 type="number" 
                 id="shelfLife"
                 min="1"
                 placeholder="e.g. 24"
                 className="w-full bg-surface-50 border border-surface-200 text-surface-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2.5 outline-none hover:border-surface-300 transition-colors"
                 value={formData.shelfLife}
                 onChange={handleChange}
                 required
               />
            </div>
            
            <div className="flex flex-col gap-1.5">
               <label htmlFor="storageType" className="text-sm font-medium text-surface-700 flex items-center gap-1.5"><Thermometer className="w-4 h-4"/> Transport Climate Control</label>
               <select 
                 id="storageType"
                 className="w-full bg-surface-50 border border-surface-200 text-surface-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-3 outline-none hover:border-surface-300 transition-colors"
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

          <div className="flex flex-col gap-1.5 border border-dashed border-surface-300 bg-surface-50 rounded-xl p-4 items-center justify-center text-center">
             <UploadCloud className="w-8 h-8 text-surface-400 mb-2" />
             <label htmlFor="imageFile" className="text-sm font-bold text-primary-600 hover:text-primary-700 cursor-pointer">
               Upload Visual Verification Image (CDN)
             </label>
             <input type="file" id="imageFile" accept="image/*" onChange={handleImageChange} className="hidden" />
             <p className="text-xs text-surface-500 mt-1">{formData.imageFile ? formData.imageFile.name : 'JPEG, PNG, WEBP (Max 5MB)'}</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="notes" className="text-sm font-medium text-surface-700">Additional Notes / Pickup Instructions (Optional)</label>
            <textarea
              id="notes"
              rows="3"
              className="w-full bg-surface-50 border border-surface-200 text-surface-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2.5 outline-none hover:border-surface-300 transition-colors"
              placeholder="e.g. Park in the rear alleyway and ask for Chef John. Containers are provided."
              value={formData.notes}
              onChange={handleChange}
            ></textarea>
          </div>

          {/* Interactive Map Section */}
          <div className="pt-2 border-t border-surface-100">
            <div className="flex items-center justify-between mb-3">
               <label className="text-sm font-bold text-surface-900">Physical Pickup Location</label>
               <Button type="button" variant="outline" onClick={handleLocation} className="text-xs h-8 shadow-sm bg-white px-3">
                 <MapPin className="w-3.5 h-3.5 mr-1" /> Auto-Detect via GPS
               </Button>
            </div>
            <p className="text-xs text-surface-500 mb-4">Tap on the map below to set the precise drop-off coordinates where volunteers should collect the food.</p>
            
            <div className="w-full h-[300px] bg-surface-100 rounded-xl overflow-hidden border border-surface-200 relative isolate">
              {!isLoaded ? (
                <div className="absolute inset-0 flex items-center justify-center text-sm font-medium text-surface-500">
                  Loading map interface...
                </div>
              ) : (
                <GoogleMap
                  mapContainerStyle={{ width: '100%', height: '100%' }}
                  center={formData.latitude && formData.longitude ? { lat: formData.latitude, lng: formData.longitude } : defaultCenter}
                  zoom={12}
                  onClick={handleMapClick}
                  options={{
                    disableDefaultUI: true,
                    zoomControl: true,
                  }}
                >
                  {formData.latitude && formData.longitude && (
                     <Marker position={{ lat: formData.latitude, lng: formData.longitude }} />
                  )}
                </GoogleMap>
              )}
            </div>
            
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-surface-500">
                {formData.latitude && formData.longitude 
                  ? `Selected Location: [ ${Number(formData.latitude).toFixed(5)}, ${Number(formData.longitude).toFixed(5)} ]` 
                  : 'No location selected yet. Pin required.'}
              </span>
            </div>
            
            {/* Phase 4 Fridge Logic */}
            {nearbyFridges.length > 0 && formData.latitude && (
               <div className="mt-4 p-4 rounded-xl border border-blue-200 bg-blue-50/50 shadow-sm animate-fade-in-up">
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

          <Button type="submit" className="w-full h-12 mt-4 text-lg" disabled={loading}>
            {loading ? 'Processing Transaction...' : 'Post Donation as AVAILABLE'}
          </Button>
        </form>
      </Card>
      
      <p className="text-xs text-center text-surface-400 mt-4 leading-relaxed">
        By tapping "Post Donation", you verify this food complies with local health & safety regulations and is safe for human consumption up to the stated expiry time.
      </p>
    </div>
  );
}