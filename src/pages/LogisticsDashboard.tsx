import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import DashboardLayout from '../components/DashboardLayout';
import type { Database } from '../lib/database.types';

type Delivery = Database['public']['Tables']['deliveries']['Row'];
type Donation = Database['public']['Tables']['donations']['Row'];
type DonationRequest = Database['public']['Tables']['donation_requests']['Row'];

interface DeliveryWithDetails extends Delivery {
  donation?: Donation;
  request?: DonationRequest;
}

export default function LogisticsDashboard() {
  const [deliveries, setDeliveries] = useState<DeliveryWithDetails[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDeliveries();
  }, []);

  const loadDeliveries = async () => {
    const { data, error } = await supabase
      .from('deliveries')
      .select(`
        *,
        donation:donations(*),
        request:donation_requests(*)
      `)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setDeliveries(data as DeliveryWithDetails[]);
    }
  };

  const updateDeliveryStatus = async (deliveryId: string, newStatus: Delivery['status']) => {
    setLoading(true);

    const updateData: Database['public']['Tables']['deliveries']['Update'] = {
      status: newStatus,
    };

    if (newStatus === 'delivered') {
      updateData.delivered_date = new Date().toISOString();
    }

    const { error } = await supabase
      .from('deliveries')
      .update(updateData)
      .eq('id', deliveryId);

    if (!error) {
      loadDeliveries();
    }

    setLoading(false);
  };

  return (
    <DashboardLayout>
      <div className="dashboard-content">
        <h2>Logistics Dashboard</h2>

        <div className="deliveries-list">
          {deliveries.length === 0 ? (
            <div className="empty-state">
              <p>No deliveries assigned yet.</p>
            </div>
          ) : (
            deliveries.map((delivery) => (
              <div key={delivery.id} className="card delivery-card">
                <div className="delivery-header">
                  <h3>Delivery #{delivery.id.slice(0, 8)}</h3>
                  <span className={`status-badge status-${delivery.status}`}>
                    {delivery.status}
                  </span>
                </div>

                <div className="delivery-details">
                  <div className="detail-section">
                    <h4>Item Details</h4>
                    <p><strong>Item:</strong> {delivery.donation?.item_name}</p>
                    <p><strong>Quantity:</strong> {delivery.donation?.quantity} {delivery.donation?.unit}</p>
                  </div>

                  <div className="detail-section">
                    <h4>Addresses</h4>
                    <p><strong>Pickup:</strong> {delivery.pickup_address}</p>
                    <p><strong>Delivery:</strong> {delivery.delivery_address}</p>
                  </div>

                  {delivery.scheduled_date && (
                    <div className="detail-section">
                      <p><strong>Scheduled:</strong> {new Date(delivery.scheduled_date).toLocaleString()}</p>
                    </div>
                  )}

                  {delivery.delivered_date && (
                    <div className="detail-section">
                      <p><strong>Delivered:</strong> {new Date(delivery.delivered_date).toLocaleString()}</p>
                    </div>
                  )}

                  {delivery.notes && (
                    <div className="detail-section">
                      <p><strong>Notes:</strong> {delivery.notes}</p>
                    </div>
                  )}
                </div>

                <div className="delivery-actions">
                  {delivery.status === 'pending' && (
                    <button
                      onClick={() => updateDeliveryStatus(delivery.id, 'in_transit')}
                      className="btn-primary"
                      disabled={loading}
                    >
                      Start Delivery
                    </button>
                  )}
                  {delivery.status === 'in_transit' && (
                    <button
                      onClick={() => updateDeliveryStatus(delivery.id, 'delivered')}
                      className="btn-primary"
                      disabled={loading}
                    >
                      Mark as Delivered
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
