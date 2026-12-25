import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const links = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ businessName }: { businessName: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-luxe ${
        scrolled || open
          ? 'bg-charcoal-950/95 backdrop-blur-md border-b border-champagne-300/15'
          : 'bg-gradient-to-b from-charcoal-950/80 to-transparent'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 h-20 flex items-center justify-between">
        <a href="#home" className="group flex flex-col leading-none" onClick={() => setOpen(false)}>
          <span className="font-serif text-2xl sm:text-[1.75rem] tracking-[0.18em] text-ivory-50 group-hover:text-champagne-200 transition-colors">
            {businessName.toUpperCase()}
          </span>
          <span className="text-[0.5rem] uppercase tracking-[0.42em] text-champagne-300/80 mt-1 pl-0.5">
            Ludhiana
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8 xl:gap-10">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[0.68rem] uppercase tracking-[0.2em] text-ivory-200/80 hover:text-champagne-200 transition-colors duration-300"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:block">
          <a href="#book" className="btn-primary !py-3 !px-6">
            Book Appointment
          </a>
        </div>

        <button
          type="button"
          className="lg:hidden p-2 text-ivory-100"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-500 ease-luxe ${
          open ? 'max-h-[540px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <nav className="px-6 pb-8 pt-3 flex flex-col gap-1 border-t border-champagne-300/10">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="py-3.5 text-sm uppercase tracking-[0.22em] text-ivory-100/90 hover:text-champagne-200 border-b border-ivory-300/10"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#book"
            onClick={() => setOpen(false)}
            className="btn-primary mt-6 w-full"
          >
            Book Appointment
          </a>
        </nav>
      </div>
    </header>
  );
}
