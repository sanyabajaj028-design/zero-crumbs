import { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Heart, Leaf, CloudDrizzle, TrendingUp, Users } from 'lucide-react';
import Card from '../../../components/UI/Card';

// Safely register Chart.js modules
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function ImpactDashboard() {
  const [stats, setStats] = useState({
    totalMealsSaved: 0,
    totalFoodWasteKgs: 0,
    totalCO2Impact: "0.0"
  });
  const [communityStats, setCommunityStats] = useState({
    mealsDonatedByHouseholds: 0,
    totalHouseholdsContributing: 0,
    communityParticipationScore: 0
  });
  
  const [chartDataState, setChartDataState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchImpactAnalytics = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        
        const [res, comRes] = await Promise.all([
          fetch('/api/analytics/impact', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/analytics/community', { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        const data = await res.json();
        const comData = await comRes.json();
        
        if (!res.ok || !data.success) throw new Error(data.error || 'Failed to sync API datasets.');
        
        setStats(data.stats);
        if (comRes.ok && comData.success) {
           setCommunityStats(comData.stats);
        }
        
        // Map Chart.js configuration
        if (data.weeklyChart) {
           setChartDataState({
             labels: data.weeklyChart.labels,
             datasets: [
               {
                 label: data.weeklyChart.datasets[0].label,
                 data: data.weeklyChart.datasets[0].data,
                 borderColor: '#10b981', // Tailwind Emerald-500
                 backgroundColor: 'rgba(16, 185, 129, 0.15)', // Light Emerald fill
                 tension: 0.4,
                 fill: true,
                 pointBackgroundColor: '#ffffff',
                 pointBorderColor: '#059669', // Tailwind Emerald-600
                 pointHoverBackgroundColor: '#059669',
                 pointHoverBorderColor: '#ffffff',
                 pointRadius: 5,
                 pointHoverRadius: 7,
                 pointBorderWidth: 2,
               }
             ]
           });
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchImpactAnalytics();
  }, []);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1E293B',
        titleFont: { size: 14, family: "'Inter', sans-serif" },
        bodyFont: { size: 14, family: "'Inter', sans-serif", weight: 'bold' },
        padding: 12,
        cornerRadius: 8,
        displayColors: false,
      }
    },
    scales: {
       x: {
         grid: { display: false, drawBorder: false },
         ticks: { font: { family: "'Inter', sans-serif" }, color: '#64748B' }
       },
       y: {
         border: { display: false },
         grid: { color: '#F1F5F9', tickLength: 0 },
         ticks: { 
           font: { family: "'Inter', sans-serif" }, 
           color: '#94A3B8',
           maxTicksLimit: 6,
           callback: (value) => value > 1000 ? `${(value/1000).toFixed(1)}k` : value
         }
       }
    },
    interaction: { mode: 'index', intersect: false }
  };

  if (loading) {
     return <div className="p-12 text-center text-surface-500 font-medium">Crunching environmental matrices...</div>;
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-2 sm:p-4">
      {/* Header Pipeline */}
      <div>
         <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-3 text-surface-900 tracking-tight">
            <TrendingUp className="w-8 h-8 text-primary-600 p-1.5 bg-primary-50 rounded-lg" />
            Global Impact Trajectory
         </h1>
         <p className="text-surface-500 mt-1 max-w-2xl font-medium">
            Real-time measurements mapping exactly how many meals Zero Crumbs has successfully diverted from the landfill ecosystem.
         </p>
         {error && <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm font-bold rounded-xl">{error}</div>}
      </div>

      {/* Primary Ecosystem KPIs Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <Card className="border border-surface-200 shadow-sm p-6 bg-gradient-to-br from-white to-surface-50">
           <div className="flex justify-between items-start">
             <div>
               <p className="text-surface-500 text-sm font-bold uppercase tracking-wider mb-1">Total Meals Secured</p>
               <h3 className="text-4xl font-extrabold text-surface-900 tracking-tighter">
                  {stats.totalMealsSaved.toLocaleString()}
               </h3>
             </div>
             <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center shrink-0">
               <Heart className="w-6 h-6" />
             </div>
           </div>
           <div className="mt-4 text-xs font-bold text-orange-600 bg-orange-100/50 inline-flex items-center gap-1 px-2.5 py-1 rounded-full">
              Community fed successfully
           </div>
        </Card>

        <Card className="border border-surface-200 shadow-sm p-6 bg-gradient-to-br from-white to-surface-50">
           <div className="flex justify-between items-start">
             <div>
               <p className="text-surface-500 text-sm font-bold uppercase tracking-wider mb-1">Food Waste Prevented</p>
               <h3 className="text-4xl font-extrabold text-surface-900 tracking-tighter">
                  {stats.totalFoodWasteKgs.toLocaleString()} <span className="text-lg text-surface-400 font-bold ml-1">kg</span>
               </h3>
             </div>
             <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
               <Leaf className="w-6 h-6" />
             </div>
           </div>
           <div className="mt-4 text-xs font-bold text-emerald-700 bg-emerald-100/50 inline-flex items-center gap-1 px-2.5 py-1 rounded-full">
              Diverted from landfills
           </div>
        </Card>

        <Card className="border border-surface-200 shadow-sm p-6 bg-gradient-to-br from-white to-surface-50">
           <div className="flex justify-between items-start">
             <div>
               <p className="text-surface-500 text-sm font-bold uppercase tracking-wider mb-1">Est. CO₂ Gas Reduced</p>
               <h3 className="text-4xl font-extrabold text-surface-900 tracking-tighter">
                  {Number(stats.totalCO2Impact).toLocaleString(undefined, { maximumFractionDigits: 1 })} <span className="text-lg text-surface-400 font-bold ml-1">kg</span>
               </h3>
             </div>
             <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
               <CloudDrizzle className="w-6 h-6" />
             </div>
           </div>
           <div className="mt-4 text-xs font-bold text-blue-700 bg-blue-100/50 inline-flex items-center gap-1 px-2.5 py-1 rounded-full">
              Clean atmosphere protected
           </div>
        </Card>
      </div>

      {/* Community / Household Matrix */}
      <div>
         <h2 className="text-xl font-bold flex items-center gap-2 text-surface-900 tracking-tight mt-10 mb-4">
            <Users className="w-6 h-6 text-primary-600" />
            Citizen-Driven Micro-Impact Model
         </h2>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <Card className="border border-surface-200 shadow-sm p-6 bg-white overflow-hidden relative">
               <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-blue-100 rounded-full blur-xl opacity-50 z-0"></div>
               <div className="relative z-10 flex flex-col justify-between h-full">
                  <div>
                    <h3 className="text-3xl font-black text-blue-600 tracking-tighter mb-1">{communityStats.totalHouseholdsContributing.toLocaleString()}</h3>
                    <p className="text-surface-600 font-bold uppercase text-xs tracking-wider">Active Households</p>
                  </div>
                  <div className="mt-6 text-xs text-surface-500 font-medium border-t border-surface-100 pt-3">Families actively rescuing extreme small-batch surpluses.</div>
               </div>
            </Card>

            <Card className="border border-surface-200 shadow-sm p-6 bg-white overflow-hidden relative">
               <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-primary-100 rounded-full blur-xl opacity-50 z-0"></div>
               <div className="relative z-10 flex flex-col justify-between h-full">
                  <div>
                    <h3 className="text-3xl font-black text-primary-600 tracking-tighter mb-1">{communityStats.mealsDonatedByHouseholds.toLocaleString()}</h3>
                    <p className="text-surface-600 font-bold uppercase text-xs tracking-wider">Home Cooked Portions</p>
                  </div>
                  <div className="mt-6 text-xs text-surface-500 font-medium border-t border-surface-100 pt-3">Number of individual plates filled directly from neighborhood kitchens.</div>
               </div>
            </Card>

            <Card className="border border-surface-200 shadow-sm p-6 bg-surface-900 overflow-hidden relative group">
               <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-emerald-500 rounded-full blur-2xl opacity-30 z-0 group-hover:scale-150 transition-transform duration-500"></div>
               <div className="relative z-10 flex flex-col justify-between h-full">
                  <div>
                    <h3 className="text-3xl font-black text-white tracking-tighter mb-1">{communityStats.communityParticipationScore.toLocaleString()}<span className="text-lg text-emerald-400 font-bold ml-1">pts</span></h3>
                    <p className="text-surface-400 font-bold uppercase text-xs tracking-wider">Algorithmic Health Score</p>
                  </div>
                  <div className="mt-6 text-xs text-surface-400 font-medium border-t border-surface-800 pt-3">Dynamic rating of neighborhood engagement scaling.</div>
               </div>
            </Card>
         </div>
      </div>

      {/* Algorithmic Weekly Trend Chart */}
      <Card className="border border-surface-200 shadow-sm p-6 sm:p-8 bg-white overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <div>
             <h2 className="text-lg font-bold text-surface-900">7-Day Trajectory</h2>
             <p className="text-surface-500 text-sm font-medium">Platform throughput modeling recent network activity.</p>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-sm font-bold text-surface-600 bg-surface-50 px-3 py-1.5 rounded-xl border border-surface-100">
             <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-primary-500"></div> Recovery Rate</div>
          </div>
        </div>

        {chartDataState ? (
          <div className="h-[350px] sm:h-[450px] w-full mt-4">
             <Line data={chartDataState} options={chartOptions} />
          </div>
        ) : (
          <div className="h-[350px] flex items-center justify-center text-surface-400 font-medium border-2 border-dashed border-surface-200 rounded-xl">
            Awaiting chronological datapoints...
          </div>
        )}
      </Card>
    </div>
  );
}