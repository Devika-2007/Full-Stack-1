import { useState, useEffect, FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import type { Database } from '../lib/database.types';

type DonationRequest = Database['public']['Tables']['donation_requests']['Row'];

export default function RecipientDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    item_name: '',
    category: 'food' as DonationRequest['category'],
    quantity: 1,
    unit: '',
    urgency: 'medium' as DonationRequest['urgency'],
    reason: '',
  });

  useEffect(() => {
    loadRequests();
  }, [user]);

  const loadRequests = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('donation_requests')
      .select('*')
      .eq('recipient_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setRequests(data);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);

    const { error } = await supabase.from('donation_requests').insert({
      recipient_id: user.id,
      item_name: formData.item_name,
      category: formData.category,
      quantity: formData.quantity,
      unit: formData.unit,
      urgency: formData.urgency,
      reason: formData.reason,
    });

    if (!error) {
      setShowForm(false);
      setFormData({
        item_name: '',
        category: 'food',
        quantity: 1,
        unit: '',
        urgency: 'medium',
        reason: '',
      });
      loadRequests();
    }

    setLoading(false);
  };

  return (
    <DashboardLayout>
      <div className="dashboard-content">
        <div className="dashboard-header-section">
          <h2>My Requests</h2>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            {showForm ? 'Cancel' : 'New Request'}
          </button>
        </div>

        {showForm && (
          <div className="card form-card">
            <h3>Create New Request</h3>
            <form onSubmit={handleSubmit} className="donation-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Item Name</label>
                  <input
                    type="text"
                    value={formData.item_name}
                    onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as DonationRequest['category'] })}
                    required
                  >
                    <option value="food">Food</option>
                    <option value="clothing">Clothing</option>
                    <option value="medical">Medical</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Unit</label>
                  <input
                    type="text"
                    placeholder="e.g., kg, pieces, boxes"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Urgency Level</label>
                <select
                  value={formData.urgency}
                  onChange={(e) => setFormData({ ...formData, urgency: e.target.value as DonationRequest['urgency'] })}
                  required
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div className="form-group">
                <label>Reason for Request</label>
                <textarea
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  rows={3}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </div>
        )}

        <div className="donations-grid">
          {requests.length === 0 ? (
            <div className="empty-state">
              <p>No requests yet. Create your first request to get help!</p>
            </div>
          ) : (
            requests.map((request) => (
              <div key={request.id} className="card donation-card">
                <div className="donation-header">
                  <h3>{request.item_name}</h3>
                  <div className="badges">
                    <span className={`status-badge status-${request.status}`}>
                      {request.status}
                    </span>
                    <span className={`urgency-badge urgency-${request.urgency}`}>
                      {request.urgency}
                    </span>
                  </div>
                </div>
                <div className="donation-details">
                  <p><strong>Category:</strong> {request.category}</p>
                  <p><strong>Quantity:</strong> {request.quantity} {request.unit}</p>
                  <p><strong>Reason:</strong> {request.reason}</p>
                  <p className="donation-date">
                    Requested: {new Date(request.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
