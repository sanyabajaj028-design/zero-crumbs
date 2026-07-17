import { useState, useEffect } from 'react';
import { Pencil, Trash2, X, MapPin, Clock } from 'lucide-react';
import Card from '../../../components/UI/Card';
import Badge from '../../../components/UI/Badge';
import Button from '../../../components/UI/Button';
import Input from '../../../components/UI/Input';

export default function MyDonations() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Edit Modal State
  const [editingDonation, setEditingDonation] = useState(null);
  const [editForm, setEditForm] = useState({ foodName: '', quantity: '', expiryTime: '', notes: '' });
  const [savingAction, setSavingAction] = useState(false);

  const fetchDonations = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/restaurant/donations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to fetch donations');
      setDonations(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this donation?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/restaurant/donations/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to delete');
      
      // Update local state
      setDonations(donations.filter(d => d._id !== id));
    } catch (err) {
      alert(`Error cancelling donation: ${err.message}`);
    }
  };

  const openEditModal = (donation) => {
    setEditingDonation(donation);
    setEditForm({
      foodName: donation.foodName,
      quantity: donation.quantity,
      expiryTime: new Date(donation.expiryTime).toISOString().slice(0, 16), // Format for datetime-local
      notes: donation.notes || ''
    });
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    setSavingAction(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/restaurant/donations/${editingDonation._id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          ...editForm,
          expiryTime: new Date(editForm.expiryTime).toISOString()
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to update');
      
      // Update local state
      setDonations(donations.map(d => d._id === editingDonation._id ? data.data : d));
      setEditingDonation(null);
    } catch (err) {
      alert(`Error updating donation: ${err.message}`);
    } finally {
      setSavingAction(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-surface-500 animate-pulse">Loading donations...</div>;
  }

  // Helper to map backend states to badge props
  const getBadgeProps = (status) => {
    switch(status) {
      case 'available': return { variant: 'info', label: 'AVAILABLE' };
      case 'reserved': return { variant: 'warning', label: 'RESERVED' };
      case 'picked_up': return { variant: 'primary', label: 'IN TRANSIT' };
      case 'completed': return { variant: 'success', label: 'COMPLETED' };
      case 'expired': return { variant: 'error', label: 'EXPIRED' };
      default: return { variant: 'default', label: status.toUpperCase() };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">My Donations</h1>
          <p className="text-surface-500 text-sm mt-1">Manage, edit, or cancel your listed surplus food.</p>
        </div>
      </div>

      {error ? (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm">{error}</div>
      ) : donations.length === 0 ? (
        <Card className="text-center p-12">
          <p className="text-surface-500 mb-4">You haven't listed any donations yet.</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {donations.map(donation => {
            const badge = getBadgeProps(donation.status);
            return (
              <Card key={donation._id} className="flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-surface-300 transition-colors">
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-bold text-surface-900">{donation.foodName}</h3>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-surface-600">
                    <span className="font-medium text-surface-800">Quantity: {donation.quantity}</span>
                    <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-surface-400" /> Exp: {new Date(donation.expiryTime).toLocaleString()}</span>
                  </div>
                  
                  {donation.notes && (
                    <p className="text-sm text-surface-500 italic bg-surface-50 p-2 rounded-lg inline-block w-fit">Note: {donation.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {donation.status === 'available' && (
                    <>
                      <Button variant="outline" className="text-sm h-9 px-3" onClick={() => openEditModal(donation)}>
                        <Pencil className="w-4 h-4 mr-1.5" /> Edit
                      </Button>
                      <Button variant="danger" className="text-sm h-9 px-3 bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:text-red-700 hover:border-red-300" onClick={() => handleDelete(donation._id)}>
                        <Trash2 className="w-4 h-4 mr-1.5" /> Cancel
                      </Button>
                    </>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Edit Modal Overlay */}
      {editingDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden mt-10 sm:mt-0 max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-surface-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-surface-900">Edit Donation</h3>
              <button onClick={() => setEditingDonation(null)} className="p-1.5 rounded-lg hover:bg-surface-100 text-surface-500 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={submitEdit} className="p-5 overflow-y-auto space-y-4">
              <Input 
                label="Food Name"
                name="foodName"
                value={editForm.foodName}
                onChange={handleEditChange}
                required
              />
              <Input 
                label="Quantity"
                name="quantity"
                value={editForm.quantity}
                onChange={handleEditChange}
                required
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-surface-700">Expiry Time</label>
                <input 
                  type="datetime-local" 
                  name="expiryTime"
                  className="w-full bg-surface-50 border border-surface-200 text-surface-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2.5 outline-none hover:border-surface-300 transition-colors"
                  value={editForm.expiryTime}
                  onChange={handleEditChange}
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-surface-700">Notes (Optional)</label>
                <textarea
                  name="notes"
                  rows="2"
                  className="w-full bg-surface-50 border border-surface-200 text-surface-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2.5 outline-none hover:border-surface-300 transition-colors"
                  value={editForm.notes}
                  onChange={handleEditChange}
                ></textarea>
              </div>

              <div className="pt-4 flex gap-3">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setEditingDonation(null)}>Discard</Button>
                <Button type="submit" className="flex-1" disabled={savingAction}>
                  {savingAction ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}