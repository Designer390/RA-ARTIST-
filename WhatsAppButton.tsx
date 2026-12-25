import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../../lib/format';

export function WhatsAppButton({
  number,
  businessName,
}: {
  number: string;
  businessName: string;
}) {
  if (!number) return null;
  const href = buildWhatsAppUrl(
    number,
    `Hello ${businessName}, I have a question about your services.`,
  );
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
      className="fixed bottom-6 right-5 sm:bottom-8 sm:right-8 z-40 group flex items-center gap-3"
    >
      <span className="hidden sm:inline-block bg-charcoal-900/95 border border-champagne-300/30 px-4 py-2 text-[0.62rem] uppercase tracking-[0.18em] text-champagne-100 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
        Enquire on WhatsApp
      </span>
      <span className="w-13 h-13 p-3.5 rounded-full bg-champagne-200 text-charcoal-950 shadow-[0_10px_35px_rgba(0,0,0,0.45)] group-hover:bg-champagne-100 transition-colors">
        <MessageCircle className="w-6 h-6" strokeWidth={1.6} />
      </span>
    </a>
  );
}
