import { useMemo, useState } from 'react';
import { Expand, X } from 'lucide-react';
import type { GalleryCategory, GalleryItem } from '../../lib/types';
import { Lightbox } from '../common/Lightbox';
import { Reveal, SectionHeading } from '../common/UI';

export function Gallery({
  items,
  categories,
}: {
  items: GalleryItem[];
  categories: GalleryCategory[];
}) {
  const [expanded, setExpanded] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const base = useMemo(() => {
    const curated = items.filter((i) => i.show_on_homepage);
    return expanded || curated.length === 0 ? items : curated;
  }, [items, expanded]);

  const availableCategories = useMemo(
    () => categories.filter((c) => base.some((i) => i.category_id === c.id)),
    [base, categories],
  );

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return base;
    const category = availableCategories.find((c) => c.slug === activeCategory);
    if (!category) return base;
    return base.filter((i) => i.category_id === category.id);
  }, [base, activeCategory, availableCategories]);

  return (
    <section id="gallery" className="bg-ivory-100 text-charcoal-950 py-24 lg:py-32">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        <Reveal>
          <SectionHeading
            eyebrow="Portfolio"
            title="A Study in Detail"
            subtitle="A closer look at the work of RA Artist. Select any photograph to view it in full."
            dark
          />
        </Reveal>

        {availableCategories.length > 0 && (expanded || availableCategories.length > 1) && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 text-[0.62rem] uppercase tracking-[0.2em] border transition-colors ${
                activeCategory === 'all'
                  ? 'bg-charcoal-950 text-ivory-50 border-charcoal-950'
                  : 'border-charcoal-950/20 text-charcoal-700 hover:border-champagne-500'
              }`}
            >
              All
            </button>
            {availableCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                className={`px-4 py-2 text-[0.62rem] uppercase tracking-[0.2em] border transition-colors ${
                  activeCategory === cat.slug
                    ? 'bg-charcoal-950 text-ivory-50 border-charcoal-950'
                    : 'border-charcoal-950/20 text-charcoal-700 hover:border-champagne-500'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {filtered.length > 0 ? (
          <div className="mt-12 columns-2 md:columns-3 lg:columns-4 gap-3 sm:gap-5">
            {filtered.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(i)}
                className="group relative block w-full mb-3 sm:mb-5 overflow-hidden bg-ivory-200 break-inside-avoid"
                aria-label={`View ${item.title || 'photograph'}`}
              >
                <img
                  src={item.image_url}
                  alt={item.title || 'RA Artist portfolio'}
                  loading="lazy"
                  className="w-full h-auto object-cover transition-transform duration-700 ease-luxe group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-charcoal-950/0 group-hover:bg-charcoal-950/35 transition-colors duration-500 flex items-center justify-center">
                  <Expand className="w-6 h-6 text-ivory-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
                {item.title && (
                  <span className="absolute inset-x-0 bottom-0 p-3 text-left text-[0.55rem] uppercase tracking-[0.18em] text-ivory-50 bg-gradient-to-t from-charcoal-950/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    {item.title}
                  </span>
                )}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-14 text-center text-sm text-charcoal-700/60">
            No photographs in this category yet.
          </p>
        )}

        {!expanded && items.length > base.length && (
          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => {
                setExpanded(true);
                setActiveCategory('all');
              }}
              className="btn-dark"
            >
              View Complete Gallery
            </button>
          </div>
        )}
        {expanded && items.length > base.length && (
          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                setActiveCategory('all');
              }}
              className="inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.2em] text-charcoal-700 hover:text-champagne-500"
            >
              <X className="w-3.5 h-3.5" /> Show Curated Selection
            </button>
          </div>
        )}
      </div>

      <Lightbox
        items={filtered}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </section>
  );
}
