import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { requireSupabase } from '../lib/supabase';
import type { Service } from '../lib/types';
import { Alert, Spinner } from '../components/common/UI';
import { AdminPageHeader, EmptyState, Panel } from './components';

export function ServicesManager({
  services,
  refresh,
}: {
  services: Service[];
  refresh: () => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [edits, setEdits] = useState<Record<string, { title: string; description: string; price: string }>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  async function addService(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (title.trim().length < 2) {
      setNotice({ type: 'error', message: 'Service name must be at least 2 characters.' });
      return;
    }
    setBusyId('new');
    try {
      const { error } = await requireSupabase().from('services').insert({
        title: title.trim(),
        description: description.trim(),
        price: price.trim() || null,
        display_order: services.length + 1,
        is_active: true,
      });
      if (error) throw error;
      setTitle('');
      setDescription('');
      setPrice('');
      setNotice({ type: 'success', message: 'Service added.' });
      await refresh();
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to add service.' });
    } finally {
      setBusyId(null);
    }
  }

  function getEdit(s: Service) {
    return edits[s.id] ?? { title: s.title, description: s.description, price: s.price ?? '' };
  }

  async function saveEdit(s: Service) {
    const edit = getEdit(s);
    setBusyId(s.id);
    setNotice(null);
    try {
      const { error } = await requireSupabase()
        .from('services')
        .update({
          title: edit.title.trim(),
          description: edit.description.trim(),
          price: edit.price.trim() || null,
        })
        .eq('id', s.id);
      if (error) throw error;
      setNotice({ type: 'success', message: 'Service updated.' });
      await refresh();
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to update service.' });
    } finally {
      setBusyId(null);
    }
  }

  async function toggleActive(s: Service) {
    setBusyId(s.id);
    try {
      const { error } = await requireSupabase()
        .from('services')
        .update({ is_active: !s.is_active })
        .eq('id', s.id);
      if (error) throw error;
      await refresh();
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to update service.' });
    } finally {
      setBusyId(null);
    }
  }

  async function deleteService(s: Service) {
    if (!window.confirm(`Delete "${s.title}"? Existing appointment requests keep their service name.`)) return;
    setBusyId(s.id);
    try {
      const { error } = await requireSupabase().from('services').delete().eq('id', s.id);
      if (error) throw error;
      setNotice({ type: 'success', message: 'Service deleted.' });
      await refresh();
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to delete service.' });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <AdminPageHeader eyebrow="Offerings" title="Services Management" />

      {notice && (
        <div className="mb-6">
          <Alert type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
        </div>
      )}

      <Panel className="p-6 mb-8">
        <div className="flex items-center gap-3 mb-5">
          <Plus className="w-4 h-4 text-champagne-300" />
          <h2 className="font-serif text-2xl font-light text-ivory-50">Add Service</h2>
        </div>
        <form onSubmit={addService} className="grid md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-3">
            <label className="field-label" htmlFor="svc-title">Service name *</label>
            <input
              id="svc-title"
              className="field-input"
              value={title}
              maxLength={100}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Hair Styling"
              required
            />
          </div>
          <div className="md:col-span-5">
            <label className="field-label" htmlFor="svc-desc">Description</label>
            <input
              id="svc-desc"
              className="field-input"
              value={description}
              maxLength={600}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
            />
          </div>
          <div className="md:col-span-2">
            <label className="field-label" htmlFor="svc-price">Price</label>
            <input
              id="svc-price"
              className="field-input"
              value={price}
              maxLength={40}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. ₹1,500"
            />
          </div>
          <div className="md:col-span-2">
            <button type="submit" disabled={busyId === 'new'} className="btn-primary w-full !py-3">
              {busyId === 'new' ? <Spinner className="w-4 h-4" /> : 'Add Service'}
            </button>
          </div>
        </form>
        <p className="mt-4 text-[0.68rem] text-ivory-300/45">
          Leave price blank until you are ready to publish actual pricing.
        </p>
      </Panel>

      <Panel className="p-6">
        <h2 className="font-serif text-2xl font-light text-ivory-50 mb-6">
          Current Services <span className="text-base text-ivory-300/45">({services.length})</span>
        </h2>
        {services.length === 0 ? (
          <EmptyState message="No services yet. Add your first service above." />
        ) : (
          <div className="space-y-4">
            {services.map((s) => {
              const edit = getEdit(s);
              const dirty =
                edit.title !== s.title ||
                edit.description !== s.description ||
                edit.price !== (s.price ?? '');
              return (
                <div
                  key={s.id}
                  className={`border p-5 ${s.is_active ? 'border-champagne-300/15' : 'border-ivory-300/10 opacity-70'}`}
                >
                  <div className="grid md:grid-cols-12 gap-4">
                    <div className="md:col-span-3">
                      <label className="field-label">Service name</label>
                      <input
                        className="field-input !py-2.5 !text-xs"
                        value={edit.title}
                        maxLength={100}
                        onChange={(e) =>
                          setEdits((prev) => ({ ...prev, [s.id]: { ...edit, title: e.target.value } }))
                        }
                      />
                    </div>
                    <div className="md:col-span-6">
                      <label className="field-label">Description</label>
                      <input
                        className="field-input !py-2.5 !text-xs"
                        value={edit.description}
                        maxLength={600}
                        onChange={(e) =>
                          setEdits((prev) => ({ ...prev, [s.id]: { ...edit, description: e.target.value } }))
                        }
                        placeholder="Add an actual description"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="field-label">Price</label>
                      <div className="flex gap-2">
                        <input
                          className="field-input !py-2.5 !text-xs"
                          value={edit.price}
                          maxLength={40}
                          onChange={(e) =>
                            setEdits((prev) => ({ ...prev, [s.id]: { ...edit, price: e.target.value } }))
                          }
                          placeholder="Not set"
                        />
                        {dirty && (
                          <button
                            type="button"
                            disabled={busyId === s.id}
                            onClick={() => saveEdit(s)}
                            className="btn-primary !py-2 !px-3 !text-[0.6rem] shrink-0"
                          >
                            {busyId === s.id ? <Spinner className="w-3 h-3" /> : 'Save'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-ivory-300/10 pt-3">
                    <label className="flex items-center gap-2.5 text-[0.65rem] uppercase tracking-[0.16em] text-ivory-300/70 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={s.is_active}
                        disabled={busyId === s.id}
                        onChange={() => toggleActive(s)}
                        className="accent-[#c8b390] w-4 h-4"
                      />
                      {s.is_active ? 'Visible on website' : 'Disabled (hidden)'}
                    </label>
                    <button
                      type="button"
                      disabled={busyId === s.id}
                      onClick={() => deleteService(s)}
                      className="text-ivory-300/50 hover:text-red-300"
                      aria-label={`Delete ${s.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}
