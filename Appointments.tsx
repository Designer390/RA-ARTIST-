import { useMemo, useState } from 'react';
import { Check, Clock, Mail, MessageSquare, Phone, Search, Trash2, X } from 'lucide-react';
import { requireSupabase } from '../lib/supabase';
import { formatDate, formatDateTime, formatTime } from '../lib/format';
import type { Appointment, AppointmentStatus } from '../lib/types';
import { Alert, Spinner, StatusBadge } from '../components/common/UI';
import { AdminPageHeader, EmptyState, Panel } from './components';

const statuses: Array<AppointmentStatus | 'all'> = [
  'all', 'pending', 'approved', 'completed', 'rejected',
];

export function Appointments({
  appointments,
  refresh,
}: {
  appointments: Appointment[];
  refresh: () => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<AppointmentStatus | 'all'>('all');
  const [date, setDate] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((a) => {
      if (status !== 'all' && a.status !== status) return false;
      if (date && a.preferred_date !== date) return false;
      if (!q) return true;
      return [a.reference, a.full_name, a.phone, a.email, a.service_name, a.message]
        .some((v) => (v || '').toLowerCase().includes(q));
    });
  }, [appointments, search, status, date]);

  const selected = appointments.find((a) => a.id === selectedId) ?? null;

  async function changeStatus(id: string, next: AppointmentStatus) {
    setBusyId(id);
    setNotice(null);
    try {
      const { error } = await requireSupabase()
        .from('appointments')
        .update({ status: next })
        .eq('id', id);
      if (error) throw error;
      setNotice({ type: 'success', message: `Appointment marked as ${next}.` });
      await refresh();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to update appointment.',
      });
    } finally {
      setBusyId(null);
    }
  }

  async function deleteAppointment(id: string) {
    if (!window.confirm('Permanently delete this appointment request?')) return;
    setBusyId(id);
    setNotice(null);
    try {
      const { error } = await requireSupabase().from('appointments').delete().eq('id', id);
      if (error) throw error;
      setSelectedId(null);
      setNotice({ type: 'success', message: 'Appointment request deleted.' });
      await refresh();
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete appointment.',
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Enquiries"
        title="Appointment Requests"
        actions={
          <span className="text-xs text-ivory-300/55">
            Showing {filtered.length} of {appointments.length}
          </span>
        }
      />

      {notice && (
        <div className="mb-6">
          <Alert type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
        </div>
      )}

      <Panel className="p-4 sm:p-6 mb-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ivory-300/40" />
            <input
              className="field-input pl-10"
              placeholder="Search name, phone, reference..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="field-input"
            aria-label="Filter by status"
            value={status}
            onChange={(e) => setStatus(e.target.value as AppointmentStatus | 'all')}
          >
            {statuses.map((s) => (
              <option key={s} value={s} className="bg-charcoal-900">
                {s === 'all' ? 'All statuses' : s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
          <input
            type="date"
            aria-label="Filter by preferred date"
            className="field-input [color-scheme:dark]"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          {(search || status !== 'all' || date) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatus('all');
                setDate('');
              }}
              className="btn-outline !py-2.5"
            >
              Clear Filters
            </button>
          )}
        </div>
      </Panel>

      <Panel>
        {filtered.length === 0 ? (
          <EmptyState message="No appointment requests match these filters." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-champagne-300/15 text-[0.6rem] uppercase tracking-[0.16em] text-ivory-300/50">
                  <th className="px-5 py-4 font-normal">Reference</th>
                  <th className="px-5 py-4 font-normal">Customer</th>
                  <th className="px-5 py-4 font-normal">Service</th>
                  <th className="px-5 py-4 font-normal">Preferred</th>
                  <th className="px-5 py-4 font-normal">Status</th>
                  <th className="px-5 py-4 font-normal text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-300/10">
                {filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-charcoal-850/60 align-top">
                    <td className="px-5 py-4 text-xs text-champagne-200 whitespace-nowrap">{a.reference}</td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedId(a.id)}
                        className="text-left text-ivory-100 hover:text-champagne-200"
                      >
                        {a.full_name}
                      </button>
                      <p className="text-xs text-ivory-300/50">{a.phone}</p>
                      <p className="text-[0.65rem] text-ivory-300/35">{formatDateTime(a.created_at)}</p>
                    </td>
                    <td className="px-5 py-4 text-ivory-300/80">{a.service_name}</td>
                    <td className="px-5 py-4 whitespace-nowrap text-ivory-300/80">
                      {formatDate(a.preferred_date)}
                      <br />
                      <span className="text-xs text-ivory-300/50">{formatTime(a.preferred_time)}</span>
                    </td>
                    <td className="px-5 py-4"><StatusBadge status={a.status} /></td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {a.status !== 'approved' && a.status !== 'completed' && (
                          <button
                            type="button"
                            disabled={busyId === a.id}
                            onClick={() => changeStatus(a.id, 'approved')}
                            title="Approve"
                            className="p-2 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 disabled:opacity-40"
                          >
                            {busyId === a.id ? <Spinner className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                          </button>
                        )}
                        {a.status !== 'rejected' && a.status !== 'completed' && (
                          <button
                            type="button"
                            disabled={busyId === a.id}
                            onClick={() => changeStatus(a.id, 'rejected')}
                            title="Reject"
                            className="p-2 border border-red-500/40 text-red-300 hover:bg-red-500/10 disabled:opacity-40"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {a.status !== 'completed' && (
                          <button
                            type="button"
                            disabled={busyId === a.id}
                            onClick={() => changeStatus(a.id, 'completed')}
                            title="Mark completed"
                            className="p-2 border border-champagne-300/40 text-champagne-200 hover:bg-champagne-300/10 disabled:opacity-40"
                          >
                            <Clock className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === a.id}
                          onClick={() => deleteAppointment(a.id)}
                          title="Delete spam request"
                          className="p-2 border border-ivory-300/20 text-ivory-300/60 hover:text-red-300 hover:border-red-500/40 disabled:opacity-40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {/* Detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[90] bg-charcoal-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedId(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-lg bg-charcoal-900 border border-champagne-300/25 p-7 sm:p-9 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-champagne-200 tracking-widest">{selected.reference}</p>
                <h2 className="font-serif text-3xl font-light text-ivory-50 mt-1">
                  {selected.full_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close"
                className="text-ivory-300/60 hover:text-champagne-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-6">
              <StatusBadge status={selected.status} />
            </div>

            <div className="mt-7 space-y-4 border-y border-ivory-300/10 py-6 text-sm">
              <p className="flex items-center gap-3 text-ivory-200">
                <Phone className="w-4 h-4 text-champagne-300" />
                <a href={`tel:${selected.phone}`} className="hover:text-champagne-200">{selected.phone}</a>
              </p>
              {selected.email && (
                <p className="flex items-center gap-3 text-ivory-200">
                  <Mail className="w-4 h-4 text-champagne-300" />
                  <a href={`mailto:${selected.email}`} className="hover:text-champagne-200">{selected.email}</a>
                </p>
              )}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.18em] text-ivory-300/45">Service</p>
                  <p className="mt-1 text-ivory-100">{selected.service_name}</p>
                </div>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.18em] text-ivory-300/45">Preferred Slot</p>
                  <p className="mt-1 text-ivory-100">
                    {formatDate(selected.preferred_date)} · {formatTime(selected.preferred_time)}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-[0.6rem] uppercase tracking-[0.18em] text-ivory-300/45">Received</p>
                <p className="mt-1 text-ivory-200">{formatDateTime(selected.created_at)}</p>
              </div>
              {selected.message && (
                <div className="pt-2">
                  <p className="text-[0.6rem] uppercase tracking-[0.18em] text-ivory-300/45 flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5" /> Customer Message
                  </p>
                  <p className="mt-2 text-ivory-200 leading-relaxed whitespace-pre-wrap">
                    {selected.message}
                  </p>
                </div>
              )}
              {selected.admin_note && (
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.18em] text-ivory-300/45">Admin Note</p>
                  <p className="mt-1 text-ivory-200">{selected.admin_note}</p>
                </div>
              )}
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              {selected.status !== 'approved' && selected.status !== 'completed' && (
                <button
                  type="button"
                  disabled={busyId === selected.id}
                  onClick={() => changeStatus(selected.id, 'approved')}
                  className="btn-primary !py-2.5 !px-5"
                >
                  Approve
                </button>
              )}
              {selected.status !== 'rejected' && selected.status !== 'completed' && (
                <button
                  type="button"
                  disabled={busyId === selected.id}
                  onClick={() => changeStatus(selected.id, 'rejected')}
                  className="btn-outline !py-2.5 !px-5 !border-red-500/50 !text-red-300"
                >
                  Reject
                </button>
              )}
              {selected.status !== 'completed' && (
                <button
                  type="button"
                  disabled={busyId === selected.id}
                  onClick={() => changeStatus(selected.id, 'completed')}
                  className="btn-outline !py-2.5 !px-5"
                >
                  Mark Completed
                </button>
              )}
              <button
                type="button"
                disabled={busyId === selected.id}
                onClick={() => deleteAppointment(selected.id)}
                className="btn-outline !py-2.5 !px-5 !border-ivory-300/25 !text-ivory-300/70 ml-auto"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
