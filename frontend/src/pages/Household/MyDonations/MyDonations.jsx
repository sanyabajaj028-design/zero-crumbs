import { useState, useEffect } from 'react';
import Card from '../../../components/UI/Card';
import Badge from '../../../components/UI/Badge';
import Button from '../../../components/UI/Button';
import { Calendar, Package, Clock, ShieldX, CheckCircle, Navigation } from 'lucide-react';

export default function MyDonations() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/household/donations', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch donations.');
      setDonations(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to retract this listing?")) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/household/donations/${id}/cancel`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      // Update locally
      setDonations(prev => prev.map(d => d._id === id ? { ...d, status: 'expired' } : d));
    } catch (err) {
      alert("Failed to cancel: " + err.message);
    }
  };

  if (loading) return <div className="p-8 font-medium animate-pulse text-surface-500">Syncing telemetry...</div>;
  if (error) return <div className="p-8 text-red-500 font-bold">Error: {error}</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-surface-900 tracking-tight">Donation Tracker</h1>
        <p className="text-surface-500 mt-2">Monitor the delivery status of your extreme small batches and home-cooked offerings.</p>
      </div>

      {donations.length === 0 ? (
         <Card padding="p-12 text-center text-surface-500 font-bold border border-surface-200">
           No donations natively registered yet!
         </Card>
      ) : (
        <div className="space-y-4">
          {donations.map((donation) => {
            const isCancelled = donation.status === 'expired' || donation.notes?.includes('CANCELLED_BY_HOST');
            const isActive = donation.status === 'available';

            return (
              <Card key={donation._id} className="p-6 md:p-8 flex flex-col md:flex-row gap-6 md:justify-between shadow-sm border border-surface-200" hover={false}>
                 <div className="space-y-4 max-w-lg">
                    <div className="flex items-center gap-3">
                       <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center border border-primary-100 flex-shrink-0">
                         <Package className="w-6 h-6" />
                       </div>
                       <div>
                         <h3 className={`text-[17px] font-bold ${isCancelled ? 'line-through text-surface-400' : 'text-surface-900'}`}>{donation.foodName}</h3>
                         <p className="text-surface-500 text-sm flex items-center gap-2 mt-0.5"><Clock className="w-3.5 h-3.5"/> Listed: {new Date(donation.createdAt).toLocaleString()}</p>
                       </div>
                    </div>

                    <div className="flex flex-wrap gap-2 text-sm">
                       <span className="bg-surface-50 border border-surface-200 text-surface-600 px-3 py-1 rounded-lg font-bold">Qty: {donation.quantity.replace('[SMALL_BATCH]','')}</span>
                       {donation.notes?.includes('[SMALL_BATCH]') && (
                         <span className="bg-blue-50 border border-blue-200 text-blue-700 px-3 py-1 rounded-lg font-bold flex gap-1 items-center"><Navigation className="w-3 h-3"/> Fast Delivery</span>
                       )}
                    </div>
                 </div>

                 {/* Visual Timeline / Status Pipeline */}
                 <div className="flex flex-col md:items-end gap-3 justify-center border-t md:border-t-0 border-surface-100 pt-4 md:pt-0 shrink-0">
                    <Badge variant={
                      isCancelled ? 'danger' :
                      donation.status === 'available' ? 'success' :
                      donation.status === 'completed' ? 'primary' : 'warning'
                    } className="text-[11px] uppercase tracking-widest px-3 h-7">
                      {isCancelled ? 'Retracted' : donation.status.replace('_', ' ')}
                    </Badge>

                    {isActive && (
                      <Button variant="outline" size="sm" className="border-red-200 text-red-600 hover:bg-red-50 text-xs px-4 mt-2 h-8" onClick={() => handleCancel(donation._id)}>
                        <ShieldX className="w-3 h-3 mr-1.5" /> Cancel Listing
                      </Button>
                    )}

                    {!isActive && !isCancelled && (
                       <p className="text-xs font-bold text-emerald-600 flex items-center gap-1.5 bg-emerald-50 px-3 py-2 rounded-lg"><CheckCircle className="w-3.5 h-3.5" /> Pipeline Proceeding</p>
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
