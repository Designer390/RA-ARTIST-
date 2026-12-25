import { ArrowDown, ArrowRight } from 'lucide-react';
import type { GalleryItem, SiteSettings } from '../../lib/types';
import { assetUrl } from '../../lib/format';

export function Hero({ settings, gallery }: { settings: SiteSettings; gallery: GalleryItem[] }) {
  const featured = gallery.filter((i) => i.show_on_homepage);
  const main = featured[0]?.image_url || assetUrl('/images/business/ra-01.webp');
  const accent = featured[2]?.image_url || assetUrl('/images/business/ra-03.webp');

  return (
    <section
      id="home"
      className="relative min-h-[100svh] bg-charcoal-950 texture-dark overflow-hidden pt-20 flex items-center"
    >
      {/* Soft ambient light, no loud gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full opacity-[0.06] blur-3xl"
        style={{ background: '#c8b390' }}
      />

      <div className="max-w-[1400px] mx-auto w-full px-5 sm:px-8 lg:px-12 py-10 lg:py-16">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          <div className="lg:col-span-6 xl:col-span-6 animate-fade-up relative z-10">
            <p className="eyebrow flex items-center gap-4">
              <span className="w-8 h-px bg-champagne-300/70" />
              Ludhiana · Punjab
            </p>
            <h1 className="mt-7 font-serif text-[clamp(3.75rem,9vw,8rem)] font-light leading-[0.92] tracking-[0.02em] text-ivory-50">
              {settings.business_name.toUpperCase()}
            </h1>
            <p className="mt-5 font-serif italic text-2xl sm:text-3xl text-champagne-200/90 font-light">
              {settings.tagline}
            </p>
            <p className="mt-8 text-sm sm:text-base leading-[1.9] text-ivory-300/75 max-w-md">
              {settings.description}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a href="#book" className="btn-primary">
                Book Appointment <ArrowRight className="w-4 h-4" />
              </a>
              <a href="#services" className="btn-outline">
                Explore Services
              </a>
            </div>
            <div className="mt-14 flex items-center gap-3 text-[0.6rem] uppercase tracking-[0.25em] text-ivory-300/45">
              <ArrowDown className="w-3.5 h-3.5 text-champagne-300" />
              Scroll to discover
            </div>
          </div>

          <div className="lg:col-span-6 xl:col-span-6 relative animate-fade-up" style={{ animationDelay: '150ms' }}>
            <div className="relative mx-auto max-w-[520px] lg:max-w-none">
              {/* thin champagne frame */}
              <div className="absolute -inset-3 sm:-inset-4 border border-champagne-300/20 hidden sm:block" />
              <div className="aspect-[3/4] sm:aspect-[4/5] lg:aspect-[3/4] overflow-hidden bg-charcoal-800">
                <img
                  src={main}
                  alt="RA Artist salon portfolio"
                  className="w-full h-full object-cover object-center"
                  loading="eager"
                />
              </div>
              {/* Secondary inset frame */}
              <div className="hidden sm:block absolute -left-10 bottom-10 w-36 xl:w-44 aspect-[3/4] border-[6px] border-charcoal-950 shadow-2xl overflow-hidden">
                <img
                  src={accent}
                  alt="RA Artist signature work"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="absolute -right-3 sm:-right-6 top-10 bg-charcoal-950/90 border border-champagne-300/25 px-4 py-3 hidden md:block">
                <p className="text-[0.55rem] uppercase tracking-[0.28em] text-champagne-300">
                  Est. Ludhiana
                </p>
                <p className="font-serif text-lg text-ivory-100 mt-0.5">Beauty, considered.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
