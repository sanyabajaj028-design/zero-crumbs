import { useState, useEffect } from 'react';
import { Users, Package, AlertCircle, CheckCircle2, LayoutDashboard, Clock } from 'lucide-react';
import Card from '../../../components/UI/Card';
import Badge from '../../../components/UI/Badge';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [recentDonations, setRecentDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };
        
        // Execute parallel network blocks
        const [metricsRes, donationsRes] = await Promise.all([
          fetch('/api/admin/metrics', { headers }),
          fetch('/api/admin/donations', { headers })
        ]);

        const metricsData = await metricsRes.json();
        const donationsData = await donationsRes.json();

        if (!metricsRes.ok || !donationsRes.ok) {
           throw new Error('Failed to resolve structural admin telemetry limits.');
        }

        setMetrics(metricsData.data);
        // Take strictly the first 5 records mapping recent active drops
        setRecentDonations(donationsData.data.slice(0, 5));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  if (loading) {
    return <div className="p-12 text-center text-surface-500 font-medium animate-pulse tracking-wide">Assembling Global Parameters...</div>;
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 text-red-600 rounded-xl border border-red-200 m-8 flex items-center gap-3 font-bold max-w-2xl mx-auto">
        <AlertCircle className="w-5 h-5 shrink-0" /> {error}
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-2 sm:p-4">
      {/* Superuser Heading Wrapper */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-surface-200 pb-5">
         <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-3 text-surface-900 tracking-tight">
              <LayoutDashboard className="w-8 h-8 text-primary-600 p-1.5 bg-primary-50 rounded-lg" />
              Platform Command Center
            </h1>
            <p className="text-surface-500 mt-2 max-w-3xl font-medium leading-relaxed">
              Global telemetry oversight mapping distinct active nodes, volume aggregation matrices, and system structural behaviors.
            </p>
         </div>
         <Badge variant="warning" className="px-4 py-2 shadow-sm font-bold tracking-wider uppercase text-xs flex items-center gap-2">
            Superuser Access
         </Badge>
      </div>

      {/* Dynamic Native KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
         {/* Total Registered Terminals */}
         <Card className="border border-surface-200 shadow-sm p-6 bg-gradient-to-br from-white to-indigo-50/30 overflow-hidden relative">
            <div className="absolute -right-4 -bottom-4 bg-indigo-50 p-6 rounded-full opacity-50 z-0">
               <Users className="w-16 h-16 text-indigo-200" />
            </div>
            <div className="relative z-10">
               <p className="text-surface-500 text-sm font-bold uppercase tracking-wider mb-2">Network Terminals</p>
               <h3 className="text-4xl font-extrabold text-surface-900 tracking-tighter">{metrics.totalUsers.toLocaleString()}</h3>
               <span className="mt-3 text-xs font-bold text-indigo-600 bg-indigo-100/60 inline-flex px-2 py-0.5 rounded">Active Global Users</span>
            </div>
         </Card>

         {/* Total Verified Deliveries */}
         <Card className="border border-surface-200 shadow-sm p-6 bg-gradient-to-br from-white to-teal-50/30 overflow-hidden relative">
            <div className="absolute -right-4 -bottom-4 bg-teal-50 p-6 rounded-full opacity-50 z-0">
               <CheckCircle2 className="w-16 h-16 text-teal-200" />
            </div>
            <div className="relative z-10">
               <p className="text-surface-500 text-sm font-bold uppercase tracking-wider mb-2">Payloads Verified</p>
               <h3 className="text-4xl font-extrabold text-surface-900 tracking-tighter">{metrics.completedDeliveries.toLocaleString()}</h3>
               <span className="mt-3 text-xs font-bold text-teal-700 bg-teal-100/60 inline-flex px-2 py-0.5 rounded">Completed Lifecycle Status</span>
            </div>
         </Card>

         {/* Extracted Gross Volume */}
         <Card className="border border-surface-200 shadow-sm p-6 bg-gradient-to-br from-white to-amber-50/30 overflow-hidden relative">
            <div className="absolute -right-4 -bottom-4 bg-amber-50 p-6 rounded-full opacity-50 z-0">
               <Package className="w-16 h-16 text-amber-200" />
            </div>
            <div className="relative z-10">
               <p className="text-surface-500 text-sm font-bold uppercase tracking-wider mb-2">Total Supply Output</p>
               <h3 className="text-4xl font-extrabold text-surface-900 tracking-tighter">{metrics.totalDonations.toLocaleString()}</h3>
               <span className="mt-3 text-xs font-bold text-amber-700 bg-amber-100/60 inline-flex px-2 py-0.5 rounded">Registered System Entities</span>
            </div>
         </Card>

         {/* Active Pipeline Status */}
         <Card className="border border-surface-200 shadow-sm p-6 bg-gradient-to-br from-white to-sky-50/30 overflow-hidden relative">
            <div className="absolute -right-4 -bottom-4 bg-sky-50 p-6 rounded-full opacity-50 z-0">
               <ActivityIndicator />
            </div>
            <div className="relative z-10">
               <p className="text-surface-500 text-sm font-bold uppercase tracking-wider mb-2">Pending Matrices</p>
               <h3 className="text-4xl font-extrabold text-surface-900 tracking-tighter">{metrics.activeDonations.toLocaleString()}</h3>
               <span className="mt-3 text-xs font-bold text-sky-700 bg-sky-100/60 inline-flex px-2 py-0.5 rounded">Awaiting NGO Lock</span>
            </div>
         </Card>
      </div>

      {/* Embedded Table Overlay */}
      <Card className="border border-surface-200 shadow-sm bg-white overflow-hidden p-0">
         <div className="px-6 py-5 border-b border-surface-100 flex justify-between items-center bg-surface-50/50">
            <h3 className="font-bold text-surface-900 flex items-center gap-2">
               <Clock className="w-4 h-4 text-surface-400" />
               Live Output Chronology
            </h3>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
               <thead>
                  <tr className="bg-surface-50/80 text-surface-500 text-xs uppercase tracking-wider font-bold border-b border-surface-200">
                     <th className="px-6 py-4">Origin Node Context</th>
                     <th className="px-6 py-4 w-1/4">Quantity Weight</th>
                     <th className="px-6 py-4 w-1/4">Operational Status</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-surface-100">
                  {recentDonations.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="px-6 py-8 text-center text-surface-400 font-medium">
                        No activity detected within pipeline structures.
                      </td>
                    </tr>
                  ) : (
                    recentDonations.map((d) => (
                      <tr key={d._id} className="hover:bg-surface-50/50 transition-colors">
                        <td className="px-6 py-4">
                           <div className="font-bold text-surface-900">{d.foodName}</div>
                           <div className="text-xs text-surface-500 mt-0.5">{d.providerID?.name || 'Unknown Node ID'} • {new Date(d.createdAt).toLocaleDateString()}</div>
                        </td>
                        <td className="px-6 py-4">
                           <span className="font-medium text-surface-700">{d.quantity}</span>
                        </td>
                        <td className="px-6 py-4">
                           {d.status === 'completed' && <Badge variant="success" className="px-2.5 shadow-none ring-1 ring-inset ring-success-200">Completed</Badge>}
                           {d.status === 'available' && <Badge variant="info" className="px-2.5 shadow-none ring-1 ring-inset ring-info-200">Processing</Badge>}
                           {d.status === 'reserved' && <Badge variant="warning" className="px-2.5 shadow-none ring-1 ring-inset ring-warning-200">Locked In-Transit</Badge>}
                        </td>
                      </tr>
                    ))
                  )}
               </tbody>
            </table>
         </div>
      </Card>
    </div>
  );
}

// Micro Animated Component
function ActivityIndicator() {
  return (
    <svg className="w-16 h-16 text-sky-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
    </svg>
  );
}