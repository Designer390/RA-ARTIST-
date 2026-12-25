import { ArrowUpRight } from 'lucide-react';
import type { Service } from '../../lib/types';
import { Reveal, SectionHeading } from '../common/UI';

export function Services({
  services,
  onSelectService,
}: {
  services: Service[];
  onSelectService: (serviceId: string) => void;
}) {
  return (
    <section id="services" className="bg-charcoal-950 texture-dark py-24 lg:py-32 border-t border-champagne-300/10">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        <Reveal>
          <SectionHeading
            eyebrow="Our Craft"
            title="Services"
            subtitle="Thoughtful hair, makeup and beauty artistry. Choose a service to begin your appointment request."
          />
        </Reveal>

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-champagne-300/15 border border-champagne-300/15">
          {services.map((service, i) => (
            <Reveal key={service.id} delay={(i % 3) * 70} className="bg-charcoal-950 h-full">
              <button
                type="button"
                onClick={() => onSelectService(service.id)}
                className="group w-full h-full text-left p-8 sm:p-10 flex flex-col justify-between min-h-[240px] hover:bg-charcoal-900 transition-colors duration-500"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[0.6rem] tracking-[0.25em] text-champagne-300/70">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-champagne-300/40 group-hover:text-champagne-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
                  </div>
                  <h3 className="mt-6 font-serif text-2xl sm:text-3xl font-light text-ivory-50 group-hover:text-champagne-100 transition-colors">
                    {service.title}
                  </h3>
                  {service.description && (
                    <p className="mt-3 text-sm leading-relaxed text-ivory-300/65">
                      {service.description}
                    </p>
                  )}
                </div>
                <div className="mt-8 flex items-center justify-between">
                  <span className="text-[0.6rem] uppercase tracking-[0.2em] text-champagne-300/80 group-hover:text-champagne-200">
                    Request Appointment
                  </span>
                  {service.price && (
                    <span className="font-serif text-xl text-champagne-200">{service.price}</span>
                  )}
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
