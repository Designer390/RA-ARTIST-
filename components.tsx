import type { ReactNode } from 'react';
import { Spinner } from '../components/common/UI';

export function AdminPageHeader({
  eyebrow,
  title,
  actions,
}: {
  eyebrow: string;
  title: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-light text-ivory-50">{title}</h1>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

export function Panel({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`border border-champagne-300/15 bg-charcoal-900/80 ${className}`}>
      {children}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="py-16 text-center text-sm text-ivory-300/55">{message}</div>
  );
}

export function LoadingState() {
  return (
    <div className="py-20 flex items-center justify-center text-champagne-300">
      <Spinner className="w-6 h-6" />
    </div>
  );
}
