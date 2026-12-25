import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Star,
  UserCog,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAdminData } from '../hooks/useAdminData';
import { requireSupabase } from '../lib/supabase';
import { Alert, Spinner } from '../components/common/UI';
import { AdminLogin } from './AdminLogin';
import { Overview } from './Overview';
import { Appointments } from './Appointments';
import { GalleryManager } from './GalleryManager';
import { ServicesManager } from './ServicesManager';
import { ReviewsManager } from './ReviewsManager';
import { SettingsManager } from './SettingsManager';
import { AccountManager } from './AccountManager';
import { LoadingState } from './components';

type TabId =
  | 'overview'
  | 'appointments'
  | 'gallery'
  | 'services'
  | 'reviews'
  | 'settings'
  | 'account';

const navItems: Array<{ id: TabId; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'appointments', label: 'Appointments', icon: CalendarDays },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'services', label: 'Services', icon: Settings },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'settings', label: 'Website Settings', icon: Settings },
  { id: 'account', label: 'Admin Account', icon: UserCog },
];

export function AdminDashboard() {
  const { session, user, isAdmin, loading: authLoading, signOut } = useAuth();
  const [tab, setTab] = useState<TabId>('overview');
  const [mobileNav, setMobileNav] = useState(false);
  const active = Boolean(session && isAdmin);
  const data = useAdminData(active);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-charcoal-950 flex items-center justify-center text-champagne-300">
        <Spinner className="w-7 h-7" />
      </div>
    );
  }

  if (!session) return <AdminLogin onLoggedIn={() => window.location.reload()} />;

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-charcoal-950 texture-dark flex items-center justify-center px-5">
        <div className="max-w-md w-full border border-champagne-300/20 bg-charcoal-900 p-8 sm:p-10 text-center">
          <ShieldCheck className="w-9 h-9 text-champagne-300 mx-auto" strokeWidth={1.3} />
          <h1 className="font-serif text-3xl font-light text-ivory-50 mt-5">Access Restricted</h1>
          <p className="mt-4 text-sm text-ivory-300/70 leading-relaxed">
            This account ({user?.email}) does not have administrator privileges.
            Ask the salon owner to grant the admin role in Supabase, or sign in with an
            authorised account.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <button type="button" onClick={() => void signOut()} className="btn-primary">
              Sign Out
            </button>
            <Link to="/" className="btn-outline">Website</Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingAppointments = data.appointments.filter((a) => a.status === 'pending').length;
  const pendingReviews = data.reviews.filter((r) => r.status === 'pending').length;

  function renderContent() {
    if (data.loading) return <LoadingState />;
    switch (tab) {
      case 'overview':
        return (
          <Overview
            appointments={data.appointments}
            reviews={data.reviews}
            onNavigate={(next) => setTab(next as TabId)}
          />
        );
      case 'appointments':
        return <Appointments appointments={data.appointments} refresh={data.refresh} />;
      case 'gallery':
        return (
          <GalleryManager
            gallery={data.gallery}
            categories={data.categories}
            refresh={data.refresh}
          />
        );
      case 'services':
        return <ServicesManager services={data.services} refresh={data.refresh} />;
      case 'reviews':
        return <ReviewsManager reviews={data.reviews} refresh={data.refresh} />;
      case 'settings':
        return <SettingsManager settings={data.settings} refresh={data.refresh} />;
      case 'account':
        return <AccountManager email={user?.email} />;
    }
  }

  return (
    <div className="min-h-screen bg-charcoal-950 text-ivory-100 flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-champagne-300/15 bg-charcoal-900 sticky top-0 h-screen">
        <div className="px-7 py-8 border-b border-champagne-300/15">
          <p className="font-serif text-2xl tracking-[0.16em] text-ivory-50">RA ARTIST</p>
          <p className="eyebrow mt-2">Admin Studio</p>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const badge =
              item.id === 'appointments' ? pendingAppointments :
              item.id === 'reviews' ? pendingReviews : 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left text-xs uppercase tracking-[0.16em] transition-colors ${
                  tab === item.id
                    ? 'bg-champagne-200/12 text-champagne-200 border-l-2 border-champagne-300'
                    : 'text-ivory-300/65 hover:text-ivory-100 hover:bg-charcoal-850 border-l-2 border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {badge > 0 && (
                  <span className="text-[0.6rem] bg-champagne-200 text-charcoal-950 px-1.5 py-0.5 font-semibold">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-4 py-5 border-t border-champagne-300/15 space-y-2">
          <Link
            to="/"
            className="w-full flex items-center gap-3 px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-ivory-300/65 hover:text-champagne-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> View Website
          </Link>
          <button
            type="button"
            onClick={async () => {
              await requireSupabase().auth.signOut();
              window.location.reload();
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-ivory-300/65 hover:text-red-300 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
          <p className="px-4 pt-2 text-[0.6rem] text-ivory-300/35 truncate">{user?.email}</p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed inset-x-0 top-0 z-50 bg-charcoal-900 border-b border-champagne-300/15 h-16 flex items-center justify-between px-5">
        <button
          type="button"
          onClick={() => setMobileNav(true)}
          aria-label="Open admin menu"
          className="p-1 text-ivory-100"
        >
          <Menu className="w-6 h-6" />
        </button>
        <span className="font-serif text-xl tracking-[0.16em] text-ivory-50">RA ARTIST</span>
        <button
          type="button"
          onClick={() => setMobileNav(false)}
          aria-label="Close admin menu"
          className={`p-1 text-ivory-100 ${mobileNav ? '' : 'invisible'}`}
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {mobileNav && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-charcoal-950/80 backdrop-blur-sm pt-16"
          onClick={() => setMobileNav(false)}
        >
          <nav
            className="bg-charcoal-900 border-b border-champagne-300/20 p-4 space-y-1"
            onClick={(e) => e.stopPropagation()}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setMobileNav(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left text-xs uppercase tracking-[0.16em] ${
                    tab === item.id ? 'bg-champagne-200/12 text-champagne-200' : 'text-ivory-300/75'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {item.label}
                </button>
              );
            })}
            <Link
              to="/"
              className="block px-4 py-3 text-xs uppercase tracking-[0.16em] text-ivory-300/65 border-t border-ivory-300/10 mt-2"
            >
              ← View Website
            </Link>
          </nav>
        </div>
      )}

      <main className="flex-1 min-w-0 pt-16 lg:pt-0">
        <div className="max-w-[1300px] mx-auto px-5 sm:px-8 lg:px-10 py-8 lg:py-12">
          {data.refreshing && (
            <div className="mb-4 flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.18em] text-champagne-300/70">
              <Spinner className="w-3 h-3" /> Syncing…
            </div>
          )}
          {data.error && (
            <div className="mb-6">
              <Alert
                type="error"
                message={`Unable to load some data: ${data.error}`}
                onClose={() => undefined}
              />
            </div>
          )}
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
