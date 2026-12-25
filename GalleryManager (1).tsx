import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Plus, Star, Trash2 } from 'lucide-react';
import { requireSupabase } from '../lib/supabase';
import type { GalleryCategory, GalleryItem } from '../lib/types';
import { Alert, Spinner } from '../components/common/UI';
import { AdminPageHeader, EmptyState, Panel } from './components';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

export function GalleryManager({
  gallery,
  categories,
  refresh,
}: {
  gallery: GalleryItem[];
  categories: GalleryCategory[];
  refresh: () => Promise<void>;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [showHome, setShowHome] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [edits, setEdits] = useState<Record<string, { title: string; category_id: string }>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  function pickFile(e: ChangeEvent<HTMLInputElement>) {
    const chosen = e.target.files?.[0] ?? null;
    setFile(chosen);
    if (chosen && !title) {
      setTitle(chosen.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
    }
  }

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (!file) {
      setNotice({ type: 'error', message: 'Please select a photograph.' });
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setNotice({ type: 'error', message: 'Use JPEG, PNG, WebP or AVIF images only.' });
      return;
    }
    if (file.size > MAX_BYTES) {
      setNotice({ type: 'error', message: 'Image must be 5 MB or smaller.' });
      return;
    }

    setUploading(true);
    try {
      const client = requireSupabase();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
      const path = `${Date.now()}-${safeName}`;
      const { error: uploadError } = await client.storage
        .from('gallery')
        .upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;

      const { data: publicUrl } = client.storage.from('gallery').getPublicUrl(path);
      const { error: insertError } = await client.from('gallery_items').insert({
        title: title.trim() || 'RA Artist',
        image_url: publicUrl.publicUrl,
        storage_path: path,
        category_id: categoryId || null,
        show_on_homepage: showHome,
        display_order: gallery.length + 1,
      });
      if (insertError) {
        // Avoid leaving an orphan file in storage
        await client.storage.from('gallery').remove([path]);
        throw insertError;
      }
      setFile(null);
      setTitle('');
      setShowHome(false);
      if (fileRef.current) fileRef.current.value = '';
      setNotice({ type: 'success', message: 'Photograph uploaded.' });
      await refresh();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Upload failed.',
      });
    } finally {
      setUploading(false);
    }
  }

  async function addCategory(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    const name = newCategory.trim();
    if (name.length < 2) return;
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    if (!slug) {
      setNotice({ type: 'error', message: 'Category name must include letters or numbers.' });
      return;
    }
    try {
      const { error } = await requireSupabase()
        .from('gallery_categories')
        .insert({ name, slug, display_order: categories.length + 1 });
      if (error) throw error;
      setNewCategory('');
      setNotice({ type: 'success', message: 'Category added.' });
      await refresh();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to add category.',
      });
    }
  }

  async function deleteCategory(id: string, name: string) {
    if (!window.confirm(`Delete category "${name}"? Photographs in it will remain in the gallery.`)) return;
    try {
      const { error } = await requireSupabase().from('gallery_categories').delete().eq('id', id);
      if (error) throw error;
      setNotice({ type: 'success', message: 'Category deleted.' });
      await refresh();
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to delete category.' });
    }
  }

  async function saveEdit(item: GalleryItem) {
    const edit = edits[item.id];
    if (!edit) return;
    setBusyId(item.id);
    setNotice(null);
    try {
      const { error } = await requireSupabase()
        .from('gallery_items')
        .update({
          title: edit.title.trim() || 'RA Artist',
          category_id: edit.category_id || null,
        })
        .eq('id', item.id);
      if (error) throw error;
      setNotice({ type: 'success', message: 'Photograph details updated.' });
      await refresh();
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to update.' });
    } finally {
      setBusyId(null);
    }
  }

  async function toggleHome(item: GalleryItem, value: boolean) {
    setBusyId(item.id);
    try {
      const { error } = await requireSupabase()
        .from('gallery_items')
        .update({ show_on_homepage: value })
        .eq('id', item.id);
      if (error) throw error;
      await refresh();
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to update.' });
    } finally {
      setBusyId(null);
    }
  }

  async function deleteItem(item: GalleryItem) {
    if (!window.confirm('Delete this photograph permanently?')) return;
    setBusyId(item.id);
    setNotice(null);
    try {
      const client = requireSupabase();
      const { error } = await client.from('gallery_items').delete().eq('id', item.id);
      if (error) throw error;
      if (item.storage_path) {
        await client.storage.from('gallery').remove([item.storage_path]);
      }
      setNotice({ type: 'success', message: 'Photograph deleted.' });
      await refresh();
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to delete.' });
    } finally {
      setBusyId(null);
    }
  }

  function getEdit(item: GalleryItem) {
    return edits[item.id] ?? { title: item.title, category_id: item.category_id ?? '' };
  }

  return (
    <div>
      <AdminPageHeader eyebrow="Media" title="Gallery Management" />

      {notice && (
        <div className="mb-6">
          <Alert type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <Panel className="p-6">
          <div className="flex items-center gap-3 mb-5">
            <ImagePlus className="w-4 h-4 text-champagne-300" />
            <h2 className="font-serif text-2xl font-light text-ivory-50">Upload Photograph</h2>
          </div>
          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="field-label" htmlFor="gallery-file">Image (JPEG, PNG, WebP, AVIF · max 5 MB)</label>
              <input
                ref={fileRef}
                id="gallery-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={pickFile}
                className="w-full text-xs text-ivory-300/70 file:mr-4 file:py-2.5 file:px-4 file:border file:border-champagne-300/30 file:bg-transparent file:text-ivory-100 file:text-[0.65rem] file:uppercase file:tracking-[0.16em] hover:file:border-champagne-200"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="field-label" htmlFor="gallery-title">Title</label>
                <input
                  id="gallery-title"
                  className="field-input"
                  value={title}
                  maxLength={120}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Photograph title"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="gallery-category">Category</label>
                <select
                  id="gallery-category"
                  className="field-input"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  <option value="" className="bg-charcoal-900">Uncategorised</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id} className="bg-charcoal-900">{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <label className="flex items-center gap-3 text-xs text-ivory-300/80 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={showHome}
                onChange={(e) => setShowHome(e.target.checked)}
                className="accent-[#c8b390] w-4 h-4"
              />
              Show on homepage curated selection
            </label>
            <button type="submit" disabled={uploading} className="btn-primary !py-2.5 !px-6">
              {uploading ? <Spinner className="w-4 h-4" /> : 'Upload Photograph'}
            </button>
          </form>
        </Panel>

        <Panel className="p-6">
          <h2 className="font-serif text-2xl font-light text-ivory-50 mb-5">Manage Categories</h2>
          <form onSubmit={addCategory} className="flex gap-3">
            <input
              className="field-input flex-1"
              value={newCategory}
              maxLength={60}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category name"
            />
            <button type="submit" className="btn-outline !py-2.5 !px-4">
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>
          <div className="mt-5 flex flex-wrap gap-2">
            {categories.length === 0 ? (
              <p className="text-xs text-ivory-300/50">No categories yet.</p>
            ) : (
              categories.map((cat) => (
                <span
                  key={cat.id}
                  className="inline-flex items-center gap-2 border border-champagne-300/20 px-3 py-1.5 text-xs text-ivory-200"
                >
                  {cat.name}
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.id, cat.name)}
                    aria-label={`Delete ${cat.name}`}
                    className="text-ivory-300/45 hover:text-red-300"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))
            )}
          </div>
        </Panel>
      </div>

      <Panel className="p-6">
        <h2 className="font-serif text-2xl font-light text-ivory-50 mb-6">
          Photographs <span className="text-base text-ivory-300/45">({gallery.length})</span>
        </h2>
        {gallery.length === 0 ? (
          <EmptyState message="No photographs in the gallery yet." />
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {gallery.map((item) => {
              const edit = getEdit(item);
              const dirty = edit.title !== item.title || edit.category_id !== (item.category_id ?? '');
              return (
                <div key={item.id} className="border border-champagne-300/15 bg-charcoal-950">
                  <div className="aspect-[4/3] overflow-hidden bg-charcoal-800">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-4 space-y-3">
                    <input
                      className="field-input !py-2 !text-xs"
                      value={edit.title}
                      maxLength={120}
                      aria-label="Photograph title"
                      onChange={(e) =>
                        setEdits((prev) => ({
                          ...prev,
                          [item.id]: { ...edit, title: e.target.value },
                        }))
                      }
                    />
                    <div className="flex gap-2">
                      <select
                        className="field-input !py-2 !text-xs flex-1"
                        aria-label="Photograph category"
                        value={edit.category_id}
                        onChange={(e) =>
                          setEdits((prev) => ({
                            ...prev,
                            [item.id]: { ...edit, category_id: e.target.value },
                          }))
                        }
                      >
                        <option value="" className="bg-charcoal-900">Uncategorised</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id} className="bg-charcoal-900">{c.name}</option>
                        ))}
                      </select>
                      {dirty && (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => saveEdit(item)}
                          className="btn-primary !py-2 !px-3 !text-[0.6rem]"
                        >
                          {busyId === item.id ? <Spinner className="w-3 h-3" /> : 'Save'}
                        </button>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <label className="flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.14em] text-ivory-300/70 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.show_on_homepage}
                          disabled={busyId === item.id}
                          onChange={(e) => toggleHome(item, e.target.checked)}
                          className="accent-[#c8b390] w-4 h-4"
                        />
                        <Star className="w-3 h-3 text-champagne-300" /> Homepage
                      </label>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => deleteItem(item)}
                        aria-label="Delete photograph"
                        className="text-ivory-300/50 hover:text-red-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
