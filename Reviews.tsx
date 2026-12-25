import { useState } from 'react';
import { Star } from 'lucide-react';
import type { Review } from '../../lib/types';
import { Reveal, SectionHeading } from '../common/UI';
import { ReviewForm } from './ReviewForm';

export function Reviews({ reviews }: { reviews: Review[] }) {
  const [showForm, setShowForm] = useState(false);

  return (
    <section id="reviews" className="bg-charcoal-900 texture-dark py-24 lg:py-32 border-t border-champagne-300/10">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12">
        <Reveal>
          <SectionHeading
            eyebrow="Client Impressions"
            title="Words From Our Guests"
            subtitle="Genuine feedback shared by clients and published with their permission."
          />
        </Reveal>

        {reviews.length > 0 ? (
          <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((review, i) => (
              <Reveal key={review.id} delay={(i % 3) * 80}>
                <article className="h-full border border-champagne-300/20 bg-charcoal-950/60 p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex gap-1" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }, (_, n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n < review.rating
                              ? 'fill-champagne-300 text-champagne-300'
                              : 'text-ivory-300/20'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-6 font-serif text-xl leading-relaxed text-ivory-100 font-light italic">
                      “{review.comment}”
                    </p>
                  </div>
                  <div className="mt-8 pt-5 border-t border-ivory-300/10">
                    <p className="text-[0.65rem] uppercase tracking-[0.22em] text-champagne-200">
                      {review.customer_name}
                    </p>
                    <p className="mt-1 text-[0.6rem] uppercase tracking-[0.16em] text-ivory-300/40">
                      {new Date(review.created_at).toLocaleDateString('en-IN', {
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal>
            <div className="mt-16 border border-champagne-300/20 bg-charcoal-950/50 py-14 px-6 text-center max-w-2xl mx-auto">
              <p className="font-serif text-2xl text-ivory-100 font-light">
                Client stories will appear here.
              </p>
              <p className="mt-3 text-sm text-ivory-300/60 leading-relaxed">
                No reviews have been published yet. Be the first to share your experience —
                submissions are reviewed before appearing on this page.
              </p>
            </div>
          </Reveal>
        )}

        <div className="mt-14 text-center">
          {!showForm ? (
            <button type="button" onClick={() => setShowForm(true)} className="btn-outline">
              Share Your Experience
            </button>
          ) : (
            <div className="max-w-xl mx-auto border border-champagne-300/20 bg-charcoal-950 p-8 sm:p-10 text-left">
              <div className="flex items-center justify-between mb-7">
                <h3 className="font-serif text-3xl font-light text-ivory-50">Share Your Experience</h3>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="text-xs uppercase tracking-[0.16em] text-ivory-300/60 hover:text-champagne-200"
                >
                  Close
                </button>
              </div>
              <ReviewForm />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
