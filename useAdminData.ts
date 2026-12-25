import { useCallback, useEffect, useState } from 'react';
import { requireSupabase, supabase } from '../lib/supabase';
import { assetUrl } from '../lib/format';
import type { Appointment, GalleryCategory, GalleryItem, Review, Service, SiteSettings } from '../lib/types';

export function useAdminData(active: boolean) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!active || !supabase) return;
    setRefreshing(true);
    setError(null);
    const client = requireSupabase();
    try {
      const [a, r, s, g, c, st] = await Promise.all([
        client.from('appointments').select('*').order('created_at', { ascending: false }),
        client.from('reviews').select('*').order('created_at', { ascending: false }),
        client.from('services').select('*').order('display_order'),
        client.from('gallery_items').select('*').order('display_order'),
        client.from('gallery_categories').select('*').order('display_order'),
        client.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      ]);
      const firstError = [a, r, s, g, c, st].find((res) => res.error)?.error;
      if (firstError) throw firstError;
      setAppointments((a.data as Appointment[]) ?? []);
      setReviews((r.data as Review[]) ?? []);
      setServices((s.data as Service[]) ?? []);
      setGallery(
        ((g.data as GalleryItem[]) ?? []).map((item) => ({
          ...item,
          image_url: assetUrl(item.image_url),
        })),
      );
      setCategories((c.data as GalleryCategory[]) ?? []);
      setSettings((st.data as SiteSettings) ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [active]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    appointments,
    reviews,
    services,
    gallery,
    categories,
    settings,
    loading,
    refreshing,
    error,
    refresh,
  };
}
