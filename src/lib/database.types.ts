export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          role: 'admin' | 'donor' | 'recipient' | 'logistics_coordinator'
          phone: string | null
          address: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          role?: 'admin' | 'donor' | 'recipient' | 'logistics_coordinator'
          phone?: string | null
          address?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          role?: 'admin' | 'donor' | 'recipient' | 'logistics_coordinator'
          phone?: string | null
          address?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      donation_drives: {
        Row: {
          id: string
          title: string
          description: string
          is_emergency: boolean
          start_date: string
          end_date: string
          status: 'active' | 'completed' | 'cancelled'
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          is_emergency?: boolean
          start_date: string
          end_date: string
          status?: 'active' | 'completed' | 'cancelled'
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          is_emergency?: boolean
          start_date?: string
          end_date?: string
          status?: 'active' | 'completed' | 'cancelled'
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      donations: {
        Row: {
          id: string
          donor_id: string
          drive_id: string | null
          item_name: string
          category: 'food' | 'clothing' | 'medical' | 'other'
          quantity: number
          unit: string
          description: string | null
          status: 'available' | 'allocated' | 'delivered'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          donor_id: string
          drive_id?: string | null
          item_name: string
          category: 'food' | 'clothing' | 'medical' | 'other'
          quantity: number
          unit: string
          description?: string | null
          status?: 'available' | 'allocated' | 'delivered'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          donor_id?: string
          drive_id?: string | null
          item_name?: string
          category?: 'food' | 'clothing' | 'medical' | 'other'
          quantity?: number
          unit?: string
          description?: string | null
          status?: 'available' | 'allocated' | 'delivered'
          created_at?: string
          updated_at?: string
        }
      }
      donation_requests: {
        Row: {
          id: string
          recipient_id: string
          item_name: string
          category: 'food' | 'clothing' | 'medical' | 'other'
          quantity: number
          unit: string
          urgency: 'low' | 'medium' | 'high' | 'critical'
          reason: string
          status: 'pending' | 'approved' | 'fulfilled' | 'rejected'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          recipient_id: string
          item_name: string
          category: 'food' | 'clothing' | 'medical' | 'other'
          quantity: number
          unit: string
          urgency?: 'low' | 'medium' | 'high' | 'critical'
          reason: string
          status?: 'pending' | 'approved' | 'fulfilled' | 'rejected'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          recipient_id?: string
          item_name?: string
          category?: 'food' | 'clothing' | 'medical' | 'other'
          quantity?: number
          unit?: string
          urgency?: 'low' | 'medium' | 'high' | 'critical'
          reason?: string
          status?: 'pending' | 'approved' | 'fulfilled' | 'rejected'
          created_at?: string
          updated_at?: string
        }
      }
      deliveries: {
        Row: {
          id: string
          donation_id: string
          request_id: string
          coordinator_id: string | null
          pickup_address: string
          delivery_address: string
          status: 'pending' | 'in_transit' | 'delivered' | 'cancelled'
          scheduled_date: string | null
          delivered_date: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          donation_id: string
          request_id: string
          coordinator_id?: string | null
          pickup_address: string
          delivery_address: string
          status?: 'pending' | 'in_transit' | 'delivered' | 'cancelled'
          scheduled_date?: string | null
          delivered_date?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          donation_id?: string
          request_id?: string
          coordinator_id?: string | null
          pickup_address?: string
          delivery_address?: string
          status?: 'pending' | 'in_transit' | 'delivered' | 'cancelled'
          scheduled_date?: string | null
          delivered_date?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      feedback: {
        Row: {
          id: string
          recipient_id: string
          delivery_id: string
          rating: number | null
          comment: string | null
          created_at: string
        }
        Insert: {
          id?: string
          recipient_id: string
          delivery_id: string
          rating?: number | null
          comment?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          recipient_id?: string
          delivery_id?: string
          rating?: number | null
          comment?: string | null
          created_at?: string
        }
      }
    }
  }
}
