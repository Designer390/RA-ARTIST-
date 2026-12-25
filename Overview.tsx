import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquare, Star } from 'lucide-react';
import type { Appointment, Review } from '../lib/types';
import { formatDate, formatDateTime, formatTime } from '../lib/format';
import { StatusBadge } from '../components/common/UI';
import { AdminPageHeader, EmptyState, Panel } from './components';

export function Overview({
  appointments,
  reviews,
  onNavigate,
}: {
  appointments: Appointment[];
  reviews: Review[];
  onNavigate: (tab: string) => void;
}) {
  const counts = {
    total: appointments.length,
    pending: appointments.filter((a) => a.status === 'pending').length,
    approved: appointments.filter((a) => a.status === 'approved').length,
    rejected: appointments.filter((a) => a.status === 'rejected').length,
    completed: appointments.filter((a) => a.status === 'completed').length,
    pendingReviews: reviews.filter((r) => r.status === 'pending').length,
  };

  const stats = [
    { label: 'Total Requests', value: counts.total, tone: 'text-ivory-50' },
    { label: 'Pending', value: counts.pending, tone: 'text-amber-300' },
    { label: 'Approved', value: counts.approved, tone: 'text-emerald-300' },
    { label: 'Rejected', value: counts.rejected, tone: 'text-red-300' },
    { label: 'Completed', value: counts.completed, tone: 'text-champagne-200' },
  ];

  return (
    <div>
      <AdminPageHeader
        eyebrow="Dashboard"
        title="Overview"
        actions={
          <button type="button" onClick={() => onNavigate('appointments')} className="btn-primary !py-2.5 !px-5">
            Manage Requests <ArrowRight className="w-3.5 h-3.5" />
          </button>
        }
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((stat) => (
          <Panel key={stat.label} className="p-5 sm:p-6">
            <p className="text-[0.6rem] uppercase tracking-[0.18em] text-ivory-300/55">
              {stat.label}
            </p>
            <p className={`mt-3 font-serif text-4xl sm:text-5xl font-light ${stat.tone}`}>
              {stat.value}
            </p>
          </Panel>
        ))}
      </div>

      <div className="mt-6 grid lg:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('reviews')}
          className="text-left Panel p-6 hover:border-champagne-300/40 transition-colors flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <Star className="w-5 h-5 text-champagne-300" />
            <div>
              <p className="text-[0.6rem] uppercase tracking-[0.18em] text-ivory-300/55">
                Reviews Awaiting Approval
              </p>
              <p className="font-serif text-2xl text-ivory-50 mt-1">{counts.pendingReviews}</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-champagne-300" />
        </button>

        <Link
          to="/"
          className="Panel p-6 hover:border-champagne-300/40 transition-colors flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <MessageSquare className="w-5 h-5 text-champagne-300" />
            <div>
              <p className="text-[0.6rem] uppercase tracking-[0.18em] text-ivory-300/55">
                Public Website
              </p>
              <p className="font-serif text-xl text-ivory-50 mt-1">View Live Site</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-champagne-300" />
        </Link>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="text-left Panel p-6 hover:border-champagne-300/40 transition-colors flex items-center justify-between"
        >
          <div>
            <p className="text-[0.6rem] uppercase tracking-[0.18em] text-ivory-300/55">
              Quick Action
            </p>
            <p className="font-serif text-xl text-ivory-50 mt-1">Edit Salon Details</p>
          </div>
          <ArrowRight className="w-4 h-4 text-champagne-300" />
        </button>
      </div>

      <Panel className="mt-8">
        <div className="px-6 py-5 border-b border-champagne-300/15 flex items-center justify-between">
          <h2 className="font-serif text-2xl font-light text-ivory-50">Recent Enquiries</h2>
          <button
            type="button"
            onClick={() => onNavigate('appointments')}
            className="text-[0.6rem] uppercase tracking-[0.18em] text-champagne-200 hover:text-champagne-100"
          >
            View All
          </button>
        </div>
        {appointments.length === 0 ? (
          <EmptyState message="No appointment requests yet. New enquiries will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-champagne-300/10 text-[0.6rem] uppercase tracking-[0.16em] text-ivory-300/50">
                  <th className="px-6 py-3 font-normal">Reference</th>
                  <th className="px-6 py-3 font-normal">Client</th>
                  <th className="px-6 py-3 font-normal">Service</th>
                  <th className="px-6 py-3 font-normal">Preferred</th>
                  <th className="px-6 py-3 font-normal">Status</th>
                  <th className="px-6 py-3 font-normal">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-300/10">
                {appointments.slice(0, 6).map((a) => (
                  <tr key={a.id} className="hover:bg-charcoal-850/60">
                    <td className="px-6 py-4 text-champagne-200 text-xs tracking-wider">{a.reference}</td>
                    <td className="px-6 py-4">
                      <p className="text-ivory-100">{a.full_name}</p>
                      <p className="text-xs text-ivory-300/50">{a.phone}</p>
                    </td>
                    <td className="px-6 py-4 text-ivory-300/80">{a.service_name}</td>
                    <td className="px-6 py-4 text-ivory-300/80 whitespace-nowrap">
                      {formatDate(a.preferred_date)} · {formatTime(a.preferred_time)}
                    </td>
                    <td className="px-6 py-4"><StatusBadge status={a.status} /></td>
                    <td className="px-6 py-4 text-xs text-ivory-300/50 whitespace-nowrap">
                      {formatDateTime(a.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
