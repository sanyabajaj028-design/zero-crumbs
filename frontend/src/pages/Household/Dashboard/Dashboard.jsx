import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../../components/UI/Card';
import { Heart, Package, ShieldCheck, ArrowRight, Utensils } from 'lucide-react';

export default function HouseholdDashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    setUser(userData);
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-8 sm:p-10 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">Hello, {user?.name?.split(' ')[0] || 'Friend'}! 👋</h1>
            <p className="text-emerald-50 text-lg max-w-xl">Every meal you share brings hope to someone's table. Ready to make a difference today?</p>
          </div>
          <Link 
            to="/household/donate-food" 
            className="group flex items-center justify-center gap-2 bg-white text-emerald-700 px-6 py-4 rounded-xl font-bold text-lg hover:bg-emerald-50 transition-all shadow-md hover:shadow-xl hover:-translate-y-1 w-full sm:w-auto"
          >
            <Heart className="w-6 h-6 fill-emerald-500 text-emerald-500 group-hover:scale-110 transition-transform" />
            Donate Food Now
          </Link>
        </div>
      </div>

      {/* Safety Tips Banner */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex flex-col sm:flex-row gap-4 text-blue-800 shadow-sm items-start sm:items-center">
        <ShieldCheck className="w-10 h-10 text-blue-500 flex-shrink-0" />
        <div>
          <h3 className="font-bold text-blue-900 mb-1 text-lg">Safety First: Quick Checklist</h3>
          <p className="text-blue-700">Ensure food is fresh, safely packaged in clean containers, and cooked within the last 24 hours. A volunteer will safely transport it!</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Impact Counter */}
        <div className="md:col-span-1 space-y-6">
          <Card className="p-8 text-center shadow-sm border-surface-200 border">
            <div className="w-20 h-20 mx-auto bg-orange-100 rounded-full flex items-center justify-center text-orange-500 mb-5 shadow-inner border border-orange-200">
              <Utensils className="w-10 h-10 drop-shadow-sm" />
            </div>
            <h2 className="text-5xl font-black text-surface-900 mb-2">0</h2>
            <p className="text-surface-500 font-bold text-lg uppercase tracking-wider">Meals Donated</p>
            <div className="mt-6 pt-5 border-t border-surface-100 text-sm font-medium text-surface-400">
              You're just getting started!
            </div>
          </Card>

          <Card className="p-6 text-center shadow-sm border-surface-200 border">
             <div className="w-12 h-12 mx-auto bg-emerald-100 rounded-full flex items-center justify-center text-emerald-500 mb-3 border border-emerald-200">
               <Package className="w-6 h-6" />
             </div>
             <h2 className="text-3xl font-bold text-surface-900 mb-1">0 Pickups</h2>
             <p className="text-surface-500 font-medium text-sm">Total Deliveries Completed</p>
          </Card>
        </div>

        {/* My Donations Summary */}
        <div className="md:col-span-2">
          <Card className="h-full shadow-sm border-surface-200 border flex flex-col">
            <div className="p-6 border-b border-surface-100 flex justify-between items-center bg-surface-50 rounded-t-2xl">
              <div>
                <h2 className="text-xl font-bold text-surface-900">Recent Donations</h2>
                <p className="text-sm text-surface-500 font-medium">Track your ongoing and past food shares.</p>
              </div>
              <Link to="/household/my-donations" className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors">
                View All <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="flex-1 p-8 flex flex-col items-center justify-center text-center bg-white rounded-b-2xl">
               <div className="w-24 h-24 bg-surface-50 rounded-full flex items-center justify-center text-surface-300 mb-5 border border-surface-100 shadow-inner">
                  <Heart className="w-10 h-10" />
               </div>
               <h3 className="text-xl font-bold text-surface-900 mb-2">No donations yet</h3>
               <p className="text-surface-500 max-w-sm mb-8 leading-relaxed">
                 Your act of kindness can securely feed a family tonight. Tap the donate button to list your first meal!
               </p>
               <Link 
                 to="/household/donate-food" 
                 className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-6 py-3 rounded-xl font-bold hover:bg-emerald-100 transition-colors border border-emerald-200"
               >
                 Start Donating
               </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
