import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Heart, Truck, Clock, AlertCircle, ArrowRight } from 'lucide-react';
import Card from '../../../components/UI/Card';
import Button from '../../../components/UI/Button';
import Badge from '../../../components/UI/Badge';

export default function NGODashboard() {
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        if (!token) throw new Error('Authentication block. Please sign in again.');

        const resPickups = await fetch('/api/pickups', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const dataPickups = await resPickups.json();

        if (!resPickups.ok || !dataPickups.success) {
           throw new Error(dataPickups.error || 'Failed to sync backend metrics.');
        }

        setPickups(dataPickups.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getMetrics = () => {
    const completed = pickups.filter(p => p.status === 'completed');
    const active = pickups.filter(p => p.status !== 'completed' && p.status !== 'cancelled');
    
    // Estimate meals from completed pickups securely
    const mealsDistributed = completed.reduce((acc, curr) => {
      if (!curr.donationID || !curr.donationID.quantity) return acc;
      const num = parseInt(curr.donationID.quantity.replace(/[^0-9]/g, '')) || 0;
      const isKg = curr.donationID.quantity.toLowerCase().includes('kg');
      return acc + (isKg ? num * 2 : num);
    }, 0);

    // Count unique restaurant partners based on active/history
    const uniquePartners = new Set();
    pickups.forEach(p => {
      if (p.donationID && p.donationID.providerID) {
        uniquePartners.add(p.donationID.providerID._id);
      }
    });

    return {
      activeCount: active.length,
      mealsCount: mealsDistributed,
      partnersCount: uniquePartners.size
    };
  };

  const metrics = getMetrics();
  const recentPickups = pickups.slice(0, 3); // Grab top 3 latest
  
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-16 space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <p className="text-surface-500 font-medium">Synchronizing Secure Dashboard Data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">NGO Overview Dashboard</h1>
          <p className="text-surface-500 text-sm mt-1">Review your operational metrics and access your local surplus feed.</p>
        </div>
      </div>

      {error && (
        <Card className="bg-red-50 border border-red-200 text-red-600 p-4 font-semibold flex items-center gap-2">
           <AlertCircle className="w-5 h-5" />
           {error}
        </Card>
      )}

      {/* Dynamic Statistics Block */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="flex items-center gap-4 hover:border-primary-300 transition-colors cursor-default border-t-4 border-t-red-500">
          <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center">
            <Heart className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-surface-500">Est. Meals Distributed</p>
            <h3 className="text-2xl font-bold text-surface-900">{metrics.mealsCount}</h3>
          </div>
        </Card>
        <Card className="flex items-center gap-4 hover:border-primary-300 transition-colors border-t-4 border-t-blue-500" onClick={() => navigate('/ngo/accepted-donations')}>
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
            <Truck className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-surface-500">Active Pipeline Routes</p>
            <h3 className="text-2xl font-bold text-surface-900">{metrics.activeCount}</h3>
          </div>
        </Card>
        <Card className="flex items-center gap-4 hover:border-primary-300 transition-colors border-t-4 border-t-emerald-500">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
            <MapPin className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-surface-500">Donor Relationships</p>
            <h3 className="text-2xl font-bold text-surface-900">{metrics.partnersCount}</h3>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rapid Action Module */}
        <Card className="flex flex-col justify-center items-center text-center p-8 border-dashed border-2 h-full bg-surface-50">
           <div className="w-20 h-20 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mb-6 shadow-inner">
             <MapPin className="w-10 h-10" />
           </div>
           <h2 className="text-xl font-bold text-surface-900 mb-2">Live Availability Feed</h2>
           <p className="text-surface-600 text-sm max-w-sm mb-6">Instantly access our local geographical array of available food surplus from connected restaurants and donors.</p>
           <Button className="w-full sm:w-auto shadow-sm" onClick={() => navigate('/ngo/available-food')}>Scan Area Surrounding You <ArrowRight className="w-4 h-4 ml-2 inline" /></Button>
        </Card>
        
        {/* Active Route Workspace */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-surface-900">Recent Workflow Activity</h2>
            <Link to="/ngo/accepted-donations" className="text-sm font-bold text-primary-600 hover:text-primary-700 underline">
              View Tracking Log
            </Link>
          </div>
          
          <Card padding="p-0" className="overflow-hidden">
             {recentPickups.length > 0 ? (
               <ul className="divide-y divide-surface-100">
                 {recentPickups.map((p) => {
                   const item = p.donationID;
                   if (!item) return null; // Safe guard against deleted DB items
                   return (
                     <li key={p._id} className="p-4 flex items-center justify-between hover:bg-surface-50 transition-colors">
                        <div>
                           <p className="font-bold text-surface-900">{item.foodName}</p>
                           <p className="text-sm text-surface-500 font-medium">Quantity: {item.quantity}</p>
                        </div>
                        <Badge variant={p.status === 'completed' ? 'success' : 'warning'}>{p.status.toUpperCase()}</Badge>
                     </li>
                   )
                 })}
               </ul>
             ) : (
                <div className="p-8 text-center bg-white">
                  <p className="text-surface-500 font-medium text-sm">Your logistics tracking array is empty.</p>
                </div>
             )}
          </Card>
        </div>
      </div>
    </div>
  );
}