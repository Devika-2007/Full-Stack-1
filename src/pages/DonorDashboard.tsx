import { useState, useEffect, FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import DashboardLayout from '../components/DashboardLayout';
import type { Database } from '../lib/database.types';

type Donation = Database['public']['Tables']['donations']['Row'];
type DonationDrive = Database['public']['Tables']['donation_drives']['Row'];

export default function DonorDashboard() {
  const { user } = useAuth();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [drives, setDrives] = useState<DonationDrive[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    item_name: '',
    category: 'food' as Donation['category'],
    quantity: 1,
    unit: '',
    description: '',
    drive_id: '',
  });

  useEffect(() => {
    loadDonations();
    loadDrives();
  }, [user]);

  const loadDonations = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('donations')
      .select('*')
      .eq('donor_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setDonations(data);
    }
  };

  const loadDrives = async () => {
    const { data, error } = await supabase
      .from('donation_drives')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setDrives(data);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);

    const { error } = await supabase.from('donations').insert({
      donor_id: user.id,
      item_name: formData.item_name,
      category: formData.category,
      quantity: formData.quantity,
      unit: formData.unit,
      description: formData.description,
      drive_id: formData.drive_id || null,
    });

    if (!error) {
      setShowForm(false);
      setFormData({
        item_name: '',
        category: 'food',
        quantity: 1,
        unit: '',
        description: '',
        drive_id: '',
      });
      loadDonations();
    }

    setLoading(false);
  };

  return (
    <DashboardLayout>
      <div className="dashboard-content">
        <div className="dashboard-header-section">
          <h2>My Donations</h2>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            {showForm ? 'Cancel' : 'Add Donation'}
          </button>
        </div>

        {showForm && (
          <div className="card form-card">
            <h3>Add New Donation</h3>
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
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as Donation['category'] })}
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
                <label>Donation Drive (Optional)</label>
                <select
                  value={formData.drive_id}
                  onChange={(e) => setFormData({ ...formData, drive_id: e.target.value })}
                >
                  <option value="">None</option>
                  {drives.map((drive) => (
                    <option key={drive.id} value={drive.id}>
                      {drive.title} {drive.is_emergency && '(Emergency)'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Adding...' : 'Add Donation'}
              </button>
            </form>
          </div>
        )}

        <div className="donations-grid">
          {donations.length === 0 ? (
            <div className="empty-state">
              <p>No donations yet. Start by adding your first donation!</p>
            </div>
          ) : (
            donations.map((donation) => (
              <div key={donation.id} className="card donation-card">
                <div className="donation-header">
                  <h3>{donation.item_name}</h3>
                  <span className={`status-badge status-${donation.status}`}>
                    {donation.status}
                  </span>
                </div>
                <div className="donation-details">
                  <p><strong>Category:</strong> {donation.category}</p>
                  <p><strong>Quantity:</strong> {donation.quantity} {donation.unit}</p>
                  {donation.description && <p><strong>Description:</strong> {donation.description}</p>}
                  <p className="donation-date">
                    Added: {new Date(donation.created_at).toLocaleDateString()}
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
