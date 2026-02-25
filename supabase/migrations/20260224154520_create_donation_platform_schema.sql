/*
  # Donation Platform Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, primary key, references auth.users)
      - `email` (text)
      - `full_name` (text)
      - `role` (text) - admin, donor, recipient, logistics_coordinator
      - `phone` (text)
      - `address` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `donation_drives`
      - `id` (uuid, primary key)
      - `title` (text)
      - `description` (text)
      - `is_emergency` (boolean)
      - `start_date` (timestamp)
      - `end_date` (timestamp)
      - `status` (text) - active, completed, cancelled
      - `created_by` (uuid, references profiles)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `donations`
      - `id` (uuid, primary key)
      - `donor_id` (uuid, references profiles)
      - `drive_id` (uuid, references donation_drives, optional)
      - `item_name` (text)
      - `category` (text) - food, clothing, medical, other
      - `quantity` (integer)
      - `unit` (text)
      - `description` (text)
      - `status` (text) - available, allocated, delivered
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `donation_requests`
      - `id` (uuid, primary key)
      - `recipient_id` (uuid, references profiles)
      - `item_name` (text)
      - `category` (text)
      - `quantity` (integer)
      - `unit` (text)
      - `urgency` (text) - low, medium, high, critical
      - `reason` (text)
      - `status` (text) - pending, approved, fulfilled, rejected
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `deliveries`
      - `id` (uuid, primary key)
      - `donation_id` (uuid, references donations)
      - `request_id` (uuid, references donation_requests)
      - `coordinator_id` (uuid, references profiles)
      - `pickup_address` (text)
      - `delivery_address` (text)
      - `status` (text) - pending, in_transit, delivered, cancelled
      - `scheduled_date` (timestamp)
      - `delivered_date` (timestamp)
      - `notes` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `feedback`
      - `id` (uuid, primary key)
      - `recipient_id` (uuid, references profiles)
      - `delivery_id` (uuid, references deliveries)
      - `rating` (integer)
      - `comment` (text)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for each user role with appropriate permissions
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'donor' CHECK (role IN ('admin', 'donor', 'recipient', 'logistics_coordinator')),
  phone text,
  address text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE TABLE IF NOT EXISTS donation_drives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  is_emergency boolean DEFAULT false,
  start_date timestamptz NOT NULL,
  end_date timestamptz NOT NULL,
  status text DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  created_by uuid REFERENCES profiles(id) NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE donation_drives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active donation drives"
  ON donation_drives FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can create donation drives"
  ON donation_drives FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update donation drives"
  ON donation_drives FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE TABLE IF NOT EXISTS donations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_id uuid REFERENCES profiles(id) NOT NULL,
  drive_id uuid REFERENCES donation_drives(id),
  item_name text NOT NULL,
  category text NOT NULL CHECK (category IN ('food', 'clothing', 'medical', 'other')),
  quantity integer NOT NULL CHECK (quantity > 0),
  unit text NOT NULL,
  description text,
  status text DEFAULT 'available' CHECK (status IN ('available', 'allocated', 'delivered')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE donations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view available donations"
  ON donations FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Donors can create their donations"
  ON donations FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = donor_id
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('donor', 'admin')
    )
  );

CREATE POLICY "Donors can update own donations"
  ON donations FOR UPDATE
  TO authenticated
  USING (auth.uid() = donor_id)
  WITH CHECK (auth.uid() = donor_id);

CREATE TABLE IF NOT EXISTS donation_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id uuid REFERENCES profiles(id) NOT NULL,
  item_name text NOT NULL,
  category text NOT NULL CHECK (category IN ('food', 'clothing', 'medical', 'other')),
  quantity integer NOT NULL CHECK (quantity > 0),
  unit text NOT NULL,
  urgency text DEFAULT 'medium' CHECK (urgency IN ('low', 'medium', 'high', 'critical')),
  reason text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'fulfilled', 'rejected')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE donation_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Recipients can view own requests"
  ON donation_requests FOR SELECT
  TO authenticated
  USING (
    auth.uid() = recipient_id
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'logistics_coordinator')
    )
  );

CREATE POLICY "Recipients can create requests"
  ON donation_requests FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = recipient_id
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('recipient', 'admin')
    )
  );

CREATE POLICY "Recipients can update own requests"
  ON donation_requests FOR UPDATE
  TO authenticated
  USING (auth.uid() = recipient_id)
  WITH CHECK (auth.uid() = recipient_id);

CREATE POLICY "Admins can update any request"
  ON donation_requests FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE TABLE IF NOT EXISTS deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_id uuid REFERENCES donations(id) NOT NULL,
  request_id uuid REFERENCES donation_requests(id) NOT NULL,
  coordinator_id uuid REFERENCES profiles(id),
  pickup_address text NOT NULL,
  delivery_address text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_transit', 'delivered', 'cancelled')),
  scheduled_date timestamptz,
  delivered_date timestamptz,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE deliveries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view relevant deliveries"
  ON deliveries FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (
        profiles.role IN ('admin', 'logistics_coordinator')
        OR auth.uid() = coordinator_id
      )
    )
    OR EXISTS (
      SELECT 1 FROM donations
      WHERE donations.id = deliveries.donation_id
      AND donations.donor_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM donation_requests
      WHERE donation_requests.id = deliveries.request_id
      AND donation_requests.recipient_id = auth.uid()
    )
  );

CREATE POLICY "Logistics coordinators can create deliveries"
  ON deliveries FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('logistics_coordinator', 'admin')
    )
  );

CREATE POLICY "Coordinators can update assigned deliveries"
  ON deliveries FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = coordinator_id
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    auth.uid() = coordinator_id
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id uuid REFERENCES profiles(id) NOT NULL,
  delivery_id uuid REFERENCES deliveries(id) NOT NULL,
  rating integer CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view feedback"
  ON feedback FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'logistics_coordinator')
    )
    OR auth.uid() = recipient_id
  );

CREATE POLICY "Recipients can create feedback"
  ON feedback FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = recipient_id
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('recipient', 'admin')
    )
  );
