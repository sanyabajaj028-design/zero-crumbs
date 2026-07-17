import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Utensils, TrendingDown, Leaf, ArrowRight, Clock, AlertCircle } from 'lucide-react';
import Card from '../../../components/UI/Card';
import Button from '../../../components/UI/Button';
import Badge from '../../../components/UI/Badge';

export default function RestaurantDashboard() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No authentication token found. Please log in.');

        const res = await fetch('/api/restaurant/donations', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to load donations');
        }

        setDonations(data.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDonations();
  }, []);

  // Compute metrics from fetched donations
  const totalDonations = donations.length;

  const mealsProvided = donations.reduce((acc, curr) => {
    // Extract numbers from "50 meals" or "10 kgs"
    const num = parseInt(curr.quantity.replace(/[^0-9]/g, '')) || 0;
    const isKg = curr.quantity.toLowerCase().includes('kg');
    // Assuming 1 kg roughly equals 2 meals for estimation purposes.
    return acc + (isKg ? num * 2 : num);
  }, 0);

  const co2Saved = mealsProvided * 2.5; // Example metric: 2.5kg CO2 saved per meal

  const stats = [
    { label: 'Total Donations', value: totalDonations.toString(), icon: <Utensils className="w-6 h-6 text-primary-500" /> },
    { label: 'Meals Provided (est.)', value: mealsProvided.toString(), icon: <TrendingDown className="w-6 h-6 text-blue-500" /> },
    { label: 'CO2 Saved (kg)', value: co2Saved.toFixed(1), icon: <Leaf className="w-6 h-6 text-emerald-600" /> },
  ];

  const recentDonations = donations.slice(0, 3);

  const getTimeAgo = (dateStr) => {
    const diff = Math.floor((new Date() - new Date(dateStr)) / 1000 / 60);
    if (diff < 60) return `${diff} mins ago`;
    const hours = Math.floor(diff / 60);
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    return `${days} days ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-surface-500 animate-pulse font-medium">
        Loading analytics...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Restaurant Dashboard</h1>
          <p className="text-surface-500 text-sm mt-1">Track your impact and manage surplus food donations.</p>
        </div>
        <Link to="/restaurant/upload-food">
          <Button className="gap-2 shadow-sm">
            <PlusCircle className="w-5 h-5" />
            Upload Surplus Food
          </Button>
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-sm flex items-center gap-2">
           <AlertCircle className="w-5 h-5" />
           {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <Card key={idx} className="flex items-center gap-4 group hover:border-primary-200 transition-colors">
            <div className="w-12 h-12 rounded-lg bg-surface-50 flex items-center justify-center group-hover:scale-110 transition-transform">
              {stat.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-surface-500">{stat.label}</p>
              <h3 className="text-2xl font-bold text-surface-900">{stat.value}</h3>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Donations List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-surface-900">Recent Donations</h2>
            <Link to="/restaurant/my-donations" className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <Card className="overflow-hidden" padding="p-0">
            {recentDonations.length > 0 ? (
              <ul className="divide-y divide-surface-100">
                {recentDonations.map((item) => (
                  <li key={item._id} className="p-4 sm:p-5 hover:bg-surface-50 transition-colors flex items-center justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-surface-100 flex items-center justify-center text-surface-500 flex-shrink-0">
                        <Utensils className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-surface-900">{item.foodName}</p>
                        <div className="flex items-center gap-3 mt-1 text-sm text-surface-500">
                          <span>{item.quantity}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{getTimeAgo(item.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                    <Badge variant={item.status === 'completed' ? 'success' : item.status === 'available' ? 'info' : 'warning'}>
                      {item.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
               <div className="p-8 text-center text-surface-500 text-sm">
                 <p>No donations recorded yet.</p>
                 <Link to="/restaurant/upload-food" className="text-primary-600 hover:underline mt-2 inline-block">Upload your first surplus food item.</Link>
               </div>
            )}
          </Card>
        </div>

        {/* Action / Analytics Mini Card */}
        <div className="space-y-4">
           <h2 className="text-lg font-bold text-surface-900">Waste Analytics</h2>
           <Card className="flex flex-col items-center justify-center text-center p-8 bg-gradient-to-br from-primary-50 to-white">
              <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center mb-4">
                 <PieChartIcon className="w-8 h-8 text-primary-600" />
              </div>
              <h3 className="text-lg font-bold text-surface-900">Optimize Prep</h3>
              <p className="text-sm text-surface-600 mt-2 mb-6">Track your environmental impact and reduce organic waste systematically.</p>
              <Link to="/restaurant/waste-analytics" className="w-full">
                <Button variant="outline" className="w-full bg-white">View Full Report</Button>
              </Link>
           </Card>
        </div>
      </div>
    </div>
  );
}

function PieChartIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>
    </svg>
  );
}