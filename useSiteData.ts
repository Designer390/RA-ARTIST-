import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { assetUrl } from '../lib/format';
import { DEFAULT_CATEGORIES, DEFAULT_GALLERY, DEFAULT_SERVICES, DEFAULT_SETTINGS } from '../data/defaults';
import type { GalleryCategory, GalleryItem, Review, Service, SiteSettings } from '../lib/types';

interface SiteData {
  settings: SiteSettings;
  services: Service[];
  categories: GalleryCategory[];
  gallery: GalleryItem[];
  reviews: Review[];
  loading: boolean;
  error: string | null;
  configured: boolean;
  refresh: () => Promise<void>;
}

export function useSiteData(): SiteData {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [services, setServices] = useState<Service[]>(DEFAULT_SERVICES);
  const [categories, setCategories] = useState<GalleryCategory[]>(DEFAULT_CATEGORIES);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [settingsRes, servicesRes, categoriesRes, galleryRes, reviewsRes] = await Promise.all([
        supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('services').select('*').eq('is_active', true).order('display_order'),
        supabase.from('gallery_categories').select('*').order('display_order'),
        supabase.from('gallery_items').select('*').order('display_order'),
        supabase
          .from('reviews')
          .select('*')
          .eq('status', 'approved')
          .order('created_at', { ascending: false }),
      ]);

      const firstError = [settingsRes, servicesRes, categoriesRes, galleryRes, reviewsRes].find(
        (r) => r.error,
      )?.error;
      if (firstError) throw firstError;

      if (settingsRes.data) setSettings(settingsRes.data as SiteSettings);
      if (servicesRes.data) setServices(servicesRes.data as Service[]);
      if (categoriesRes.data) setCategories(categoriesRes.data as GalleryCategory[]);
      if (galleryRes.data) {
        setGallery(
          (galleryRes.data as GalleryItem[]).map((item) => ({
            ...item,
            image_url: assetUrl(item.image_url),
          })),
        );
      }
      setReviews((reviewsRes.data as Review[]) ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load live website content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    settings,
    services,
    categories,
    gallery,
    reviews,
    loading,
    error,
    configured: isSupabaseConfigured,
    refresh,
  };
}
