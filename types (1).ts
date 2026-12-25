export type AppointmentStatus = 'pending' | 'approved' | 'rejected' | 'completed';
export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface SiteSettings {
  id: number;
  business_name: string;
  tagline: string;
  description: string;
  about_title: string;
  about_text: string;
  phone: string;
  whatsapp_number: string;
  address: string;
  opening_hours: string;
  instagram_url: string;
  maps_url: string;
  updated_at?: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  price: string | null;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface GalleryCategory {
  id: string;
  name: string;
  slug: string;
  display_order: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category_id: string | null;
  image_url: string;
  storage_path: string | null;
  show_on_homepage: boolean;
  display_order: number;
  created_at?: string;
}

export interface Appointment {
  id: string;
  reference: string;
  full_name: string;
  phone: string;
  email: string | null;
  service_id: string | null;
  service_name: string;
  preferred_date: string;
  preferred_time: string;
  message: string | null;
  status: AppointmentStatus;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  customer_name: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  created_at: string;
  updated_at: string;
}

export interface BookingInput {
  full_name: string;
  phone: string;
  email: string;
  service_id: string;
  preferred_date: string;
  preferred_time: string;
  message: string;
  honeypot: string;
}

export interface ReviewInput {
  customer_name: string;
  rating: number;
  comment: string;
  honeypot: string;
}
