import { useEffect, useState, type FormEvent } from 'react';
import { requireSupabase } from '../lib/supabase';
import type { SiteSettings } from '../lib/types';
import { Alert, Spinner } from '../components/common/UI';
import { AdminPageHeader, Panel } from './components';

export function SettingsManager({
  settings,
  refresh,
}: {
  settings: SiteSettings | null;
  refresh: () => Promise<void>;
}) {
  const [form, setForm] = useState<SiteSettings | null>(settings);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => setForm(settings), [settings]);

  const current = form;
  if (!current) return null;

  function update<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    const s = form;
    if (!s) return;
    setNotice(null);
    setSaving(true);
    try {
      const { error } = await requireSupabase()
        .from('site_settings')
        .update({
          business_name: s.business_name.trim(),
          tagline: s.tagline.trim(),
          description: s.description.trim(),
          about_title: s.about_title.trim(),
          about_text: s.about_text.trim(),
          phone: s.phone.trim(),
          whatsapp_number: s.whatsapp_number.trim(),
          address: s.address.trim(),
          opening_hours: s.opening_hours.trim(),
          instagram_url: s.instagram_url.trim(),
          maps_url: s.maps_url.trim(),
        })
        .eq('id', 1);
      if (error) throw error;
      setNotice({ type: 'success', message: 'Website settings saved.' });
      await refresh();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save settings.',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <AdminPageHeader eyebrow="Configuration" title="Website Settings" />

      {notice && (
        <div className="mb-6">
          <Alert type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
        </div>
      )}

      <Panel className="p-6 sm:p-8 max-w-4xl">
        <form onSubmit={save} className="space-y-8">
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="field-label" htmlFor="set-name">Business name</label>
              <input
                id="set-name" className="field-input" value={form.business_name}
                maxLength={100} onChange={(e) => update('business_name', e.target.value)} required
              />
            </div>
            <div>
              <label className="field-label" htmlFor="set-tagline">Tagline</label>
              <input
                id="set-tagline" className="field-input" value={form.tagline}
                maxLength={120} onChange={(e) => update('tagline', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="set-description">Homepage introduction</label>
            <textarea
              id="set-description" rows={3} maxLength={600} className="field-input resize-none"
              value={form.description} onChange={(e) => update('description', e.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="set-about-title">About heading</label>
            <input
              id="set-about-title" className="field-input" value={form.about_title}
              maxLength={120} onChange={(e) => update('about_title', e.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="set-about-text">About description</label>
            <textarea
              id="set-about-text" rows={5} maxLength={2000} className="field-input resize-none"
              value={form.about_text} onChange={(e) => update('about_text', e.target.value)}
            />
          </div>

          <div className="hairline" />

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="field-label" htmlFor="set-phone">Phone number</label>
              <input
                id="set-phone" className="field-input" value={form.phone}
                maxLength={40} onChange={(e) => update('phone', e.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="set-whatsapp">WhatsApp number (digits only, with country code)</label>
              <input
                id="set-whatsapp" className="field-input" value={form.whatsapp_number}
                maxLength={20} onChange={(e) => update('whatsapp_number', e.target.value)}
                placeholder="918054930674"
              />
              <p className="mt-1.5 text-[0.65rem] text-ivory-300/45">
                Controls the floating WhatsApp button and all WhatsApp links.
              </p>
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="set-address">Address</label>
            <textarea
              id="set-address" rows={2} maxLength={400} className="field-input resize-none"
              value={form.address} onChange={(e) => update('address', e.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="set-hours">Opening hours</label>
            <textarea
              id="set-hours" rows={2} maxLength={400} className="field-input resize-none"
              value={form.opening_hours} onChange={(e) => update('opening_hours', e.target.value)}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="field-label" htmlFor="set-instagram">Instagram URL</label>
              <input
                id="set-instagram" type="url" className="field-input" value={form.instagram_url}
                maxLength={300} onChange={(e) => update('instagram_url', e.target.value)}
                placeholder="https://instagram.com/..."
              />
            </div>
            <div>
              <label className="field-label" htmlFor="set-maps">Google Maps URL</label>
              <input
                id="set-maps" type="url" className="field-input" value={form.maps_url}
                maxLength={500} onChange={(e) => update('maps_url', e.target.value)}
              />
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Spinner className="w-4 h-4" /> : 'Save Settings'}
          </button>
        </form>
      </Panel>
    </div>
  );
}
