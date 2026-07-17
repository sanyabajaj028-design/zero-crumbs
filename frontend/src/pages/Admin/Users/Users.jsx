import { useState, useEffect } from 'react';
import { Users, Search, Filter, ShieldBan, ShieldCheck, Mail, Phone, Calendar } from 'lucide-react';
import Card from '../../../components/UI/Card';
import Badge from '../../../components/UI/Badge';

export default function UsersAdministration() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [users, searchQuery, activeTab]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const res = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to sync users.');
      setUsers(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...users];
    
    // Role filter
    if (activeTab !== 'all') {
      result = result.filter(u => u.role === activeTab);
    }
    
    // Text search
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(u => 
        u.name.toLowerCase().includes(q) || 
        u.email.toLowerCase().includes(q)
      );
    }
    
    setFilteredUsers(result);
  };

  const toggleStatus = async (userId, currentStatus) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await res.json();
      
      if (res.ok && data.success) {
        // Mutate visually without reloading the array payload
        setUsers(users.map(u => u._id === userId ? { ...u, isActive: data.isActive } : u));
      }
    } catch (err) {
      console.error("Failed executing node mutation:", err);
    }
  };

  if (loading) return <div className="p-12 text-center text-surface-500 font-medium tracking-wide flex items-center justify-center flex-col gap-3"><Users className="w-8 h-8 animate-pulse text-indigo-500" /> Connecting to Global Identity Matrix...</div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-2 sm:p-4 animate-fade-in-up">
      {/* Overview Headings */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-surface-200 pb-5">
         <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-3 text-surface-900 tracking-tight">
              <Users className="w-8 h-8 text-indigo-600 p-1.5 bg-indigo-50 rounded-lg" />
              Global Access Matrix
            </h1>
            <p className="text-surface-500 mt-2 max-w-3xl font-medium leading-relaxed">
              Complete oversight protocols displaying authenticated platform elements and destructive operational boundaries.
            </p>
         </div>
      </div>

      {error ? (
         <div className="p-4 bg-red-50 text-red-600 text-sm font-bold rounded-xl border border-red-200">{error}</div>
      ) : (
         <Card className="border border-surface-200 shadow-sm bg-white overflow-hidden p-0">
           
           {/* Filtering Ribbon */}
           <div className="p-5 border-b border-surface-100 flex flex-col md:flex-row gap-4 justify-between items-center bg-surface-50">
             
             {/* Role Tabs */}
             <div className="flex gap-2 bg-surface-100/50 p-1.5 rounded-xl self-start md:self-auto overflow-x-auto max-w-full">
                {['all', 'restaurant', 'household', 'ngo', 'volunteer'].map(role => (
                   <button
                     key={role}
                     onClick={() => setActiveTab(role)}
                     className={`px-4 py-2 rounded-lg text-sm font-bold capitalize transition-all ${activeTab === role ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-surface-200' : 'text-surface-500 hover:text-surface-700 hover:bg-surface-200/50'}`}
                   >
                     {role}
                   </button>
                ))}
             </div>

             {/* Dynamic Search Injector */}
             <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-surface-400" />
                <input 
                  type="text" 
                  placeholder="Query identities or emails..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-surface-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-shadow"
                />
             </div>
           </div>

           {/* Core Matrix Renders */}
           <div className="overflow-x-auto min-h-[400px]">
             <table className="w-full text-left border-collapse">
               <thead>
                 <tr className="bg-surface-50/80 text-surface-500 text-xs uppercase tracking-wider font-extrabold border-b border-surface-200 select-none">
                   <th className="px-6 py-4">Terminal Identity</th>
                   <th className="px-6 py-4">Contact Vectors</th>
                   <th className="px-6 py-4">Assigned Role</th>
                   <th className="px-6 py-4">System Age</th>
                   <th className="px-6 py-4 text-right">Access Oversight</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-surface-100">
                 {filteredUsers.length === 0 ? (
                   <tr>
                     <td colSpan="5" className="px-6 py-12 text-center">
                        <Filter className="w-12 h-12 text-surface-300 mx-auto mb-3" />
                        <h3 className="text-surface-900 font-bold mb-1">No Entity Blocks Surfaced</h3>
                        <p className="text-surface-500 text-sm">Clear your query pipelines or try another structural role mapping.</p>
                     </td>
                   </tr>
                 ) : (
                   filteredUsers.map(user => (
                     <tr key={user._id} className="hover:bg-surface-50/50 transition-colors">
                       <td className="px-6 py-4">
                         <div className="flex items-center gap-3">
                           <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold uppercase ${user.isActive ? 'bg-indigo-500' : 'bg-surface-300'}`}>
                             {user.name.substring(0,2)}
                           </div>
                           <div>
                             <div className="font-bold text-surface-900 flex items-center gap-2">
                               {user.name} 
                               {!user.isActive && <span className="bg-red-100 text-red-600 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ml-1">Suspended</span>}
                             </div>
                             <div className="text-xs text-surface-500 mt-0.5 max-w-[150px] truncate">{user._id}</div>
                           </div>
                         </div>
                       </td>
                       <td className="px-6 py-4 space-y-1">
                         <div className="flex items-center gap-2 text-sm text-surface-600"><Mail className="w-3.5 h-3.5 text-surface-400" /> {user.email}</div>
                         <div className="flex items-center gap-2 text-sm text-surface-600"><Phone className="w-3.5 h-3.5 text-surface-400" /> {user.phone}</div>
                       </td>
                       <td className="px-6 py-4">
                         <Badge variant={user.role === 'admin' ? 'primary' : user.role === 'restaurant' ? 'warning' : user.role === 'household' ? 'info' : 'success'} className="capitalize border border-transparent shadow-sm">
                           {user.role}
                         </Badge>
                       </td>
                       <td className="px-6 py-4 text-sm text-surface-600 font-medium">
                         <div className="flex items-center gap-2">
                           <Calendar className="w-4 h-4 text-surface-400" />
                           {new Date(user.createdAt).toLocaleDateString()}
                         </div>
                       </td>
                       <td className="px-6 py-4 text-right">
                         {user.role !== 'admin' ? (
                           <button
                             onClick={() => toggleStatus(user._id, user.isActive)}
                             className={`inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg border transition-all ${user.isActive ? 'border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300' : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300'}`}
                           >
                             {user.isActive ? <><ShieldBan className="w-4 h-4" /> Suspend Auth</> : <><ShieldCheck className="w-4 h-4" /> Reactivate</>}
                           </button>
                         ) : (
                           <div className="text-xs font-bold text-surface-400 uppercase tracking-widest px-4 border border-transparent">
                             Immune
                           </div>
                         )}
                       </td>
                     </tr>
                   ))
                 )}
               </tbody>
             </table>
           </div>
         </Card>
      )}
    </div>
  );
}