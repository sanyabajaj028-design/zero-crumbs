import { useState, useEffect } from 'react';
import { Package, Trash2, Clock, Search, MapPin, CheckCircle2, User } from 'lucide-react';
import Card from '../../../components/UI/Card';
import Badge from '../../../components/UI/Badge';

export default function AdminDonations() {
  const [donations, setDonations] = useState([]);
  const [filteredDonations, setFilteredDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchGlobalDonations();
  }, []);

  useEffect(() => {
    applySearchFilter();
  }, [donations, searchQuery]);

  const fetchGlobalDonations = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const res = await fetch('/api/admin/donations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to sync donation pipeline.');
      setDonations(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const applySearchFilter = () => {
    if (searchQuery.trim() === '') {
      setFilteredDonations(donations);
      return;
    }
    const q = searchQuery.toLowerCase();
    const result = donations.filter(d => 
      d.foodName.toLowerCase().includes(q) || 
      (d.providerID && d.providerID.name && d.providerID.name.toLowerCase().includes(q)) ||
      (d.status && d.status.toLowerCase().includes(q))
    );
    setFilteredDonations(result);
  };

  const handleDeleteDonation = async (id, foodName) => {
    if (!window.confirm(`Destructive Access: Are you absolutely sure you want to completely erase '${foodName}' from the Global Database Matrix? This severs all attached historical logic forever.`)) {
       return;
    }
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/donations/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (res.ok && data.success) {
        // Native React drop vs network reload
        setDonations(donations.filter(d => d._id !== id));
      } else {
        throw new Error(data.error || 'Failed to drop structural node.');
      }
    } catch (err) {
      alert("System Action Refused: " + err.message);
    }
  };

  const PipelineTimeline = ({ status }) => {
     const nodes = [
       { id: 'available', title: 'Awaiting Lock', active: status === 'available' || status === 'reserved' || status === 'completed' },
       { id: 'reserved', title: 'In-Transit', active: status === 'reserved' || status === 'completed' },
       { id: 'completed', title: 'Verified Done', active: status === 'completed' }
     ];

     return (
       <div className="flex items-center gap-2 mt-2">
         {nodes.map((n, i) => (
            <div key={n.id} className="flex flex-col flex-1 relative">
               <div className={`h-1.5 w-full rounded-full transition-colors ${n.active ? 'bg-indigo-500' : 'bg-surface-200'}`}></div>
               <span className={`text-[10px] uppercase font-bold tracking-wider mt-1 ${n.active ? 'text-indigo-700' : 'text-surface-400'}`}>{n.title}</span>
               {i < 2 && <div className="absolute top-0.5 right-0 translate-x-1/2 -mt-0.5 h-1.5 w-1.5 rounded-full bg-white hidden sm:block"></div>}
            </div>
         ))}
       </div>
     );
  };

  if (loading) return <div className="p-12 text-center text-surface-500 font-medium tracking-wide flex items-center justify-center flex-col gap-3"><Package className="w-8 h-8 animate-pulse text-indigo-500" /> Connecting to Global Supply Matrix...</div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-2 sm:p-4 animate-fade-in-up">
      {/* Overview Headings */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-surface-200 pb-5">
         <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-3 text-surface-900 tracking-tight">
              <Package className="w-8 h-8 text-indigo-600 p-1.5 bg-indigo-50 rounded-lg" />
              Global Donation Pipeline
            </h1>
            <p className="text-surface-500 mt-2 max-w-3xl font-medium leading-relaxed">
              Real-time oversight of all macro operational cycles across the entire authenticated ecosystem bounds.
            </p>
         </div>
      </div>

      {error ? (
         <div className="p-4 bg-red-50 text-red-600 text-sm font-bold rounded-xl border border-red-200">{error}</div>
      ) : (
         <Card className="border border-surface-200 shadow-sm bg-white overflow-hidden p-0">
           
           {/* Navigation Search */}
           <div className="p-5 border-b border-surface-100 bg-surface-50/50">
             <div className="relative w-full md:max-w-md">
                <Search className="absolute left-4 top-3 w-4 h-4 text-surface-400" />
                <input 
                  type="text" 
                  placeholder="Scraping food matrices, node statuses, or providers..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 border border-surface-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow shadow-sm"
                />
             </div>
           </div>

           {/* Core Matrix Renders */}
           <div className="p-5">
             <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
               {filteredDonations.length === 0 ? (
                  <div className="col-span-full py-16 text-center text-surface-400 font-bold border-2 border-dashed border-surface-200 rounded-2xl">
                     <Package className="w-12 h-12 mx-auto mb-3 text-surface-300" />
                     No Active Pipelines Resolved Mapping Constraints.
                  </div>
               ) : (
                  filteredDonations.map(donation => (
                    <div key={donation._id} className="group flex flex-col justify-between border border-surface-200 hover:border-indigo-300 bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-all">
                       <div>
                          {/* Upper Header mapping Node Source */}
                          <div className="flex justify-between items-start mb-3">
                             <div className="flex items-start gap-3">
                               <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center shrink-0 border border-orange-200">
                                 <span className="text-xl">🍲</span>
                               </div>
                               <div>
                                 <h3 className="font-extrabold text-lg text-surface-900 tracking-tight leading-tight">{donation.foodName}</h3>
                                 <p className="text-sm font-medium text-surface-500 mt-1">{donation.quantity}</p>
                               </div>
                             </div>
                             
                             <Badge variant={donation.status === 'completed' ? 'success' : donation.status === 'reserved' ? 'warning' : 'info'} className="capitalize shadow-sm">
                               {donation.status}
                             </Badge>
                          </div>
                          
                          {/* Metadata Node Structuring */}
                          <div className="grid grid-cols-2 gap-y-3 gap-x-2 mt-5 bg-surface-50/50 p-4 rounded-xl border border-surface-100">
                             <div className="col-span-2 sm:col-span-1 space-y-1">
                                <p className="text-[10px] font-bold text-surface-400 uppercase tracking-widest">Provider Node ID</p>
                                <p className="text-sm font-medium text-surface-800 flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-surface-400" /> {donation.providerID?.name || 'Unknown Reference'}</p>
                             </div>
                             <div className="col-span-2 sm:col-span-1 space-y-1">
                                <p className="text-[10px] font-bold text-surface-400 uppercase tracking-widest">Expiration Bound</p>
                                <p className="text-sm font-medium text-surface-800 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-red-400" /> {new Date(donation.expiryTime).toLocaleString()}</p>
                             </div>
                             <div className="col-span-2 space-y-1">
                                <p className="text-[10px] font-bold text-surface-400 uppercase tracking-widest">Geolocation Matrix</p>
                                <p className="text-sm font-medium text-surface-800 flex items-center gap-1.5 truncate"><MapPin className="w-3.5 h-3.5 text-indigo-400" /> {donation.pickupLocation?.address || 'Geolocation Mapping Deferred'}</p>
                             </div>
                          </div>
                          
                          {/* Chronology Timeline Wrapper */}
                          <div className="mt-5">
                             <p className="text-[10px] font-bold text-surface-400 uppercase tracking-widest mb-1.5">Operational Lifecycle Pipeline</p>
                             <PipelineTimeline status={donation.status} />
                          </div>
                       </div>
                       
                       {/* Contextual System Administration Options */}
                       <div className="mt-6 pt-4 border-t border-surface-100 flex justify-between items-center text-sm">
                          <span className="text-xs font-bold text-surface-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Database Hash Confirmed
                          </span>
                          <button 
                            onClick={() => handleDeleteDonation(donation._id, donation.foodName)}
                            className="flex items-center gap-1.5 px-3 py-1.5 font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors cursor-pointer"
                          >
                             <Trash2 className="w-4 h-4" /> Drop Node Forever
                          </button>
                       </div>
                    </div>
                  ))
               )}
             </div>
           </div>
         </Card>
      )}
    </div>
  );
}