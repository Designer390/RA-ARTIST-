import { useMemo, useState } from 'react';
import { Check, Star, Trash2, X } from 'lucide-react';
import { requireSupabase } from '../lib/supabase';
import { formatDateTime } from '../lib/format';
import type { Review, ReviewStatus } from '../lib/types';
import { Alert, Spinner, StatusBadge } from '../components/common/UI';
import { AdminPageHeader, EmptyState, Panel } from './components';

const filters: Array<ReviewStatus | 'all'> = ['all', 'pending', 'approved', 'rejected'];

export function ReviewsManager({
  reviews,
  refresh,
}: {
  reviews: Review[];
  refresh: () => Promise<void>;
}) {
  const [filter, setFilter] = useState<ReviewStatus | 'all'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const visible = useMemo(
    () => (filter === 'all' ? reviews : reviews.filter((r) => r.status === filter)),
    [reviews, filter],
  );

  async function setStatus(id: string, status: ReviewStatus) {
    setBusyId(id);
    setNotice(null);
    try {
      const { error } = await requireSupabase()
        .from('reviews')
        .update({ status })
        .eq('id', id);
      if (error) throw error;
      setNotice({ type: 'success', message: `Review ${status}.` });
      await refresh();
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to update review.' });
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    if (!window.confirm('Permanently delete this review?')) return;
    setBusyId(id);
    try {
      const { error } = await requireSupabase().from('reviews').delete().eq('id', id);
      if (error) throw error;
      setNotice({ type: 'success', message: 'Review deleted.' });
      await refresh();
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to delete review.' });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Moderation"
        title="Customer Reviews"
        actions={
          <div className="flex gap-2">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-[0.6rem] uppercase tracking-[0.16em] border transition-colors ${
                  filter === f
                    ? 'bg-champagne-200 text-charcoal-950 border-champagne-200'
                    : 'border-champagne-300/20 text-ivory-300/70 hover:border-champagne-300/50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        }
      />

      {notice && (
        <div className="mb-6">
          <Alert type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
        </div>
      )}

      <Panel className="p-6">
        {visible.length === 0 ? (
          <EmptyState message="No customer reviews in this view yet." />
        ) : (
          <div className="space-y-4">
            {visible.map((r) => (
              <div key={r.id} className="border border-champagne-300/15 bg-charcoal-950 p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <p className="font-serif text-xl text-ivory-50">{r.customer_name}</p>
                      <StatusBadge status={r.status} />
                    </div>
                    <div className="mt-2 flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < r.rating ? 'fill-champagne-300 text-champagne-300' : 'text-ivory-300/20'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-3 text-sm text-ivory-200/85 leading-relaxed">{r.comment}</p>
                    <p className="mt-3 text-[0.65rem] uppercase tracking-[0.14em] text-ivory-300/40">
                      {formatDateTime(r.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.status !== 'approved' && (
                      <button
                        type="button"
                        disabled={busyId === r.id}
                        onClick={() => setStatus(r.id, 'approved')}
                        title="Approve"
                        className="p-2 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 disabled:opacity-40"
                      >
                        {busyId === r.id ? <Spinner className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                      </button>
                    )}
                    {r.status !== 'rejected' && (
                      <button
                        type="button"
                        disabled={busyId === r.id}
                        onClick={() => setStatus(r.id, 'rejected')}
                        title="Reject"
                        className="p-2 border border-red-500/40 text-red-300 hover:bg-red-500/10 disabled:opacity-40"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => remove(r.id)}
                      title="Delete"
                      className="p-2 border border-ivory-300/20 text-ivory-300/60 hover:text-red-300 hover:border-red-500/40 disabled:opacity-40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
