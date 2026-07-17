import { useState, useEffect } from 'react';
import { BrainCircuit, TrendingUp, AlertTriangle, Lightbulb, Map, Clock, CheckCircle2 } from 'lucide-react';
import Card from '../../../components/UI/Card';
import Badge from '../../../components/UI/Badge';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
);

export default function AIInsights() {
  const [demandNodes, setDemandNodes] = useState([]);
  const [wasteTips, setWasteTips] = useState([]);
  const [timelineCurve, setTimelineCurve] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAIModels();
  }, []);

  const fetchAIModels = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      // Execute synchronous Promise.all targeting all 3 discrete AI routing sequences
      const [demandRes, tipsRes, timesRes] = await Promise.all([
         fetch('/api/ai/predictions/demand', { headers }),
         fetch('/api/ai/tips/restaurant', { headers }),
         fetch('/api/ai/predictions/times', { headers })
      ]);

      const [demandData, tipsData, timesData] = await Promise.all([
         demandRes.json(), tipsRes.json(), timesRes.json()
      ]);

      if (!demandRes.ok || !tipsRes.ok || !timesRes.ok) {
        throw new Error("Target framework machine learning node sequence dropped.");
      }

      setDemandNodes(demandData.data);
      setWasteTips(tipsData.data.recommendations);

      // Map Chart.js explicit mappings
      if (timesData.data) {
        setTimelineCurve({
          labels: timesData.data.map(p => p.hour),
          datasets: [
            {
              fill: true,
              label: 'Predicted Matching Velocity',
              data: timesData.data.map(p => parseFloat(p.optimalScore) * 100),
              borderColor: 'rgb(139, 92, 246)', // Violet 500
              backgroundColor: 'rgba(139, 92, 246, 0.1)',
              tension: 0.4,
              pointRadius: 4,
              pointBackgroundColor: 'rgb(139, 92, 246)',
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

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `Velocity Score: ${context.parsed.y.toFixed(0)}%`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: { color: 'rgba(0, 0, 0, 0.05)' },
        ticks: { callback: (value) => `${value}%` }
      },
      x: {
        grid: { display: false }
      }
    }
  };

  if (loading) return (
     <div className="p-16 text-center text-indigo-500 font-bold tracking-wide flex items-center justify-center flex-col gap-4">
        <BrainCircuit className="w-12 h-12 animate-pulse text-indigo-600 drop-shadow-lg" /> 
        Compiling Cognitive Heuristics...
     </div>
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-2 sm:p-4 animate-fade-in-up">
      
      {/* Overview Headings */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-surface-200 pb-5">
         <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-3 text-surface-900 tracking-tight">
              <BrainCircuit className="w-8 h-8 text-indigo-600 p-1.5 bg-indigo-50 rounded-lg" />
              Intelligence Core
            </h1>
            <p className="text-surface-500 mt-2 max-w-3xl font-medium leading-relaxed">
              Predictive learning algorithms identifying temporal demand peaks and recommending strict supply parameter scaling.
            </p>
         </div>
         <Badge variant="primary" className="px-4 py-2 shadow-sm font-bold tracking-wider uppercase text-xs">
            Live Cognitive Inference
         </Badge>
      </div>

      {error && <div className="p-4 bg-red-50 text-red-600 text-sm font-bold rounded-xl border border-red-200">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         
         {/* Main Chart Pipeline (Left 2 columns) */}
         <div className="lg:col-span-2 space-y-6">
            <Card className="border border-surface-200 shadow-sm bg-white overflow-hidden p-0">
               <div className="px-6 py-5 border-b border-surface-100 flex justify-between items-center bg-surface-50/50">
                  <div>
                    <h3 className="font-extrabold text-surface-900 flex items-center gap-2">
                       <Clock className="w-5 h-5 text-indigo-500" /> Optimal Extraction Velocity
                    </h3>
                    <p className="text-xs font-semibold text-surface-500 mt-1 uppercase tracking-wider">Predictive daily timeline probability.</p>
                  </div>
                  <TrendingUp className="w-5 h-5 text-surface-300" />
               </div>
               <div className="p-6 h-[350px]">
                  {timelineCurve ? <Line data={timelineCurve} options={chartOptions} /> : <div className="h-full flex items-center justify-center text-surface-400 font-bold">Heuristic Initialization Failed.</div>}
               </div>
            </Card>

            {/* Waste Tips Render */}
            <Card className="border border-surface-200 shadow-sm bg-gradient-to-br from-white to-amber-50/20">
               <h3 className="font-extrabold text-surface-900 flex items-center gap-2 mb-5">
                  <Lightbulb className="w-5 h-5 text-amber-500" /> Operational Adjustments
               </h3>
               {wasteTips && wasteTips.length > 0 ? (
                  <div className="space-y-4">
                     {wasteTips.map((tip, idx) => (
                        <div key={idx} className="flex gap-4 items-start p-4 bg-amber-50/60 border border-amber-100/80 rounded-2xl">
                           <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                           <p className="text-sm font-semibold text-surface-800 leading-relaxed">{tip}</p>
                        </div>
                     ))}
                  </div>
               ) : (
                  <div className="flex gap-4 items-start p-4 bg-emerald-50/60 border border-emerald-100/80 rounded-2xl">
                     <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                     <p className="text-sm font-semibold text-surface-800 leading-relaxed">System parameters optimal. No historical structural anomalies detected across your active matrix supply chains.</p>
                  </div>
               )}
            </Card>
         </div>

         {/* Right Sidebar Demand Prediction */}
         <div className="lg:col-span-1 space-y-6">
            <Card className="border border-surface-200 shadow-sm bg-white overflow-hidden p-0 h-full flex flex-col">
               <div className="px-6 py-5 border-b border-surface-100 bg-surface-50/50">
                  <h3 className="font-extrabold text-surface-900 flex items-center gap-2">
                     <Map className="w-5 h-5 text-rose-500" /> Demand Hotspots
                  </h3>
                  <p className="text-xs font-semibold text-surface-500 mt-1 uppercase tracking-wider">Machine Learning Geofences</p>
               </div>
               
               <div className="p-6 flex-1 flex flex-col gap-4">
                  {demandNodes && demandNodes.length > 0 ? (
                     demandNodes.map((node, i) => (
                        <div key={i} className="group relative bg-surface-50 border border-surface-100 hover:border-rose-200 rounded-2xl p-5 transition-all overflow-hidden cursor-crosshair">
                           <div className="absolute top-0 right-0 p-3">
                              <span className="text-[10px] font-black tracking-widest uppercase text-surface-300 group-hover:text-rose-200 transition-colors">Target {i+1}</span>
                           </div>
                           
                           <div>
                              <Badge variant={node.demandLevel === 'Critical' ? 'danger' : node.demandLevel === 'High' ? 'warning' : 'primary'} className="mb-3 font-extrabold uppercase tracking-wide">
                                 {node.demandLevel} Zone
                              </Badge>
                           </div>
                           
                           <div className="space-y-1">
                              <p className="text-[10px] uppercase font-bold text-surface-400 tracking-wider">Geospatial Target</p>
                              <p className="text-sm font-semibold text-surface-800 font-mono">[{node.coordinates[0].toFixed(2)}, {node.coordinates[1].toFixed(2)}]</p>
                           </div>
                           
                           <div className="mt-4 pt-4 border-t border-surface-200 flex justify-between items-center">
                              <p className="text-[10px] uppercase font-bold text-surface-400 tracking-wider">Confidence Protocol</p>
                              <span className="text-sm font-extrabold text-rose-600">{(node.confidenceScore * 100).toFixed(0)}%</span>
                           </div>
                        </div>
                     ))
                  ) : (
                     <div className="h-full flex flex-col justify-center items-center text-center p-6 border-2 border-dashed border-surface-200 rounded-2xl">
                        <Map className="w-10 h-10 text-surface-300 mb-2" />
                        <p className="text-surface-500 font-bold text-sm">Insufficient Historical Node Parameters for Hotspot Identification.</p>
                     </div>
                  )}
               </div>
            </Card>
         </div>

      </div>
    </div>
  );
}
