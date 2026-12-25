import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem } from '../../lib/types';

interface LightboxProps {
  items: GalleryItem[];
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export function Lightbox({ items, index, onClose, onNavigate }: LightboxProps) {
  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate((index + 1) % items.length);
      if (e.key === 'ArrowLeft') onNavigate((index - 1 + items.length) % items.length);
    };
    document.addEventListener('keydown', onKey);
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = original;
    };
  }, [index, items.length, onClose, onNavigate]);

  if (index === null || !items[index]) return null;
  const item = items[index];

  return (
    <div
      className="fixed inset-0 z-[100] bg-charcoal-950/96 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={item.title || 'Gallery photograph'}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close image"
        className="absolute top-5 right-5 p-2 text-ivory-200 hover:text-champagne-200 transition-colors z-10"
      >
        <X className="w-7 h-7" />
      </button>

      {items.length > 1 && (
        <button
          type="button"
          aria-label="Previous image"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate((index - 1 + items.length) % items.length);
          }}
          className="absolute left-3 sm:left-6 p-2 text-ivory-200 hover:text-champagne-200 transition-colors z-10"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>
      )}

      <div
        className="max-h-[85vh] max-w-full flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={item.image_url}
          alt={item.title || 'RA Artist photograph'}
          className="max-h-[78vh] max-w-full object-contain"
        />
        <div className="mt-5 flex items-center gap-4 text-center">
          <p className="text-xs tracking-[0.2em] uppercase text-ivory-200">{item.title || 'RA Artist'}</p>
          <span className="text-[0.65rem] text-champagne-300/80">
            {index + 1} / {items.length}
          </span>
        </div>
      </div>

      {items.length > 1 && (
        <button
          type="button"
          aria-label="Next image"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate((index + 1) % items.length);
          }}
          className="absolute right-3 sm:right-6 p-2 text-ivory-200 hover:text-champagne-200 transition-colors z-10"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      )}
    </div>
  );
}
