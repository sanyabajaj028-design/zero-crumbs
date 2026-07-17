import { useState, useEffect } from 'react';
import { Map, Navigation, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import Card from '../../../components/UI/Card';
import Button from '../../../components/UI/Button';
import Badge from '../../../components/UI/Badge';
import { useNavigate } from 'react-router-dom';

export default function VolunteerDashboard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPickups();
  }, []);

  const fetchPickups = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) throw new Error("Authentication JWT is missing. Please log in.");

      const res = await fetch(`/api/pickups`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to sync Volunteer Network');
      setRequests(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (id, foodId) => {
    // 1. Mark as loading locally
    setRequests(reqs => reqs.map(r => r._id === id ? { ...r, uiState: 'completing' } : r));

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/pickups/${foodId}/complete`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (!res.ok || !data.success) throw new Error(data.error);
      
      alert("Incredible work! Delivery completed and Network notified.");
      fetchPickups(); // Wipe clean and refresh pipeline
    } catch (err) {
       alert(`Completion Error: ${err.message}`);
       fetchPickups();
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-16 space-y-4">
        <Navigation className="w-12 h-12 text-primary-500 animate-bounce" />
        <p className="text-surface-500 font-medium">Booting Fleet Tracking Nodes...</p>
      </div>
    );
  }

  // Find the exact active job (pending or accepted means it's in transit for volunteers usually!) 
  // Wait, if it's 'completed', we ignore it.
  const activeNav = requests.find(r => r.status !== 'completed' && r.status !== 'cancelled');

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Volunteer Fleet Hub</h1>
          <p className="text-surface-500 text-sm mt-1">Review your accepted transport routes and manage active logistics.</p>
        </div>
      </div>

      {error && (
        <Card className="bg-red-50 border-red-200 text-red-700 p-4 flex items-center gap-2 font-bold shadow-sm">
           <AlertCircle className="w-5 h-5" />
           {error}
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Quick Start Module */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-surface-900">New Fleet Requests</h2>
            <Badge variant="danger" className="animate-pulse flex gap-1"><Clock className="w-3 h-3"/> Global Feed</Badge>
          </div>
          
          <Card className="text-center py-10 bg-gradient-to-br from-surface-50 to-primary-50 shadow-sm border border-primary-100 flex flex-col justify-center items-center">
            <CheckCircle className="w-10 h-10 text-primary-500 mx-auto mb-3" />
            <h3 className="font-semibold text-surface-900">Ready to hit the road?</h3>
            <p className="text-sm text-surface-600 mt-1 max-w-xs leading-relaxed mb-6">Scan your local radius to intercept unclaimed surplus food drops and transport them directly to NGOs.</p>
            <Button className="w-full sm:w-auto font-bold shadow-md" onClick={() => navigate('/ngo/available-food')}>Access Scanning Radar</Button>
          </Card>
        </div>

        {/* Current Assignment / Navigation Confirmation UI */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-surface-900">Active Pipeline Workspace</h2>
          
          {activeNav ? (
            <Card className="relative overflow-hidden bg-primary-50 border border-primary-200 shadow-md">
               {activeNav.uiState === 'completing' && (
                  <div className="absolute inset-0 bg-white/70 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600 mb-2"></div>
                    <p className="text-sm font-semibold text-primary-700">Validating Dropoff...</p>
                  </div>
               )}
               <div className="flex items-center justify-between mb-4">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm border border-primary-100">
                    <Navigation className="w-8 h-8 text-primary-500 animate-pulse" />
                  </div>
                  <Badge variant="warning">IN_TRANSIT</Badge>
               </div>
               
               <h3 className="text-xl font-bold text-surface-900 tracking-tight">Active Transport Reserved</h3>
               <p className="font-medium text-surface-600 mt-1 mb-4">Complete your route directly tracking against this active token.</p>
               
               <div className="bg-white rounded-lg p-4 mb-6 shadow-sm border border-surface-200">
                  <p className="text-sm text-surface-500 uppercase tracking-wider font-bold mb-1">Payload Context</p>
                  <p className="font-bold text-surface-900 text-lg">{activeNav.donationID?.foodName || 'Unknown Batch'}</p>
                  <p className="text-sm text-surface-600 mt-1 font-medium bg-surface-50 p-2 rounded inline-block border border-surface-100">Qty: {activeNav.donationID?.quantity || 'N/A'}</p>
               </div>
               
               <Button onClick={() => handleComplete(activeNav._id, activeNav.donationID?._id)} className="w-full text-lg h-12 shadow-md bg-emerald-600 hover:bg-emerald-700">
                 Finalize Completion Handshake
               </Button>
            </Card>
          ) : (
            <Card className="h-full min-h-[300px] flex flex-col items-center justify-center bg-surface-50 border-2 border-dashed border-surface-300 shadow-none p-6">
               <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                 <Map className="w-8 h-8 text-surface-400" />
               </div>
               <p className="font-medium text-surface-600">No active assignment in progress.</p>
               <p className="text-sm text-surface-500 mt-1">Accept a route to automatically build your navigation workspace.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}