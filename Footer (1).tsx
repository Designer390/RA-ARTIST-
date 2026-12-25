import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, Instagram, MapPin, Phone } from 'lucide-react';
import type { SiteSettings } from '../../lib/types';
import { buildWhatsAppUrl } from '../../lib/format';

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer id="contact" className="bg-charcoal-900 border-t border-champagne-300/15">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-10">
          <div className="lg:col-span-4">
            <p className="font-serif text-4xl tracking-[0.16em] text-ivory-50">
              {settings.business_name.toUpperCase()}
            </p>
            <p className="eyebrow mt-3">{settings.tagline}</p>
            <p className="mt-6 text-sm leading-relaxed text-ivory-300/70 max-w-sm">
              {settings.description}
            </p>
            <div className="mt-8 flex items-center gap-3">
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-10 h-10 border border-champagne-300/30 flex items-center justify-center text-champagne-200 hover:bg-champagne-200 hover:text-charcoal-950 transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              <a
                href={buildWhatsAppUrl(settings.whatsapp_number, `Hello ${settings.business_name}, I would like to enquire about your services.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 h-10 border border-champagne-300/30 flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.18em] text-champagne-200 hover:bg-champagne-200 hover:text-charcoal-950 transition-colors"
              >
                WhatsApp <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="eyebrow">Visit</p>
            <div className="mt-6 space-y-4 text-sm text-ivory-300/75 leading-relaxed">
              <p className="flex gap-3">
                <MapPin className="w-4 h-4 text-champagne-300 shrink-0 mt-1" />
                <span>{settings.address}</span>
              </p>
              <a
                href={settings.maps_url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-champagne-200 hover:text-champagne-100 border-b border-champagne-300/40 pb-0.5 text-xs uppercase tracking-[0.16em]"
              >
                Get Directions <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <p className="eyebrow">Contact</p>
            <div className="mt-6 space-y-4 text-sm text-ivory-300/75">
              <a
                href={`tel:${settings.phone.replace(/\s/g, '')}`}
                className="flex items-center gap-3 hover:text-champagne-200 transition-colors"
              >
                <Phone className="w-4 h-4 text-champagne-300" />
                {settings.phone}
              </a>
            </div>
            <p className="eyebrow mt-10">Hours</p>
            <p className="mt-4 flex gap-3 text-sm text-ivory-300/75 leading-relaxed">
              <Clock className="w-4 h-4 text-champagne-300 shrink-0 mt-1" />
              <span className="whitespace-pre-line">{settings.opening_hours}</span>
            </p>
          </div>

          <div className="lg:col-span-3">
            <p className="eyebrow">Navigation</p>
            <ul className="mt-6 space-y-3 text-sm text-ivory-300/75">
              {[
                ['Home', '#home'],
                ['About', '#about'],
                ['Services', '#services'],
                ['Gallery', '#gallery'],
                ['Reviews', '#reviews'],
                ['Book Appointment', '#book'],
              ].map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="hover:text-champagne-200 transition-colors">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-7 border-t border-ivory-300/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[0.65rem] uppercase tracking-[0.18em] text-ivory-300/45">
          <p>© {new Date().getFullYear()} {settings.business_name}. All rights reserved.</p>
          <Link to="/admin" className="hover:text-champagne-300 transition-colors">
            Staff Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
