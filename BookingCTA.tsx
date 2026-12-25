import { Clock, Phone } from 'lucide-react';
import type { Service, SiteSettings } from '../../lib/types';
import { buildWhatsAppUrl } from '../../lib/format';
import { Reveal, SectionHeading } from '../common/UI';
import { BookingForm } from './BookingForm';

export function BookingCTA({
  settings,
  services,
  selectedService,
}: {
  settings: SiteSettings;
  services: Service[];
  selectedService?: string;
}) {
  return (
    <section id="book" className="bg-ivory-50 text-charcoal-950 py-24 lg:py-32">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid lg:grid-cols-12 gap-14 lg:gap-12 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <Reveal>
              <SectionHeading
                eyebrow="Appointments"
                title="Reserve Your Moment"
                align="left"
                dark
              />
            </Reveal>
            <Reveal delay={100}>
              <p className="mt-7 text-sm sm:text-base leading-[1.9] text-charcoal-700/80">
                Share your preferred service and time. Every request is personally reviewed by our
                team before an appointment is confirmed.
              </p>
            </Reveal>
            <Reveal delay={160}>
              <div className="mt-10 border-t border-charcoal-950/10 divide-y divide-charcoal-950/10">
                <div className="py-5 flex gap-4">
                  <Phone className="w-4 h-4 text-champagne-500 mt-1 shrink-0" />
                  <div>
                    <p className="text-[0.6rem] uppercase tracking-[0.2em] text-charcoal-700/50">
                      Call or WhatsApp
                    </p>
                    <a
                      href={`tel:${settings.phone.replace(/\s/g, '')}`}
                      className="mt-1 block text-sm text-charcoal-950 hover:text-champagne-500 transition-colors"
                    >
                      {settings.phone}
                    </a>
                    <a
                      href={buildWhatsAppUrl(settings.whatsapp_number)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-xs uppercase tracking-[0.15em] text-champagne-500 hover:underline"
                    >
                      Message on WhatsApp
                    </a>
                  </div>
                </div>
                <div className="py-5 flex gap-4">
                  <Clock className="w-4 h-4 text-champagne-500 mt-1 shrink-0" />
                  <div>
                    <p className="text-[0.6rem] uppercase tracking-[0.2em] text-charcoal-700/50">
                      Opening Hours
                    </p>
                    <p className="mt-1 text-sm text-charcoal-950 whitespace-pre-line">
                      {settings.opening_hours}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={120} className="lg:col-span-7">
            <div className="bg-charcoal-950 texture-dark p-7 sm:p-10 lg:p-12 border border-champagne-300/20">
              <p className="eyebrow">Appointment Request</p>
              <h3 className="mt-3 font-serif text-3xl sm:text-4xl font-light text-ivory-50">
                Tell us what you have in mind
              </h3>
              <div className="hairline mt-6 mb-9 w-24" />
              <BookingForm services={services} selectedService={selectedService} />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
