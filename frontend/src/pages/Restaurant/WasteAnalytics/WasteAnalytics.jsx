import { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Activity, Leaf, PackageSearch, Lightbulb, CheckCircle2, AlertTriangle, Layers } from 'lucide-react';
import Card from '../../../components/UI/Card';
import Badge from '../../../components/UI/Badge';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function WasteAnalytics() {
  const [stats, setStats] = useState({
    totalDonations: 0,
    activeListings: 0,
    completedDeliveries: 0,
    totalMealsProvided: 0,
    totalFoodSavedKgs: 0,
    donationFrequency: "Low"
  });
  
  const [chartDataState, setChartDataState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLocalizedAnalytics = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        
        const res = await fetch('/api/analytics/restaurant', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        
        if (!res.ok || !data.success) {
           throw new Error(data.error || 'Failed to sync API datasets.');
        }

        setStats(data.stats);
        
        if (data.weeklyChart) {
           setChartDataState({
             labels: data.weeklyChart.labels,
             datasets: [
               {
                 label: data.weeklyChart.datasets[0].label,
                 data: data.weeklyChart.datasets[0].data,
                 backgroundColor: 'rgba(14, 165, 233, 0.85)', // Sky 500
                 hoverBackgroundColor: 'rgba(2, 132, 199, 1)', // Sky 600
                 borderRadius: 6,
                 borderSkipped: false,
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

    fetchLocalizedAnalytics();
  }, []);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0F172A',
        titleFont: { size: 14, family: "'Inter', sans-serif" },
        bodyFont: { size: 14, family: "'Inter', sans-serif", weight: 'bold' },
        padding: 12,
        cornerRadius: 8,
        displayColors: false,
      }
    },
    scales: {
       x: { grid: { display: false, drawBorder: false }, ticks: { font: { family: "'Inter', sans-serif" }, color: '#64748B' } },
       y: { border: { display: false }, grid: { color: '#F8FAFC', tickLength: 0 }, ticks: { stepSize: 10, font: { family: "'Inter', sans-serif" }, color: '#94A3B8' } }
    }
  };

  if (loading) return <div className="p-12 text-center text-surface-500 font-medium tracking-wide flex items-center justify-center flex-col gap-3"><Activity className="w-8 h-8 animate-spin text-primary-500" /> Computing waste models...</div>;

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-2 sm:p-4">
      {/* Overview Headings */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
         <div>
            <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-3 text-surface-900 tracking-tight">
              <Leaf className="w-8 h-8 text-sky-600 p-1.5 bg-sky-50 rounded-lg" />
              Restaurant Insights
            </h1>
            <p className="text-surface-500 mt-1 max-w-2xl font-medium">Detailed tracking of your individual surplus pipeline.</p>
         </div>
         {stats.donationFrequency === 'High' && (
           <Badge variant="success" className="px-3 py-1.5 shadow-sm hidden sm:inline-flex items-center gap-1.5 text-sm uppercase font-bold tracking-wider">
             <CheckCircle2 className="w-4 h-4" /> High Output
           </Badge>
         )}
      </div>

      {error ? (
         <div className="p-4 bg-red-50 text-red-600 text-sm font-bold rounded-xl border border-red-200">{error}</div>
      ) : (
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Primary Analysis - Main Panel (2 Cols) */}
            <div className="lg:col-span-2 space-y-6">
                
                {/* Micro KPIs */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                   <div className="p-5 bg-white border border-surface-200 shadow-sm rounded-2xl flex flex-col justify-center relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-teal-50 to-transparent -z-10 rounded-bl-full"></div>
                      <p className="text-surface-500 text-[11px] uppercase font-bold tracking-widest mb-1.5">Total Listings</p>
                      <h4 className="text-3xl font-extrabold text-surface-900">{stats.totalDonations}</h4>
                   </div>
                   <div className="p-5 bg-white border border-surface-200 shadow-sm rounded-2xl flex flex-col justify-center">
                      <p className="text-surface-500 text-[11px] uppercase font-bold tracking-widest mb-1.5">Completed</p>
                      <h4 className="text-3xl font-extrabold text-teal-600">{stats.completedDeliveries}</h4>
                   </div>
                   <div className="p-5 bg-white border border-surface-200 shadow-sm rounded-2xl flex flex-col justify-center">
                      <p className="text-surface-500 text-[11px] uppercase font-bold tracking-widest mb-1.5">Kgs Diverted</p>
                      <h4 className="text-3xl font-extrabold text-surface-900">{stats.totalFoodSavedKgs}</h4>
                   </div>
                   <div className="p-5 bg-white border border-surface-200 shadow-sm rounded-2xl flex flex-col justify-center">
                      <p className="text-surface-500 text-[11px] uppercase font-bold tracking-widest mb-1.5">Meals Provided</p>
                      <h4 className="text-3xl font-extrabold text-orange-600">{stats.totalMealsProvided}</h4>
                   </div>
                </div>

                {/* Algorithmic Weekly Trend Chart */}
                <Card className="border border-surface-200 shadow-sm p-6 sm:p-8 bg-white overflow-hidden">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                       <h2 className="text-lg font-bold text-surface-900">7-Day Waste Trace</h2>
                       <p className="text-surface-500 text-sm font-medium">Daily surplus outputs converted to operational units.</p>
                    </div>
                  </div>

                  {chartDataState ? (
                    <div className="h-[300px] sm:h-[350px] w-full mt-4">
                       <Bar data={chartDataState} options={chartOptions} />
                    </div>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-surface-400 font-medium">Awaiting output logs...</div>
                  )}
                </Card>
            </div>

            {/* Sidebar Advisory Metrics - (1 Col) */}
            <div className="space-y-6">
                
                {/* AI Reduction Advisory Block */}
                <Card className="border border-sky-100 shadow-sm p-6 bg-gradient-to-br from-white to-sky-50 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-sky-200 opacity-20 transform rotate-45 translate-x-12 -translate-y-8"></div>
                  <h3 className="font-bold flex items-center gap-2 text-sky-800 mb-4 tracking-tight">
                    <Lightbulb className="w-5 h-5 text-sky-600" /> Smart Suggestions
                  </h3>

                  <div className="space-y-3">
                     {stats.donationFrequency === 'Low' && (
                        <div className="flex items-start gap-3 bg-white/70 p-3 rounded-xl border border-sky-100">
                          <AlertTriangle className="w-4 h-4 text-orange-500 mt-0.5" />
                          <p className="text-[13px] text-surface-700 font-medium leading-relaxed">
                             We detected prolonged inactivity blocks. Batch uploading smaller surplus trays before 2 PM statistically increases matches by 40%.
                          </p>
                        </div>
                     )}

                     {stats.activeListings > 0 && (
                        <div className="flex items-start gap-3 bg-white/70 p-3 rounded-xl border border-sky-100">
                          <PackageSearch className="w-4 h-4 text-sky-600 mt-0.5" />
                          <p className="text-[13px] text-surface-700 font-medium leading-relaxed">
                             You currently have <strong className="text-sky-700 bg-sky-100 px-1 rounded">{stats.activeListings} active</strong> listings buffering. Ensure packaging directions are documented cleanly in the notes view. 
                          </p>
                        </div>
                     )}

                     <div className="flex items-start gap-3 bg-white/70 p-3 rounded-xl border border-sky-100">
                       <Layers className="w-4 h-4 text-emerald-600 mt-0.5" />
                       <p className="text-[13px] text-surface-700 font-medium leading-relaxed">
                          Your historical profile reflects a massive {stats.totalFoodSavedKgs}kgs preserved. Try uploading highly perishable inventory strictly within a 4-hour countdown block for NGOs.
                       </p>
                     </div>
                  </div>
                </Card>

            </div>

         </div>
      )}
    </div>
  );
}