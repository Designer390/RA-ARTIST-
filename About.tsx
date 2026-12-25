import { assetUrl } from '../../lib/format';
import type { GalleryItem, SiteSettings } from '../../lib/types';
import { Reveal, SectionHeading } from '../common/UI';

const principles = [
  { no: '01', title: 'A Considered Consultation', text: 'Every visit begins with listening — to your preferences, your routine and the result you have in mind.' },
  { no: '02', title: 'Refined Technique', text: 'Measured, attentive work that brings out your features without ever overwhelming them.' },
  { no: '03', title: 'An Unhurried Space', text: 'A calm, private salon experience in the heart of Janakpuri, Ludhiana.' },
];

export function About({ settings, gallery }: { settings: SiteSettings; gallery: GalleryItem[] }) {
  const image = gallery[1]?.image_url || assetUrl('/images/business/ra-02.webp');
  const secondary = gallery[4]?.image_url || assetUrl('/images/business/ra-05.webp');

  return (
    <section id="about" className="bg-ivory-50 text-charcoal-950 py-24 lg:py-32">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid lg:grid-cols-12 gap-14 lg:gap-16 items-center">
          <Reveal className="lg:col-span-6 relative">
            <div className="relative max-w-lg mx-auto lg:mx-0">
              <div className="aspect-[4/5] overflow-hidden bg-ivory-200">
                <img
                  src={image}
                  alt="RA Artist salon"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="absolute -bottom-8 -right-4 sm:-right-10 w-36 sm:w-48 aspect-[3/4] border-[6px] border-ivory-50 shadow-xl overflow-hidden">
                <img
                  src={secondary}
                  alt="RA Artist work"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="absolute -top-5 -left-5 border border-champagne-500/40 px-5 py-4 bg-ivory-50 hidden sm:block">
                <p className="font-serif text-2xl text-charcoal-950">{settings.business_name}</p>
                <p className="text-[0.55rem] uppercase tracking-[0.25em] text-champagne-500 mt-1">
                  Janakpuri · Ludhiana
                </p>
              </div>
            </div>
          </Reveal>

          <div className="lg:col-span-6 lg:pl-6">
            <Reveal>
              <SectionHeading
                eyebrow="The Salon"
                title={settings.about_title}
                align="left"
                dark
              />
            </Reveal>
            <Reveal delay={100}>
              <p className="mt-8 text-sm sm:text-base leading-[1.95] text-charcoal-700/85">
                {settings.about_text}
              </p>
            </Reveal>
            <Reveal delay={180}>
              <div className="mt-12 space-y-0 border-t border-charcoal-950/10">
                {principles.map((item) => (
                  <div
                    key={item.no}
                    className="py-5 border-b border-charcoal-950/10 flex gap-6 items-start"
                  >
                    <span className="text-[0.65rem] tracking-[0.2em] text-champagne-500 pt-1">
                      {item.no}
                    </span>
                    <div>
                      <h3 className="font-serif text-xl sm:text-2xl font-medium text-charcoal-950">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-charcoal-700/75 leading-relaxed">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
            <Reveal delay={240}>
              <a href="#book" className="btn-dark mt-10">
                Request an Appointment
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
