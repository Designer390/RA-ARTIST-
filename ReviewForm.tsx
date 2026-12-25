import { useRef, useState, type FormEvent } from 'react';
import { Star } from 'lucide-react';
import { requireSupabase } from '../../lib/supabase';
import { cleanText, validateReview } from '../../lib/validation';
import type { ReviewInput } from '../../lib/types';
import { Alert, Spinner } from '../common/UI';

export function ReviewForm({ onSuccess }: { onSuccess?: () => void }) {
  const [form, setForm] = useState<ReviewInput>({
    customer_name: '',
    rating: 5,
    comment: '',
    honeypot: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ReviewInput, string>>>({});
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const mountedAt = useRef(Date.now());

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    const found = validateReview(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (Date.now() - mountedAt.current < 1500) {
      setStatus({ type: 'error', message: 'Please take a moment before submitting.' });
      return;
    }

    setSubmitting(true);
    try {
      const client = requireSupabase();
      const { data, error } = await client.rpc('submit_review', {
        p_customer_name: cleanText(form.customer_name, 80),
        p_rating: form.rating,
        p_comment: cleanText(form.comment, 1000),
        p_honeypot: form.honeypot,
      });
      if (error) throw error;
      const result = data as { success: boolean; error?: string };
      if (!result?.success) throw new Error(result?.error || 'Unable to submit your review.');
      setStatus({
        type: 'success',
        message: 'Thank you for sharing. Your review will appear publicly once approved by the salon.',
      });
      setForm({ customer_name: '', rating: 5, comment: '', honeypot: '' });
      onSuccess?.();
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to submit your review. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {status && <Alert type={status.type} message={status.message} onClose={() => setStatus(null)} />}

      <div>
        <label className="field-label" htmlFor="review-name">Your name</label>
        <input
          id="review-name"
          className="field-input"
          value={form.customer_name}
          maxLength={80}
          onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
          placeholder="Full name"
          required
        />
        {errors.customer_name && <p className="mt-1.5 text-xs text-red-300">{errors.customer_name}</p>}
      </div>

      <div>
        <span className="field-label">Your rating</span>
        <div className="flex items-center gap-2" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={form.rating === value}
              aria-label={`${value} star${value > 1 ? 's' : ''}`}
              onClick={() => setForm({ ...form, rating: value })}
              className="p-1 transition-transform hover:scale-110"
            >
              <Star
                className={`w-6 h-6 ${
                  value <= form.rating ? 'fill-champagne-300 text-champagne-300' : 'text-ivory-300/30'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="review-comment">Your experience</label>
        <textarea
          id="review-comment"
          rows={4}
          maxLength={1000}
          className="field-input resize-none"
          value={form.comment}
          onChange={(e) => setForm({ ...form, comment: e.target.value })}
          placeholder="Tell us about your visit..."
          required
        />
        {errors.comment && <p className="mt-1.5 text-xs text-red-300">{errors.comment}</p>}
      </div>

      {/* Honeypot: hidden from humans, catches automated submissions */}
      <div className="absolute -left-[9999px] opacity-0" aria-hidden="true">
        <label htmlFor="review-website">Website</label>
        <input
          id="review-website"
          tabIndex={-1}
          autoComplete="off"
          value={form.honeypot}
          onChange={(e) => setForm({ ...form, honeypot: e.target.value })}
        />
      </div>

      <button type="submit" disabled={submitting} className="btn-primary w-full">
        {submitting ? <Spinner className="w-4 h-4" /> : 'Submit Review'}
      </button>
      <p className="text-[0.65rem] text-ivory-300/45 leading-relaxed">
        Reviews are published only after review by the salon owner.
      </p>
    </form>
  );
}
