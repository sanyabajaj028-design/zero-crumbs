import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import { MapPin, Clock, Info, ShieldCheck, Thermometer, Box, AlertTriangle, UserCheck, Phone } from 'lucide-react';

export default function DonationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem('user'));
  const canRequestPickup = ['ngo_receiver', 'open_volunteer'].includes(user?.role);

  useEffect(() => {
    fetchDonationDetails();
  }, [id]);

  const fetchDonationDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/donations/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (!res.ok || !data.success) throw new Error(data.error);
      setDonation(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPickup = async () => {
    if(!canRequestPickup) return;
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/pickups/reserve/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (!res.ok || !data.success) throw new Error(data.error);
      
      // Successfully reserved, redirect to their specific pickup dashboard
      navigate(`/${user.role.split('_')[0]}/pickups`); 
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="p-6 text-center text-surface-500 font-bold animate-pulse">Decrypting Payload Data...</div>;
  if (error || !donation) return <div className="p-6 text-center text-red-500 font-bold">Error: {error || 'Payload Not Found'}</div>;

  const isReserved = donation.status !== 'available';

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
         <h1 className="text-3xl font-extrabold text-surface-900 drop-shadow-sm">{donation.foodName}</h1>
         <span className={`px-4 py-2 rounded-full font-bold text-sm tracking-widest uppercase border shadow-sm ${donation.status === 'available' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-surface-100 text-surface-500 border-surface-200'}`}>
            {donation.status}
         </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         {donation.foodImage && (
           <Card className="overflow-hidden border-surface-200 shadow-sm p-2 bg-white">
              <img src={donation.foodImage} alt={donation.foodName} className="w-full h-80 object-cover rounded-xl" />
           </Card>
         )}

         <Card className="bg-white border-surface-200 shadow-sm" padding="p-6">
            <h3 className="font-bold text-lg text-surface-900 mb-4 border-b pb-2">Logistics Telemetry</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                 <span className="flex items-center gap-2 text-surface-500 font-medium"><Box className="w-4 h-4"/> Quantity</span>
                 <span className="font-bold text-surface-900">{donation.quantity}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                 <span className="flex items-center gap-2 text-surface-500 font-medium"><Thermometer className="w-4 h-4"/> Storage Type</span>
                 <span className="font-bold text-surface-900 uppercase tracking-wider">{donation.storageType}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                 <span className="flex items-center gap-2 text-surface-500 font-medium"><ShieldCheck className="w-4 h-4"/> Safety Clearance</span>
                 <span className={`font-bold ${donation.safetyStatus === 'warning' ? 'text-amber-600' : 'text-emerald-600'} uppercase tracking-wider`}>{donation.safetyStatus}</span>
              </div>
              <div className="flex items-center justify-between text-sm pt-3 border-t">
                 <span className="flex items-center gap-2 text-surface-500 font-medium"><Clock className="w-4 h-4 text-red-500"/> Critical Expiry Time</span>
                 <span className="font-bold text-red-600">{new Date(donation.expiryTime).toLocaleString()}</span>
              </div>
            </div>

            {donation.notes && (
               <div className="mt-6 p-4 bg-surface-50 rounded-lg border border-surface-200 text-sm italic text-surface-700">
                 "{donation.notes}"
               </div>
            )}
         </Card>
      </div>

      <Card className="bg-white border-blue-100 shadow-sm" padding="p-6">
         <h3 className="font-bold text-lg text-surface-900 mb-4 flex items-center gap-2 border-b pb-2">
            <UserCheck className="w-5 h-5 text-blue-500" /> Donor Identity Matrix
         </h3>
         
         <div className="space-y-4">
            <div className="flex gap-4 items-start pb-4 border-b border-surface-100">
               <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-black text-xl border border-blue-100 shadow-sm">
                  {donation.providerID?.name?.[0]?.toUpperCase() || '?'}
               </div>
               <div>
                 <p className="font-bold text-surface-900 text-lg">{donation.providerID?.name}</p>
                 <p className="text-sm text-surface-500 flex items-center gap-1 mt-1"><MapPin className="w-3 h-3"/> {donation.city} - {donation.providerID?.address || 'Private Location'}</p>
               </div>
            </div>
            
            <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100">
               <h4 className="text-xs font-bold text-surface-500 uppercase tracking-widest mb-2 flex items-center gap-1"><Phone className="w-3 h-3"/> Secure Communications Channel</h4>
               {isReserved ? (
                 <p className="font-mono text-lg font-bold text-blue-800 tracking-wider">
                    {donation.providerID?.phone || 'No phone provided by donor'} 
                 </p>
               ) : (
                 <p className="text-sm font-medium text-surface-600 flex items-center gap-2">
                   <AlertTriangle className="w-4 h-4 text-amber-500"/> Contact information is securely encrypted until physical pickup is mathematically reserved.
                 </p>
               )}
            </div>
         </div>
      </Card>

      {/* Action Gateway */}
      <div className="pt-4 flex justify-end gap-4">
         <Button variant="outline" onClick={() => navigate(-1)} className="border-surface-300">Abort & Return</Button>
         
         {donation.status === 'available' && canRequestPickup && (
            <Button onClick={handleRequestPickup} className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 px-8 disabled:bg-surface-300 disabled:shadow-none" disabled={actionLoading}>
               {actionLoading ? 'Encrypting Request...' : 'Lock Context & Request Pickup'}
            </Button>
         )}

         {donation.status === 'available' && !canRequestPickup && (
            <div className="px-6 py-2 bg-surface-100 border border-surface-200 rounded-lg text-surface-500 font-bold text-sm flex items-center gap-2">
               <ShieldCheck className="w-4 h-4" /> Operations Locked. Only Receivers / Volunteers can dispatch.
            </div>
         )}
      </div>

    </div>
  );
}
