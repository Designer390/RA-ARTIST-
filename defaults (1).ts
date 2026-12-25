import type { GalleryCategory, GalleryItem, Service, SiteSettings } from '../lib/types';
import { assetUrl } from '../lib/format';

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  business_name: 'RA Artist',
  tagline: 'The Art of Being Seen',
  description:
    'A contemporary beauty salon in Ludhiana, where considered hair, makeup and bridal artistry meet an unhurried, private atmosphere.',
  about_title: 'Crafted With Quiet Confidence',
  about_text:
    'RA Artist is a beauty salon in Janakpuri, Ludhiana, Punjab. Our work is guided by precision, restraint and an understanding that great style should feel effortless. Every appointment begins with a conversation, so the result is uniquely yours.',
  phone: '+91 80549 30674',
  whatsapp_number: '918054930674',
  address:
    'House no 27, Sadhu Sunder Singh Colony, Street Number 7, near Issa Nagri, Janakpuri, Ludhiana, Punjab 141008',
  opening_hours: 'Monday – Saturday: 10:00 AM – 12:00 AM | Sunday: Closed',
  instagram_url: '',
  maps_url:
    'https://www.google.com/maps/search/?api=1&query=RA+Artist+Ludhiana&query_place_id=ChIJ2_Nf98KDGjkRCkNS-wylM6U',
};

export const DEFAULT_SERVICES: Service[] = [
  { id: 'hair-styling', title: 'Hair Styling', description: '', price: null, display_order: 1, is_active: true },
  { id: 'hair-cutting', title: 'Hair Cutting', description: '', price: null, display_order: 2, is_active: true },
  { id: 'hair-treatments', title: 'Hair Treatments', description: '', price: null, display_order: 3, is_active: true },
  { id: 'hair-colouring', title: 'Hair Colouring', description: '', price: null, display_order: 4, is_active: true },
  { id: 'makeup', title: 'Makeup', description: '', price: null, display_order: 5, is_active: true },
  { id: 'beauty-services', title: 'Beauty Services', description: '', price: null, display_order: 6, is_active: true },
  { id: 'bridal-services', title: 'Bridal Services', description: '', price: null, display_order: 7, is_active: true },
];

export const DEFAULT_CATEGORIES: GalleryCategory[] = [
  { id: 'portfolio', name: 'Portfolio', slug: 'portfolio', display_order: 1 },
  { id: 'interiors', name: 'Interiors', slug: 'interiors', display_order: 2 },
  { id: 'hair', name: 'Hair', slug: 'hair', display_order: 3 },
  { id: 'makeup', name: 'Makeup', slug: 'makeup', display_order: 4 },
  { id: 'beauty', name: 'Beauty', slug: 'beauty', display_order: 5 },
  { id: 'bridal', name: 'Bridal', slug: 'bridal', display_order: 6 },
];

export const DEFAULT_GALLERY: GalleryItem[] = Array.from({ length: 10 }, (_, i) => ({
  id: `local-ra-${i + 1}`,
  title: `RA Artist — Portfolio ${String(i + 1).padStart(2, '0')}`,
  category_id: 'portfolio',
  image_url: assetUrl(`/images/business/ra-${String(i + 1).padStart(2, '0')}.webp`),
  storage_path: null,
  show_on_homepage: i < 6,
  display_order: i + 1,
}));
