import { useState } from 'react';
import { useSiteData } from '../hooks/useSiteData';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { WhatsAppButton } from '../components/layout/WhatsAppButton';
import { Hero } from '../components/public/Hero';
import { About } from '../components/public/About';
import { Services } from '../components/public/Services';
import { Gallery } from '../components/public/Gallery';
import { Reviews } from '../components/public/Reviews';
import { BookingCTA } from '../components/public/BookingCTA';
import { Alert } from '../components/common/UI';

export function HomePage() {
  const { settings, services, categories, gallery, reviews, error, configured } = useSiteData();
  const [selectedService, setSelectedService] = useState<string | undefined>();
  const [dismissedNotice, setDismissedNotice] = useState(false);

  function handleSelectService(serviceId: string) {
    setSelectedService(serviceId);
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
  }

  const notice = !configured
    ? 'Backend not connected: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local to enable appointment requests, reviews and the admin dashboard.'
    : error
      ? `Some live content could not be loaded (${error}). Showing the local portfolio meanwhile.`
      : null;

  return (
    <div className="min-h-screen bg-charcoal-950">
      <Navbar businessName={settings.business_name} />

      {notice && !dismissedNotice && (
        <div className="fixed inset-x-0 top-20 z-40 px-4 sm:px-8">
          <div className="max-w-3xl mx-auto">
            <Alert type="info" message={notice} onClose={() => setDismissedNotice(true)} />
          </div>
        </div>
      )}

      <main>
        <Hero settings={settings} gallery={gallery} />
        <About settings={settings} gallery={gallery} />
        <Services services={services} onSelectService={handleSelectService} />
        <Gallery items={gallery} categories={categories} />
        <Reviews reviews={reviews} />
        <BookingCTA
          settings={settings}
          services={services}
          selectedService={selectedService}
        />
      </main>

      <Footer settings={settings} />
      <WhatsAppButton number={settings.whatsapp_number} businessName={settings.business_name} />
    </div>
  );
}
