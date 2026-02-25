import { useState, useEffect, FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import DashboardLayout from '../components/DashboardLayout';
import type { Database } from '../lib/database.types';

type DonationDrive = Database['public']['Tables']['donation_drives']['Row'];

export default function AdminDashboard() {
  const [drives, setDrives] = useState<DonationDrive[]>([]);
  const [stats, setStats] = useState({
    totalDonations: 0,
    totalRequests: 0,
    totalDeliveries: 0,
  });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    is_emergency: false,
    start_date: '',
    end_date: '',
  });

  useEffect(() => {
    loadDrives();
    loadStats();
  }, []);

  const loadDrives = async () => {
    const { data, error } = await supabase
      .from('donation_drives')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setDrives(data);
    }
  };

  const loadStats = async () => {
    const [donations, requests, deliveries] = await Promise.all([
      supabase.from('donations').select('id', { count: 'exact', head: true }),
      supabase.from('donation_requests').select('id', { count: 'exact', head: true }),
      supabase.from('deliveries').select('id', { count: 'exact', head: true }),
    ]);

    setStats({
      totalDonations: donations.count || 0,
      totalRequests: requests.count || 0,
      totalDeliveries: deliveries.count || 0,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from('donation_drives').insert({
      title: formData.title,
      description: formData.description,
      is_emergency: formData.is_emergency,
      start_date: formData.start_date,
      end_date: formData.end_date,
      created_by: user.id,
    });

    if (!error) {
      setShowForm(false);
      setFormData({
        title: '',
        description: '',
        is_emergency: false,
        start_date: '',
        end_date: '',
      });
      loadDrives();
    }

    setLoading(false);
  };

  return (
    <DashboardLayout>
      <div className="dashboard-content">
        <h2>Admin Dashboard</h2>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Donations</h3>
            <p className="stat-number">{stats.totalDonations}</p>
          </div>
          <div className="stat-card">
            <h3>Total Requests</h3>
            <p className="stat-number">{stats.totalRequests}</p>
          </div>
          <div className="stat-card">
            <h3>Total Deliveries</h3>
            <p className="stat-number">{stats.totalDeliveries}</p>
          </div>
        </div>

        <div className="dashboard-header-section">
          <h3>Donation Drives</h3>
          <button onClick={() => setShowForm(!showForm)} className="btn-primary">
            {showForm ? 'Cancel' : 'Create Drive'}
          </button>
        </div>

        {showForm && (
          <div className="card form-card">
            <h3>Create Donation Drive</h3>
            <form onSubmit={handleSubmit} className="donation-form">
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Start Date</label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>End Date</label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.is_emergency}
                    onChange={(e) => setFormData({ ...formData, is_emergency: e.target.checked })}
                  />
                  Emergency Drive
                </label>
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Creating...' : 'Create Drive'}
              </button>
            </form>
          </div>
        )}

        <div className="donations-grid">
          {drives.map((drive) => (
            <div key={drive.id} className="card donation-card">
              <div className="donation-header">
                <h3>{drive.title}</h3>
                <div className="badges">
                  <span className={`status-badge status-${drive.status}`}>
                    {drive.status}
                  </span>
                  {drive.is_emergency && (
                    <span className="urgency-badge urgency-critical">
                      Emergency
                    </span>
                  )}
                </div>
              </div>
              <div className="donation-details">
                <p>{drive.description}</p>
                <p><strong>Duration:</strong> {new Date(drive.start_date).toLocaleDateString()} - {new Date(drive.end_date).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
