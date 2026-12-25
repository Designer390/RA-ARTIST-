import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { requireSupabase } from '../../lib/supabase';
import { cleanText, validateBooking } from '../../lib/validation';
import { todayISO } from '../../lib/format';
import type { BookingInput, Service } from '../../lib/types';
import { Alert, Spinner } from '../common/UI';

const emptyForm: BookingInput = {
  full_name: '',
  phone: '',
  email: '',
  service_id: '',
  preferred_date: todayISO(),
  preferred_time: '',
  message: '',
  honeypot: '',
};

export function BookingForm({
  services,
  selectedService,
}: {
  services: Service[];
  selectedService?: string;
}) {
  const [form, setForm] = useState<BookingInput>({ ...emptyForm, service_id: selectedService || '' });
  const [errors, setErrors] = useState<Partial<Record<keyof BookingInput, string>>>({});
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const mountedAt = useRef(Date.now());

  useEffect(() => {
    if (selectedService) {
      setForm((prev) => ({ ...prev, service_id: selectedService }));
      setReference(null);
    }
  }, [selectedService]);

  function update<K extends keyof BookingInput>(key: K, value: BookingInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    const found = validateBooking(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (Date.now() - mountedAt.current < 1500) {
      setStatus({ type: 'error', message: 'Please take a moment before submitting.' });
      return;
    }

    setSubmitting(true);
    try {
      const client = requireSupabase();
      const { data, error } = await client.rpc('submit_appointment', {
        p_full_name: cleanText(form.full_name, 100),
        p_phone: form.phone.replace(/[^\d+]/g, ''),
        p_email: cleanText(form.email, 160) || null,
        p_service_id: form.service_id,
        p_preferred_date: form.preferred_date,
        p_preferred_time: form.preferred_time,
        p_message: cleanText(form.message, 1000) || null,
        p_honeypot: form.honeypot,
      });
      if (error) throw error;
      const result = data as { success: boolean; reference?: string; error?: string };
      if (!result?.success || !result.reference) {
        throw new Error(result?.error || 'Unable to submit your appointment request.');
      }
      setReference(result.reference);
      setForm({ ...emptyForm, preferred_date: todayISO() });
      mountedAt.current = Date.now();
    } catch (err) {
      setStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to submit. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (reference) {
    return (
      <div className="border border-champagne-300/30 bg-charcoal-900 p-8 sm:p-12 text-center">
        <CheckCircle2 className="w-10 h-10 text-champagne-300 mx-auto" strokeWidth={1.3} />
        <p className="eyebrow mt-6">Request Received</p>
        <h3 className="mt-4 font-serif text-3xl sm:text-4xl font-light text-ivory-50">
          Thank you — we have your request.
        </h3>
        <p className="mt-4 text-sm text-ivory-300/75 leading-relaxed max-w-md mx-auto">
          Your appointment request has been saved. The salon owner will review it and confirm
          availability directly with you. This is not yet a confirmed booking.
        </p>
        <div className="mt-8 inline-block border border-champagne-300/40 px-6 py-4">
          <p className="text-[0.6rem] uppercase tracking-[0.22em] text-champagne-300/80">
            Booking Reference
          </p>
          <p className="mt-1 font-serif text-2xl tracking-[0.12em] text-ivory-50">{reference}</p>
        </div>
        <div className="mt-8">
          <button type="button" onClick={() => setReference(null)} className="btn-outline">
            Make Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {status && <Alert type={status.type} message={status.message} onClose={() => setStatus(null)} />}

      <div className="grid sm:grid-cols-2 gap-6">
        <div>
          <label className="field-label" htmlFor="booking-name">Full name *</label>
          <input
            id="booking-name"
            className="field-input"
            value={form.full_name}
            maxLength={100}
            autoComplete="name"
            onChange={(e) => update('full_name', e.target.value)}
            placeholder="Your full name"
            required
          />
          {errors.full_name && <p className="mt-1.5 text-xs text-red-300">{errors.full_name}</p>}
        </div>
        <div>
          <label className="field-label" htmlFor="booking-phone">Phone number *</label>
          <input
            id="booking-phone"
            type="tel"
            className="field-input"
            value={form.phone}
            maxLength={20}
            autoComplete="tel"
            onChange={(e) => update('phone', e.target.value)}
            placeholder="+91 98765 43210"
            required
          />
          {errors.phone && <p className="mt-1.5 text-xs text-red-300">{errors.phone}</p>}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <div>
          <label className="field-label" htmlFor="booking-email">Email (optional)</label>
          <input
            id="booking-email"
            type="email"
            className="field-input"
            value={form.email}
            maxLength={160}
            autoComplete="email"
            onChange={(e) => update('email', e.target.value)}
            placeholder="you@example.com"
          />
          {errors.email && <p className="mt-1.5 text-xs text-red-300">{errors.email}</p>}
        </div>
        <div>
          <label className="field-label" htmlFor="booking-service">Service *</label>
          <select
            id="booking-service"
            className="field-input"
            value={form.service_id}
            onChange={(e) => update('service_id', e.target.value)}
            required
          >
            <option value="" className="bg-charcoal-900">Select a service</option>
            {services.map((service) => (
              <option key={service.id} value={service.id} className="bg-charcoal-900">
                {service.title}
              </option>
            ))}
          </select>
          {errors.service_id && <p className="mt-1.5 text-xs text-red-300">{errors.service_id}</p>}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <div>
          <label className="field-label" htmlFor="booking-date">Preferred date *</label>
          <input
            id="booking-date"
            type="date"
            min={todayISO()}
            className="field-input [color-scheme:dark]"
            value={form.preferred_date}
            onChange={(e) => update('preferred_date', e.target.value)}
            required
          />
          {errors.preferred_date && <p className="mt-1.5 text-xs text-red-300">{errors.preferred_date}</p>}
        </div>
        <div>
          <label className="field-label" htmlFor="booking-time">Preferred time *</label>
          <input
            id="booking-time"
            type="time"
            step={1800}
            className="field-input [color-scheme:dark]"
            value={form.preferred_time}
            onChange={(e) => update('preferred_time', e.target.value)}
            required
          />
          {errors.preferred_time && <p className="mt-1.5 text-xs text-red-300">{errors.preferred_time}</p>}
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="booking-message">Additional message</label>
        <textarea
          id="booking-message"
          rows={4}
          maxLength={1000}
          className="field-input resize-none"
          value={form.message}
          onChange={(e) => update('message', e.target.value)}
          placeholder="Anything you would like us to know..."
        />
        {errors.message && <p className="mt-1.5 text-xs text-red-300">{errors.message}</p>}
      </div>

      {/* Honeypot: hidden from humans, catches automated submissions */}
      <div className="absolute -left-[9999px] opacity-0" aria-hidden="true">
        <label htmlFor="booking-website">Website</label>
        <input
          id="booking-website"
          tabIndex={-1}
          autoComplete="off"
          value={form.honeypot}
          onChange={(e) => update('honeypot', e.target.value)}
        />
      </div>

      <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
        {submitting ? <Spinner className="w-4 h-4" /> : 'Send Appointment Request'}
      </button>
      <p className="text-[0.68rem] text-ivory-300/50 leading-relaxed">
        Submitting a request does not confirm an appointment. The salon owner will review your
        enquiry and get in touch to confirm.
      </p>
    </form>
  );
}
