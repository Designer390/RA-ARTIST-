import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { statusTone } from '../../lib/format';

export function Spinner({ className = '' }: { className?: string }) {
  return <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />;
}

export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-1000 ease-luxe ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  dark = false,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
  dark?: boolean;
}) {
  return (
    <div className={`${align === 'center' ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl'}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2
        className={`mt-4 text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.08] ${
          dark ? 'text-charcoal-950' : 'text-ivory-50'
        }`}
      >
        {title}
      </h2>
      <div className={`hairline mt-6 ${align === 'center' ? 'mx-auto w-28' : 'w-28'}`} />
      {subtitle && (
        <p
          className={`mt-6 text-sm sm:text-base leading-relaxed ${
            dark ? 'text-charcoal-700/80' : 'text-ivory-300/75'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const tone = statusTone(status);
  const styles: Record<string, string> = {
    success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    warning: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    error: 'border-red-500/40 bg-red-500/10 text-red-300',
    info: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
    neutral: 'border-ivory-300/25 bg-ivory-300/5 text-ivory-300',
  };
  return (
    <span
      className={`inline-block border px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.16em] ${
        styles[tone] || styles.neutral
      }`}
    >
      {status}
    </span>
  );
}

export function Alert({
  type,
  message,
  onClose,
}: {
  type: 'success' | 'error' | 'info';
  message: string;
  onClose?: () => void;
}) {
  const tone =
    type === 'success'
      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
      : type === 'error'
        ? 'border-red-500/40 bg-red-500/10 text-red-200'
        : 'border-champagne-300/40 bg-champagne-300/10 text-champagne-100';
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;
  return (
    <div className={`flex items-start gap-3 border px-4 py-3 text-sm ${tone}`} role="status">
      <Icon className="w-4 h-4 mt-0.5 shrink-0" />
      <span className="flex-1 leading-relaxed">{message}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss" className="opacity-70 hover:opacity-100">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
